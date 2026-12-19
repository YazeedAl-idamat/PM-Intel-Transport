const base = (
  import.meta.env.VITE_API_BASE_URL ??
  (import.meta.env.DEV ? "http://127.0.0.1:8000" : "")
).replace(/\/$/, "");
const sessionKey = "campusflow-session";

export function session() {
  try {
    return JSON.parse(sessionStorage.getItem(sessionKey) || "null");
  } catch {
    return null;
  }
}
export function saveSession(value) {
  if (value) sessionStorage.setItem(sessionKey, JSON.stringify(value));
  else sessionStorage.removeItem(sessionKey);
}
let refreshing;
async function refresh() {
  if (!refreshing)
    refreshing = (async () => {
      const current = session();
      if (!current?.refresh_token) throw new Error("Please sign in again.");
      const res = await fetch(base + "/api/auth/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ refresh_token: current.refresh_token }),
      });
      if (!res.ok) throw new Error("Please sign in again.");
      const next = await res.json();
      saveSession(next);
      return next;
    })().finally(() => {
      refreshing = null;
    });
  return refreshing;
}
export async function api(path, options = {}, retry = true) {
  const current = session();
  let res;
  try {
    res = await fetch(base + "/api" + path, {
      ...options,
      headers: {
        ...(options.body ? { "Content-Type": "application/json" } : {}),
        ...(current?.access_token
          ? { Authorization: "Bearer " + current.access_token }
          : {}),
        ...options.headers,
      },
      body: options.body ? JSON.stringify(options.body) : undefined,
    });
  } catch {
    throw new Error("Cannot reach FastAPI. Check that the backend is running.");
  }
  if (res.status === 401 && current && retry && !path.startsWith("/auth/")) {
    try {
      await refresh();
      return await api(path, options, false);
    } catch {
      saveSession(null);
      throw new Error("Please sign in again.");
    }
  }
  const data = await res.json().catch(() => null);
  if (!res.ok)
    throw new Error(
      typeof data?.detail === "string" ? data.detail : "Request failed.",
    );
  return data;
}
