import { createFileRoute, Outlet, Link, Navigate } from "@tanstack/react-router";
import { useAuth } from "@/lib/auth-context";
import { Package, LayoutDashboard, Tags, ShoppingCart, TicketPercent, Users } from "lucide-react";

export const Route = createFileRoute("/admin")({
  component: AdminLayout,
});

function AdminLayout() {
  const { user, isAuthed } = useAuth();

  if (!isAuthed) return <Navigate to="/login" search={{ next: "/admin" } as any} />;
  if (!user?.roles?.some(r => ["ROLE_ADMIN", "ROLE_SELLER"].includes(r))) {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="mx-auto grid max-w-[1400px] gap-4 px-3 py-4 sm:px-6 md:grid-cols-[260px_1fr]">
      <aside className="h-fit overflow-hidden rounded-2xl shadow-lg md:sticky md:top-24">
        <div className="p-5 text-white" style={{ background: 'linear-gradient(160deg, oklch(0.40 0.27 285), oklch(0.50 0.24 320))' }}>
          <h2 className="text-lg font-bold tracking-wide">🛠 Admin Panel</h2>
          <p className="mt-1 text-xs opacity-80">Manage your store</p>
        </div>
        <nav className="flex flex-col gap-1 bg-card p-3 text-sm">
          <Link to="/admin" activeOptions={{ exact: true }} className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 font-medium transition-all hover:bg-violet-50 [&.active]:bg-gradient-to-r [&.active]:from-violet-100 [&.active]:to-pink-50 [&.active]:font-bold [&.active]:text-violet-700 [&.active]:shadow-sm">
            <LayoutDashboard className="h-4 w-4" /> Dashboard
          </Link>
          <Link to="/admin/products" className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 font-medium transition-all hover:bg-violet-50 [&.active]:bg-gradient-to-r [&.active]:from-violet-100 [&.active]:to-pink-50 [&.active]:font-bold [&.active]:text-violet-700 [&.active]:shadow-sm">
            <Package className="h-4 w-4" /> Products
          </Link>
          <Link to="/admin/categories" className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 font-medium transition-all hover:bg-violet-50 [&.active]:bg-gradient-to-r [&.active]:from-violet-100 [&.active]:to-pink-50 [&.active]:font-bold [&.active]:text-violet-700 [&.active]:shadow-sm">
            <Tags className="h-4 w-4" /> Categories
          </Link>
          <Link to="/admin/orders" className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 font-medium transition-all hover:bg-violet-50 [&.active]:bg-gradient-to-r [&.active]:from-violet-100 [&.active]:to-pink-50 [&.active]:font-bold [&.active]:text-violet-700 [&.active]:shadow-sm">
            <ShoppingCart className="h-4 w-4" /> Orders
          </Link>
          <Link to="/admin/coupons" className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 font-medium transition-all hover:bg-violet-50 [&.active]:bg-gradient-to-r [&.active]:from-violet-100 [&.active]:to-pink-50 [&.active]:font-bold [&.active]:text-violet-700 [&.active]:shadow-sm">
            <TicketPercent className="h-4 w-4" /> Coupons
          </Link>
          {user?.roles?.includes("ROLE_ADMIN") && (
            <Link to="/admin/users" className="flex items-center gap-2.5 rounded-xl px-4 py-2.5 font-medium transition-all hover:bg-violet-50 [&.active]:bg-gradient-to-r [&.active]:from-violet-100 [&.active]:to-pink-50 [&.active]:font-bold [&.active]:text-violet-700 [&.active]:shadow-sm">
              <Users className="h-4 w-4" /> Users
            </Link>
          )}
        </nav>
      </aside>
      <section className="rounded-2xl bg-card p-5 shadow-md">
        <Outlet />
      </section>
    </div>
  );
}