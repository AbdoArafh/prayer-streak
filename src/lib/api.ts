const API_BASE = import.meta.env.VITE_API_URL || "http://localhost:4500/api";

export const api = {
  async request(path: string, options: RequestInit = {}) {
    const token = localStorage.getItem("token");
    const headers = {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    };

    const response = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers,
    });

    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.error || "Something went wrong");
    }

    return response.json();
  },

  auth: {
    login: (data: any) => api.request("/auth/login", { method: "POST", body: JSON.stringify(data) }),
    register: (data: any) => api.request("/auth/register", { method: "POST", body: JSON.stringify(data) }),
    me: () => api.request("/auth/me"),
  },

  prayers: {
    log: (data: { date: string; prayer_name: string; status: boolean }) =>
      api.request("/prayers/log", { method: "POST", body: JSON.stringify(data) }),
    getLogs: () => api.request("/prayers"),
  },

  leaderboard: () => api.request("/leaderboard"),
};
