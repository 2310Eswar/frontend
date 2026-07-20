import { Link } from "@tanstack/react-router";
import { Heart, Star } from "lucide-react";
import type { ProductResponse } from "@/lib/api-types";
import { inr, pct } from "@/lib/format";
import { useWishlist } from "@/lib/wishlist";
export function ProductCard({ p }: { p: ProductResponse }) {
  const v = p.variants?.[0];
  const price = Number(v?.sellingPrice ?? v?.price ?? p.basePrice ?? 0);
  const mrp = Number(v?.mrp ?? p.basePrice ?? 0);
  const discount = mrp > price ? pct(price, mrp) : Number(v?.discountPercentage ?? 0);
  const img = p.imageUrl || p.images?.[0]?.url || "https://placehold.co/400x400/eef2ff/2874f0?text=Product";
  const { has, toggle } = useWishlist();
  const wished = has(p.id);
  return (
    <Link
      to="/products/$id"
      params={{ id: String(p.id) }}
      className="group relative flex h-full flex-col overflow-hidden rounded-2xl border border-border/50 bg-white/70 backdrop-blur-sm p-3 transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:border-primary/30 hover:shadow-[0_12px_36px_-8px_rgb(0,0,0,0.12)] hover:-translate-y-1.5 dark:bg-card/60"
      aria-label={`View ${p.name}`}
    >
      <button
        onClick={(e) => { e.preventDefault(); toggle(p.id); }}
        aria-label={wished ? "Remove from wishlist" : "Add to wishlist"}
        aria-pressed={wished}
        className="absolute right-2 top-2 z-10 grid h-8 w-8 place-items-center rounded-full bg-white/90 elevation-1 ring-1 ring-border transition-all duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] hover:scale-110 hover:ring-primary active:scale-90"
      >
        <Heart className={`h-4 w-4 transition-all duration-300 ${wished ? "scale-110 fill-accent text-accent" : "text-muted-foreground"}`} />
      </button>
      <div className="flex flex-1 flex-col">
        <div className="mb-3 grid aspect-square place-items-center overflow-hidden rounded-xl bg-gradient-to-br from-violet-50 to-pink-50">
          <img
            src={img}
            alt={p.name}
            loading="lazy"
            className="h-full w-full object-contain p-2 transition-transform duration-700 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-110"
          />
        </div>
        <h3 className="mb-1 line-clamp-2 min-h-[2.5rem] text-sm font-medium text-foreground transition-colors duration-200 group-hover:text-primary">{p.name}</h3>
        <div className="mb-1 inline-flex w-fit items-center gap-1 rounded-md px-2 py-0.5 text-[11px] font-bold text-white shadow-sm bg-gradient-to-r from-[#10b981] to-[#059669]">
          4.2 <Star className="h-3 w-3 fill-current" />
        </div>
        <div className="mt-auto flex flex-wrap items-baseline gap-2">
          <span className="text-xl font-bold text-foreground tracking-tight">{inr(price)}</span>
          {mrp > price && <span className="text-sm text-muted-foreground line-through opacity-70">{inr(mrp)}</span>}
          {discount > 0 && <span className="text-xs font-extrabold text-success tracking-wide">{discount}% off</span>}
        </div>
      </div>
    </Link>
  );
}
