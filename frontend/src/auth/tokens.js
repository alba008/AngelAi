// src/auth/tokens.js (pure JS)
const KEY = "auth.tokens";

function safeParse(json) {
  try { return JSON.parse(json); } catch { return null; }
}

export function getTokens() {
  if (typeof localStorage === "undefined") return null;
  return safeParse(localStorage.getItem(KEY));
}

export function setTokens(tokens) {
  if (typeof localStorage === "undefined") return;
  if (tokens && tokens.access && tokens.refresh) {
    localStorage.setItem(KEY, JSON.stringify(tokens));
  } else {
    localStorage.removeItem(KEY);
  }
}

export function clearTokens() {
  if (typeof localStorage === "undefined") return;
  localStorage.removeItem(KEY);
}

export function getAccess() {
  return getTokens()?.access || null;
}

export function getRefresh() {
  return getTokens()?.refresh || null;
}
