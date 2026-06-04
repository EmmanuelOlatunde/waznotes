import type { Note, Stats, AuthTokens } from "../types";

const BASE = import.meta.env.VITE_API_URL ?? "/api";

function getToken(): string | null {
  return localStorage.getItem("access_token");
}

async function request<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });

  if (res.status === 401) {
    localStorage.removeItem("access_token");
    localStorage.removeItem("refresh_token");
    window.location.href = "/login";
    throw new Error("Unauthorized");
  }

  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error ?? `Request failed: ${res.status}`);
  }

  if (res.status === 204) return undefined as T;
  return res.json();
}

export const api = {
  auth: {
    login: (phone: string, password: string): Promise<AuthTokens> =>
      request("/auth/login/", {
        method: "POST",
        body: JSON.stringify({ phone, password }),
      }),

    register: (phone: string, password: string): Promise<AuthTokens> =>
      request("/auth/register/", {
        method: "POST",
        body: JSON.stringify({ phone, password }),
      }),
  },

  notes: {
    list: (params?: { q?: string; tag?: string }): Promise<Note[]> => {
      const qs = new URLSearchParams();
      if (params?.q) qs.set("q", params.q);
      if (params?.tag) qs.set("tag", params.tag);
      return request(`/notes/?${qs}`);
    },

    create: (text: string): Promise<Note> =>
      request("/notes/", {
        method: "POST",
        body: JSON.stringify({ text }),
      }),

    patch: (id: number, data: Partial<Note>): Promise<Note> =>
      request(`/notes/${id}/`, {
        method: "PATCH",
        body: JSON.stringify(data),
      }),

    delete: (id: number): Promise<void> =>
      request(`/notes/${id}/`, { method: "DELETE" }),

    stats: (): Promise<Stats> => request("/notes/stats/"),
  },
};
