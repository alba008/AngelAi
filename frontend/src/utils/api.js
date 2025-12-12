import { ApolloClient, InMemoryCache, HttpLink, ApolloLink, from } from "@apollo/client";
import { onError } from "@apollo/client/link/error";
import { setContext } from "@apollo/client/link/context";
import { getAccess, getRefresh, setTokens } from "../auth/tokens";

const uri = import.meta.env.VITE_GRAPHQL_URL || "http://127.0.0.1:8000/graphql/";
const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

const authLink = setContext((_, { headers }) => {
  const access = getAccess();
  return { headers: { ...headers, ...(access ? { Authorization: `Bearer ${access}` } : {}) } };
});

const errorLink = onError(({ graphQLErrors, networkError, operation, forward }) => {
  const isAuthErr =
    (networkError && (networkError.statusCode === 401 || networkError.statusCode === 403)) ||
    (graphQLErrors || []).some((e) => String(e?.extensions?.code || "").toUpperCase().includes("UNAUTH"));
  if (!isAuthErr) return;
  // optional: refresh flow here if desired (you have it already)
});

const httpLink = new HttpLink({ uri, credentials: "omit" }); // we use JWT header, not cookies

export const apollo = new ApolloClient({
  link: from([errorLink, authLink, httpLink]),
  cache: new InMemoryCache(),
});
