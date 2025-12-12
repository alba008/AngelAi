// src/contexts/AuthContext.jsx
import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { getTokens, getAccess, getRefresh, setTokens, clearTokens } from "../auth/tokens";

const API_BASE = import.meta.env.VITE_API_BASE || "http://127.0.0.1:8000";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

async function fetchMe(access) {
  const r = await fetch(`${API_BASE}/api/users/me/`, {
    method: "GET",
    headers: {
      "Accept": "application/json",
      ...(access ? { Authorization: `Bearer ${access}` } : {}),
    },
    credentials: "omit", // using JWT, not session cookies
  });
  if (!r.ok) {
    const detail = await r.text().catch(() => "");
    const err = new Error(detail || r.statusText);
    err.status = r.status;
    throw err;
  }
  return r.json();
}

async function refreshAccess(refresh) {
  if (!refresh) return null;
  const r = await fetch(`${API_BASE}/api/users/auth/token/refresh/`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "omit",
    body: JSON.stringify({ refresh }),
  });
  if (!r.ok) return null;
  const data = await r.json();
  const newAccess = data?.access || null;
  if (newAccess) setTokens({ access: newAccess, refresh });
  return newAccess;
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [hydrating, setHydrating] = useState(true);

  // hydrate on mount
  useEffect(() => {
    (async () => {
      try {
        const access = getAccess();
        if (!access) {
          setHydrating(false);
          return;
        }
        // first try with current access
        try {
          const me = await fetchMe(access);
          setUser(me);
          setHydrating(false);
          return;
        } catch (e) {
          if (e.status !== 401) throw e;
        }
        // try refresh once
        const newAccess = await refreshAccess(getRefresh());
        if (!newAccess) {
          clearTokens();
          setUser(null);
          setHydrating(false);
          return;
        }
        const me = await fetchMe(newAccess);
        setUser(me);
      } catch {
        // any other error: consider unauthenticated
        setUser(null);
      } finally {
        setHydrating(false);
      }
    })();
  }, []);

  const login = async (email, password) => {
    // DRF login to get tokens
    const r = await fetch(`${API_BASE}/api/users/auth/token/`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await r.json().catch(() => ({}));
    if (!r.ok || !data.access || !data.refresh) {
      const msg = data?.detail || "Login failed";
      throw new Error(msg);
    }
    setTokens({ access: data.access, refresh: data.refresh });
    const me = await fetchMe(data.access);
    setUser(me);
    return me;
  };

  const logout = () => {
    clearTokens();
    setUser(null);
  };

  const value = useMemo(() => ({ user, hydrating, login, logout }), [user, hydrating]);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
