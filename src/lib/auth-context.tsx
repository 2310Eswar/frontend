import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";
import { TOKEN_KEY, USER_KEY } from "./api/client";
import type { JwtResponse } from "./api-types";
export type AuthUser = Omit<JwtResponse, "token">;
interface AuthCtx {
  user: AuthUser | null;
  token: string | null;
  isAuthed: boolean;
  login: (jwt: JwtResponse) => void;
  logout: () => void;
}
const Ctx = createContext<AuthCtx | null>(null);
export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  useEffect(() => {
    // Read from localStorage after hydration to avoid SSR mismatch.
    try {
      const t = localStorage.getItem(TOKEN_KEY);
      const u = localStorage.getItem(USER_KEY);
      if (t) setToken(t);
      if (u) setUser(JSON.parse(u));
    } catch { /* ignore */ }
  }, []);
  const value = useMemo<AuthCtx>(() => ({
    user, token, isAuthed: Boolean(token),
    login: (jwt) => {
      const u: AuthUser = { id: jwt.id, email: jwt.email, name: jwt.name, roles: jwt.roles || [] };
      localStorage.setItem(TOKEN_KEY, jwt.token);
      localStorage.setItem(USER_KEY, JSON.stringify(u));
      setToken(jwt.token); setUser(u);
    },
    logout: () => {
      localStorage.removeItem(TOKEN_KEY); localStorage.removeItem(USER_KEY);
      setToken(null); setUser(null);
    },
  }), [user, token]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
export function useAuth(): AuthCtx {
  const v = useContext(Ctx);
  if (!v) throw new Error("useAuth must be used within AuthProvider");
  return v;
}
