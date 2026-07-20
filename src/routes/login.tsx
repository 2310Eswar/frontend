import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authApi } from "@/lib/api/endpoints";
import { useAuth } from "@/lib/auth-context";
import { apiErrorMessage } from "@/lib/api/client";
interface Search { next?: string; }
export const Route = createFileRoute("/login")({
  validateSearch: (s: Record<string, unknown>): Search => ({ next: s.next ? String(s.next) : undefined }),
  component: Login,
});
function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const search = Route.useSearch();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(e: React.FormEvent) {
    e.preventDefault(); setLoading(true);
    try {
      const jwt = await authApi.signin({ email, password });
      login(jwt);
      toast.success(`Welcome back, ${jwt.name.split(" ")[0]}!`);
      navigate({ to: (search.next as any) ?? "/" });
    } catch (err) {
      toast.error(apiErrorMessage(err, "Invalid credentials"));
    } finally { setLoading(false); }
  }
  return (
    <div className="mx-auto max-w-4xl px-3 py-6 sm:px-6">
      <div className="grid overflow-hidden rounded-2xl bg-card shadow-xl md:grid-cols-[40%_1fr]">
        <div className="hidden p-8 text-white md:flex md:flex-col md:justify-center" style={{ background: 'linear-gradient(160deg, oklch(0.40 0.27 285), oklch(0.45 0.24 310), oklch(0.55 0.22 350))' }}>
          <h2 className="text-3xl font-extrabold drop-shadow-sm">Welcome<br/>Back! 👋</h2>
          <p className="mt-4 text-sm opacity-90 leading-relaxed">Get access to your Orders, Wishlist and personalized Recommendations</p>
          <div className="mt-8 flex gap-2">
            <span className="h-2 w-8 rounded-full bg-white/40" />
            <span className="h-2 w-8 rounded-full bg-white/20" />
            <span className="h-2 w-8 rounded-full bg-white/20" />
          </div>
        </div>
        <form onSubmit={submit} className="p-6 sm:p-8">
          <h1 className="mb-6 text-xl font-semibold md:hidden">Login to ShopKart</h1>
          <label className="block">
            <span className="text-xs font-medium text-muted-foreground">Email</span>
            <input type="email" required value={email} onChange={e => setEmail(e.target.value)}
              className="mt-1 w-full rounded-lg border border-input bg-transparent px-3 py-2.5 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" />
          </label>
          <label className="mt-4 block">
            <span className="text-xs font-medium text-muted-foreground">Password</span>
            <input type="password" required value={password} onChange={e => setPassword(e.target.value)}
              className="mt-1 w-full rounded-lg border border-input bg-transparent px-3 py-2.5 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" />
          </label>
          <p className="mt-3 text-[11px] text-muted-foreground">By continuing, you agree to ShopKart's Terms of Use and Privacy Policy.</p>
          <Button type="submit" disabled={loading} className="mt-5 w-full rounded-full text-white font-bold shadow-md hover:shadow-lg transition-all" style={{ background: 'linear-gradient(135deg, oklch(0.50 0.27 285), oklch(0.60 0.25 350))' }}>
            {loading ? "Signing in…" : "Login"}
          </Button>
          <Link to="/signup" search={search as any} className="mt-4 block text-center text-sm font-semibold text-primary hover:underline">
            New to ShopKart? Create an account
          </Link>
        </form>
      </div>
    </div>
  );
}
