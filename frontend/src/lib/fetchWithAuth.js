const API_BASE = import.meta.env.VITE_API_BASE || "http://localhost:8000";

const TOKENS_KEY = "auth.tokens";
const getTokens = () => {
  try { return JSON.parse(localStorage.getItem(TOKENS_KEY) || "null"); } catch { return null; }
};
const setTokens = (t) => { t ? localStorage.setItem(TOKENS_KEY, JSON.stringify(t)) : localStorage.removeItem(TOKENS_KEY); };

const resolveUrl = (url) =>
  /^https?:\/\//i.test(url) ? url : `${API_BASE}${url.startsWith("/") ? "" : "/"}${url}`;

async function refreshToken() {
  const refresh = getTokens()?.refresh;
  if (!refresh) return null;
  const r = await fetch(resolveUrl("/api/users/auth/token/refresh/"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "omit",
    body: JSON.stringify({ refresh }),
  });
  if (!r.ok) return null;
  const data = await r.json();
  const newTokens = { access: data.access, refresh };
  setTokens(newTokens);
  return newTokens.access;
}

/** Fetch that injects Bearer token + auto-refresh on 401 once */
export async function fetchWithAuth(input, init = {}) {
  let access = getTokens()?.access || null;
  const headers = new Headers(init.headers || {});
  if (access) headers.set("Authorization", `Bearer ${access}`);
  headers.set("Content-Type", headers.get("Content-Type") || "application/json");

  let res = await fetch(resolveUrl(input), { ...init, headers });
  if (res.status !== 401) return res;

  // try one silent refresh
  const newAccess = await refreshToken();
  if (!newAccess) return res;

  const retryHeaders = new Headers(init.headers || {});
  retryHeaders.set("Authorization", `Bearer ${newAccess}`);
  if (!retryHeaders.has("Content-Type")) retryHeaders.set("Content-Type", "application/json");
  return fetch(resolveUrl(input), { ...init, headers: retryHeaders });
}

export const authApi = {
  async login(email, password) {
    const r = await fetch(resolveUrl("/api/users/auth/token/"), {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });
    const data = await r.json();
    if (!r.ok) throw new Error(data.detail || "Login failed");
    setTokens({ access: data.access, refresh: data.refresh });
    return data;
  },
  logout() { setTokens(null); },
  tokens: { get: getTokens, set: setTokens },
  base: API_BASE,
};
