import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useWishlist } from "@/lib/wishlist";
import { productsApi } from "@/lib/api/endpoints";
import { ProductCard } from "@/components/ProductCard";
import { Heart } from "lucide-react";
import { useEffect } from "react";

export const Route = createFileRoute("/wishlist")({ component: WishlistPage });

function WishlistPage() {
  const { ids, toggle } = useWishlist();
  const q = useQuery({
    queryKey: ["wishlist-products", ids],
    queryFn: () => Promise.all(ids.map(id => productsApi.byId(id).catch(() => null))),
    enabled: ids.length > 0,
  });

  const validProducts = (q.data ?? []).filter(Boolean);

  // Cleanup stale IDs (e.g. if a product was deleted from DB)
  useEffect(() => {
    if (q.isSuccess && q.data) {
      q.data.forEach((p, i) => {
        if (p === null && ids.includes(ids[i])) {
          toggle(ids[i]);
        }
      });
    }
  }, [q.isSuccess, q.data, ids, toggle]);

  const displayCount = q.isSuccess ? validProducts.length : ids.length;
  const showEmpty = ids.length === 0 || (q.isSuccess && validProducts.length === 0);

  return (
    <div className="mx-auto max-w-[1200px] px-3 py-4 sm:px-6">
      <div className="mb-3 rounded-sm bg-card p-4 shadow-sm">
        <h1 className="text-lg font-semibold">My Wishlist ({displayCount})</h1>
      </div>
      {showEmpty ? (
        <div className="rounded-sm bg-card p-10 text-center shadow-sm">
          <Heart className="mx-auto mb-3 h-14 w-14 text-muted-foreground" />
          <p className="text-sm text-muted-foreground">Your wishlist is empty. Save items to buy later.</p>
          <Link to="/products" className="mt-4 inline-block text-sm font-semibold text-primary hover:underline">Browse products</Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-1 rounded-sm bg-card p-2 shadow-sm sm:grid-cols-3 lg:grid-cols-4">
          {q.isLoading && Array.from({ length: 4 }).map((_, i) => <div key={i} className="aspect-[3/4] animate-pulse rounded-sm bg-muted" />)}
          {validProducts.map(p => <ProductCard key={p!.id} p={p!} />)}
        </div>
      )}
    </div>
  );
}
