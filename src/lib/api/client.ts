import axios, { AxiosError } from "axios";
export const API_BASE_URL = (import.meta as any).env?.VITE_API_BASE_URL || "http://localhost:8081";
export const TOKEN_KEY = "shopkart_token";
export const USER_KEY = "shopkart_user";
export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});
api.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    const token = window.localStorage.getItem(TOKEN_KEY);
    if (token) {
      config.headers = config.headers ?? {};
      (config.headers as any).Authorization = `Bearer ${token}`;
    }
  }
  return config;
});
api.interceptors.response.use(
  (r) => r,
  (error: AxiosError) => {
    if (error.response?.status === 401 && typeof window !== "undefined") {
      // token expired/invalid -> clear
      window.localStorage.removeItem(TOKEN_KEY);
      window.localStorage.removeItem(USER_KEY);
    }
    return Promise.reject(error);
  },
);
export function apiErrorMessage(err: unknown, fallback = "Something went wrong"): string {
  const e = err as AxiosError<any>;
  if (e?.response?.data) {
    const d: any = e.response.data;
    if (typeof d === "string") return d;
    return d.message || d.error || fallback;
  }
  if ((e as any)?.message) return (e as any).message;
  return fallback;
}
