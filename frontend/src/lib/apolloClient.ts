// src/lib/apolloClient.ts
import {
    ApolloClient, InMemoryCache, HttpLink, ApolloLink, from,
  } from "@apollo/client";
  import { onError } from "@apollo/client/link/error";
  import { setContext } from "@apollo/client/link/context";
  import { getAccess, getRefresh, setTokens, clearTokens } from "../auth/tokens";
  
  const uri = import.meta.env.VITE_GRAPHQL_URL || "http://10.0.0.47:8000/graphql/";
  const API_BASE = import.meta.env.VITE_API_BASE || "http://10.0.0.47:8000";
  
  /* ----------------------------- CSRF passthrough ---------------------------- */
  function getCookie(name: string) {
    const m = document.cookie.match("(^|;)\\s*" + name + "\\s*=\\s*([^;]+)");
    return m ? m.pop() || "" : "";
  }
  const csrfLink = new ApolloLink((operation, forward) => {
    operation.setContext(({ headers = {} }) => ({
      headers: { ...headers, "X-CSRFToken": getCookie("csrftoken") || "" },
    }));
    return forward(operation);
  });
  
  /* --------------------------- Authorization header -------------------------- */
  const authLink = setContext((_, { headers }) => {
    const access = getAccess();
    return {
      headers: { ...headers, ...(access ? { Authorization: `Bearer ${access}` } : {}) },
    };
  });
  
  /* -------------------------- One-shot refresh logic ------------------------- */
  let isRefreshing = false;
  let waiters: Array<(token: string | null) => void> = [];
  const queue = (cb: (token: string | null) => void) => waiters.push(cb);
  const flush = (token: string | null) => {
    const cbs = waiters.slice();
    waiters = [];
    cbs.forEach((cb) => cb(token));
  };
  
  async function refreshAccess(): Promise<string | null> {
    const refresh = getRefresh();
    if (!refresh) return null;
    try {
      const r = await fetch(`${API_BASE}/api/users/auth/token/refresh/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "omit",
        body: JSON.stringify({ refresh }),
      });
      if (!r.ok) return null;
      const data = await r.json();
      if (!data?.access) return null;
      setTokens({ access: data.access, refresh }); // keep same refresh (DRF returns only access)
      return data.access as string;
    } catch {
      return null;
    }
  }
  
  /**
   * Treat as auth error when:
   * - network 401/403
   * - GraphQL error with extensions.code ~ UNAUTH / FORBIDDEN
   * - GraphQL error message literally "Authentication required" (common with Strawberry)
   */
  function looksAuthError(args: {
    networkError?: any;
    graphQLErrors?: readonly any[];
  }): boolean {
    const { networkError, graphQLErrors = [] } = args;
    // Some transports stick status on result; others on networkError.statusCode
    const status = (networkError?.status || networkError?.statusCode) as number | undefined;
    if (status === 401 || status === 403) return true;
  
    for (const e of graphQLErrors) {
      const code = String(e?.extensions?.code || "").toUpperCase();
      const msg = String(e?.message || "");
      if (code.includes("UNAUTH") || code.includes("FORBIDDEN")) return true;
      if (msg === "Authentication required") return true;
    }
    return false;
  }
  
  const errorLink = onError(({ graphQLErrors, networkError, operation, forward }) => {
    if (!looksAuthError({ graphQLErrors, networkError })) return;
  
    // prevent infinite retry loop on this operation
    const alreadyRetried = operation.getContext()._retriedAuth === true;
    if (alreadyRetried) {
      // hard fail: clear tokens so app can redirect to /login
      clearTokens();
      return;
    }
  
    return new Promise((resolve) => {
      queue((token) => {
        operation.setContext({
          _retriedAuth: true,
          headers: {
            ...(operation.getContext().headers || {}),
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
        });
        resolve(forward(operation));
      });
  
      if (!isRefreshing) {
        isRefreshing = true;
        refreshAccess()
          .then((token) => {
            if (!token) clearTokens(); // ensures UI sees logged-out state
            flush(token);
          })
          .finally(() => {
            isRefreshing = false;
          });
      }
    });
  });
  
  const httpLink = new HttpLink({
    uri,
    credentials: "include",
  });
  
  export const apollo = new ApolloClient({
    link: from([errorLink, csrfLink, authLink, httpLink]),
    cache: new InMemoryCache(),
  });
  