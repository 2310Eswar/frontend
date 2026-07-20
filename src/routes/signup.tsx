
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { authApi } from "@/lib/api/endpoints";
import { useAuth } from "@/lib/auth-context";
import { apiErrorMessage } from "@/lib/api/client";
export const Route = createFileRoute("/signup")({
  validateSearch: (s: Record<string, unknown>) => ({ next: s.next ? String(s.next) : undefined }),
  component: Signup,
});
function Signup() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const search = Route.useSearch();
  const passwordRegex = /^(?=.*[0-9])(?=.*[a-z])(?=.*[A-Z])(?=.*[@#$%^&+=!]).{8,}$/;
  const [form, setForm] = useState({ name: "", email: "", password: "", mobileNumber: "", gender: "" });
  const [loading, setLoading] = useState(false);
  function upd<K extends keyof typeof form>(k: K, v: string) { setForm(f => ({ ...f, [k]: v })); }
  async function submit(e: React.FormEvent) {
    e.preventDefault(); 
    if (!passwordRegex.test(form.password)) {
      toast.error("Password must be at least 8 chars, with at least 1 digit, 1 lowercase, 1 uppercase, and 1 special character (@#$%^&+=!).");
      return;
    }
    setLoading(true);
    try {
      const res: any = await authApi.signup(form);
      if (res?.token) { login(res); toast.success("Welcome to ShopKart!"); navigate({ to: (search.next as any) ?? "/" }); }
      else { toast.success("Account created. Please log in."); navigate({ to: "/login", search }); }
    } catch (err) { toast.error(apiErrorMessage(err, "Signup failed")); }
    finally { setLoading(false); }
  }
  return (
    <div className="mx-auto max-w-4xl px-3 py-6 sm:px-6">
      <div className="grid overflow-hidden rounded-2xl bg-card shadow-xl md:grid-cols-[40%_1fr]">
        <div className="hidden p-8 text-white md:flex md:flex-col md:justify-center" style={{ background: 'linear-gradient(160deg, oklch(0.50 0.25 310), oklch(0.55 0.22 350), oklch(0.60 0.20 30))' }}>
          <h2 className="text-3xl font-extrabold drop-shadow-sm">Join<br/>ShopKart! 🚀</h2>
          <p className="mt-4 text-sm opacity-90 leading-relaxed">Sign up to unlock exclusive deals, track your orders, and build your wishlist</p>
          <div className="mt-8 flex gap-2">
            <span className="h-2 w-8 rounded-full bg-white/20" />
            <span className="h-2 w-8 rounded-full bg-white/40" />
            <span className="h-2 w-8 rounded-full bg-white/20" />
          </div>
        </div>
        <form onSubmit={submit} className="p-6 sm:p-8">
          <h1 className="mb-6 text-xl font-semibold md:hidden">Create your account</h1>
          <Field label="Full Name" value={form.name} onChange={v => upd("name", v)} required />
          <Field label="Email" type="email" value={form.email} onChange={v => upd("email", v)} required />
          <Field label="Password" type="password" value={form.password} onChange={v => upd("password", v)} required />
          <Field label="Mobile (10 digits)" value={form.mobileNumber} onChange={v => upd("mobileNumber", v.replace(/\D/g, "").slice(0, 10))} />
          <label className="mt-4 block">
            <span className="text-xs font-medium text-muted-foreground">Gender</span>
            <select value={form.gender} onChange={e => upd("gender", e.target.value)}
              className="mt-1 w-full rounded-lg border border-input bg-transparent px-3 py-2.5 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all">
              <option value="">Prefer not to say</option><option>MALE</option><option>FEMALE</option><option>OTHER</option>
            </select>
          </label>
          <Button type="submit" disabled={loading} className="mt-5 w-full rounded-full text-white font-bold shadow-md hover:shadow-lg transition-all" style={{ background: 'linear-gradient(135deg, oklch(0.50 0.25 310), oklch(0.60 0.22 350))' }}>
            {loading ? "Creating…" : "Continue"}
          </Button>
          <Link to="/login" search={search as any} className="mt-4 block text-center text-sm font-semibold text-primary hover:underline">
            Existing user? Log in
          </Link>
        </form>
      </div>
    </div>
  );
}
function Field({ label, value, onChange, type = "text", required }: {
  label: string; value: string; onChange: (v: string) => void; type?: string; required?: boolean;
}) {
  return (
    <label className="mt-4 block">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <input type={type} required={required} value={value} onChange={e => onChange(e.target.value)}
        className="mt-1 w-full rounded-lg border border-input bg-transparent px-3 py-2.5 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" />
    </label>
  );
}
