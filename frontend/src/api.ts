const API_BASE = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json", ...(options?.headers || {}) },
    ...options,
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(body.detail || body.message || `Request failed (${response.status})`);
  }
  return body as T;
}

export type VocabularyItem = {
  id: string;
  word: string;
  explanation: string;
  created_at?: string | null;
  updated_at?: string | null;
};

export const api = {
  health: () => request<{ api: string; mongodb: string; mongodb_error?: string }>("/api/health"),
  dashboard: () => request<{ total_words: number; recent_words: VocabularyItem[] }>("/api/dashboard"),
  words: (search = "") => request<VocabularyItem[]>(`/api/vocabulary?search=${encodeURIComponent(search)}`),
  explain: (word: string) => request<{ word: string; explanation: string }>("/api/vocabulary/explain", {
    method: "POST", body: JSON.stringify({ word }),
  }),
  save: (word: string, explanation: string) => request<VocabularyItem>("/api/vocabulary", {
    method: "POST", body: JSON.stringify({ word, explanation }),
  }),
  remove: (id: string) => request<{ message: string }>(`/api/vocabulary/${id}`, { method: "DELETE" }),
};
