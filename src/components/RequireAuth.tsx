import { Navigate } from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useAuth } from "@/lib/auth-context";
import { useHydrated } from "@/lib/use-hydrated";
export function RequireAuth({ children, redirect = "/login" }: { children: ReactNode; redirect?: string }) {
  const hydrated = useHydrated();
  const { isAuthed } = useAuth();
  if (!hydrated) {
    return <div className="mx-auto max-w-[1400px] px-6 py-20 text-center text-muted-foreground">Loading…</div>;
  }
  if (!isAuthed) return <Navigate to={redirect as any} search={{ next: window.location.pathname } as any} />;
  return <>{children}</>;
}
