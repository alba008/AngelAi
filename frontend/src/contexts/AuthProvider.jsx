import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { authApi, fetchWithAuth } from "../lib/fetchWithAuth";

const AuthCtx = createContext(null);
export const useAuth = () => useContext(AuthCtx);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  async function loadMe() {
    try {
      const r = await fetchWithAuth("/api/users/me/");
      if (!r.ok) return setUser(null);
      const u = await r.json();
      setUser(u);
    } finally {
      setReady(true);
    }
  }

  useEffect(() => { loadMe(); }, []);

  const value = useMemo(() => ({
    user,
    ready,
    async login(email, password) {
      await authApi.login(email, password);
      await loadMe();
    },
    logout() {
      authApi.logout();
      setUser(null);
    },
    async refreshProfile() { await loadMe(); },
  }), [user, ready]);

  return <AuthCtx.Provider value={value}>{children}</AuthCtx.Provider>;
}
