import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { Search, Zap, User, Heart, MapPin, LogOut, Package } from "lucide-react";
import { useEffect, useState } from "react";
import { useAuth } from "@/lib/auth-context";
import { cartApi } from "@/lib/api/endpoints";
import { normalizeCart } from "@/lib/cart-utils";
import { useWishlist } from "@/lib/wishlist";
import { Button } from "@/components/ui/button";
export function Header() {
  const { user, isAuthed, logout } = useAuth();
  const navigate = useNavigate();
  const [q, setQ] = useState("");
  const [count, setCount] = useState(0);
  const { ids: wish } = useWishlist();
  const pathname = useRouterState({ select: s => s.location.pathname });
  const hasDashboardAccess = user?.roles?.some(r => ["ROLE_ADMIN", "ROLE_SELLER"].includes(r));
  useEffect(() => {
    if (!isAuthed) { setCount(0); return; }
    let cancelled = false;
    cartApi.get()
      .then(raw => { if (!cancelled) setCount(normalizeCart(raw).items.reduce((s, i) => s + i.quantity, 0)); })
      .catch(() => { if (!cancelled) setCount(0); });
    return () => { cancelled = true; };
  }, [isAuthed, pathname]);
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (q.trim()) navigate({ to: "/products", search: { keyword: q.trim(), page: 0 } as any });
  }
  return (
    <header className="sticky top-0 z-40 bg-primary/90 backdrop-blur-md shadow-lg border-b border-primary/20">
      <div className="mx-auto flex max-w-[1400px] items-center gap-2 px-3 py-3 sm:gap-6 sm:px-6">
        <Link to="/" className="flex shrink-0 flex-col leading-none group" aria-label="ShopKart Home">
          <span className="text-xl font-extrabold tracking-tight sm:text-2xl drop-shadow-sm transition-fast group-hover:scale-105">Shop<span className="text-accent-foreground">Kart</span></span>
          <span className="hidden text-[10px] font-medium tracking-widest opacity-80 sm:block uppercase mt-0.5">
            Premium <span className="font-bold text-accent-foreground">Store</span>
          </span>
        </Link>
        <form onSubmit={submit} className="relative flex min-w-0 flex-1 max-w-2xl mx-auto" role="search">
          <label htmlFor="header-search" className="sr-only">Search products</label>
          <input
            id="header-search"
            value={q}
            onChange={e => setQ(e.target.value)}
            placeholder="Search for products, brands and more..."
            className="h-10 w-full rounded-sm bg-white/95 pl-5 pr-12 text-sm text-gray-800 shadow-sm placeholder:text-gray-400 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 transition-fast"
            autoComplete="off"
          />
          <button type="submit" aria-label="Search" className="absolute right-1 top-1/2 -translate-y-1/2 grid h-8 w-8 place-items-center rounded-sm bg-accent text-accent-foreground hover:opacity-90 transition-fast">
            <Search className="h-4 w-4" />
          </button>
        </form>
        <nav className="hidden items-center gap-2 text-sm font-medium md:flex" aria-label="Main navigation">
          {isAuthed ? (
            <>
              {hasDashboardAccess && (
                <Link to="/admin/products/new" className="rounded-sm bg-accent px-4 py-1.5 font-medium text-accent-foreground hover:opacity-90 transition-fast flex items-center gap-1.5">
                  <Package className="h-4 w-4" /> Add Product
                </Link>
              )}
              <Link to="/account" activeProps={{ className: "bg-white text-primary" }} className="rounded-sm bg-white px-4 py-1.5 font-medium text-primary hover:bg-gray-100 transition-fast flex items-center gap-1.5">
                <User className="h-4 w-4" /> Profile
              </Link>
              <Link to="/orders" className="rounded-sm bg-white/10 px-4 py-1.5 font-medium text-white hover:bg-white/20 transition-fast flex items-center gap-1.5">
                <Package className="h-4 w-4" /> Orders
              </Link>
              <Link to="/wishlist" className="flex items-center gap-1.5 text-white/90 hover:text-white transition-fast">
                <Heart className="h-4 w-4" /> Wishlist{wish.length > 0 && <span className="ml-0.5 rounded-xs bg-accent px-1.5 text-[10px] font-bold">{wish.length}</span>}
              </Link>
              <Button variant="ghost" className="text-white hover:bg-white/10" onClick={() => { logout(); navigate({ to: "/" }); }}>
                <LogOut className="h-4 w-4 mr-1" /> Logout
              </Button>
            </>
          ) : (
            <>
              <Link to="/login" className="rounded-sm bg-white px-6 py-1.5 font-medium text-primary hover:bg-gray-100 transition-fast">
                Login
              </Link>
              <Link to="/signup" search={{ next: undefined } as any} className="rounded-sm border-2 border-white px-6 py-1.5 font-medium text-white hover:bg-white/10 transition-fast">
                Sign Up
              </Link>
            </>
          )}
          <Link to="/cart" className="flex items-center gap-1.5 text-white/90 hover:text-white transition-fast" aria-label={`Cart${count > 0 ? `, ${count} items` : ', empty'}`}>
            <Zap className="h-4 w-4" fill="currentColor" />
            {count > 0 && <span className="ml-0.5 rounded-xs bg-yellow-400 text-primary px-1.5 text-[10px] font-bold">{count}</span>}
          </Link>
        </nav>
        {/* mobile cart */}
        <Link to="/cart" className="relative md:hidden text-white/90 hover:text-white" aria-label={`Cart${count > 0 ? `, ${count} items` : ', empty'}`}>
          <Zap className="h-6 w-6" fill="currentColor" />
          {count > 0 && <span className="absolute -right-1 -top-1 rounded-xs bg-yellow-400 text-primary px-1.5 text-[10px] font-bold">{count}</span>}
        </Link>
      </div>
      <div className="hidden border-t border-white/15 md:block bg-white/5">
        <div className="mx-auto flex max-w-[1400px] items-center gap-1 px-6 py-1 text-xs text-white/70">
          <MapPin className="h-3 w-3" /> Deliver to {user?.name?.split(" ")[0] ?? "you"} — set pincode in checkout
        </div>
      </div>
    </header>
  );
}