import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useMemo, useState } from "react";
import { toast } from "sonner";
import { cartApi, productsApi, reviewsApi } from "@/lib/api/endpoints";
import { inr, pct } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { useAuth } from "@/lib/auth-context";
import { ShoppingCart, Zap, Star, ShieldCheck, Truck, RotateCcw, Heart } from "lucide-react";
import { useWishlist } from "@/lib/wishlist";
import { apiErrorMessage } from "@/lib/api/client";
export const Route = createFileRoute("/products/$id")({ component: PDP });
function PDP() {
  const { id } = Route.useParams();
  const pid = Number(id);
  const navigate = useNavigate();
  const qc = useQueryClient();
  const { isAuthed } = useAuth();
  const { has, toggle } = useWishlist();
  const p = useQuery({ queryKey: ["product", pid], queryFn: () => productsApi.byId(pid) });
  const reviews = useQuery({ queryKey: ["reviews", pid], queryFn: () => reviewsApi.forProduct(pid) });
  const [variantId, setVariantId] = useState<number | null>(null);
  const [imgIdx, setImgIdx] = useState(0);
  const variant = useMemo(() => {
    if (!p.data?.variants?.length) return null;
    return p.data.variants.find(v => v.id === variantId) ?? p.data.variants[0];
  }, [p.data, variantId]);
  const gallery = useMemo(() => {
    if (!p.data) return [];
    const list = [
      ...(p.data.images?.map(i => i.url) ?? []),
      ...(p.data.imageUrl ? [p.data.imageUrl] : []),
    ].filter(Boolean);
    return list.length ? list : ["https://placehold.co/600x600/eef2ff/2874f0?text=Product"];
  }, [p.data]);
  const sizes = useMemo(() => {
    const set = new Set<string>(); p.data?.variants?.forEach(v => v.size && set.add(v.size));
    return [...set];
  }, [p.data]);
  const colors = useMemo(() => {
    const set = new Set<string>(); p.data?.variants?.forEach(v => v.color && set.add(v.color));
    return [...set];
  }, [p.data]);
  const addToCart = useMutation({
    mutationFn: () => {
      if (!variant) throw new Error("Please select a variant");
      return cartApi.add({ productVariantId: variant.id, quantity: 1 });
    },
    onSuccess: () => { toast.success("Added to cart"); qc.invalidateQueries({ queryKey: ["cart"] }); },
    onError: (e) => toast.error(apiErrorMessage(e, "Couldn't add to cart")),
  });
  function requireAuth(cb: () => void) {
    if (!isAuthed) {
      toast.info("Please log in to continue");
      navigate({ to: "/login", search: { next: `/products/${id}` } as any });
      return;
    }
    cb();
  }
  if (p.isLoading) return <div className="mx-auto max-w-[1400px] p-6"><div className="h-96 animate-pulse rounded-sm bg-muted" /></div>;
  if (p.isError || !p.data) return <div className="mx-auto max-w-[1400px] p-6 text-destructive">Product not found or backend unreachable.</div>;
  const price = Number(variant?.sellingPrice ?? variant?.price ?? p.data.basePrice ?? 0);
  const mrp = Number(variant?.mrp ?? p.data.basePrice ?? 0);
  const discount = mrp > price ? pct(price, mrp) : Number(variant?.discountPercentage ?? 0);
  const inStock = (variant?.stockQuantity ?? 0) > 0;
  const avgRating = reviews.data?.length
    ? (reviews.data.reduce((s, r) => s + r.rating, 0) / reviews.data.length).toFixed(1)
    : "4.2";
  return (
    <div className="mx-auto max-w-[1400px] px-3 py-4 sm:px-6">
      <div className="grid gap-4 rounded-sm bg-card p-4 shadow-sm md:grid-cols-[minmax(0,480px)_1fr]">
        {/* Gallery */}
        <div className="md:sticky md:top-24 md:self-start elevation-1">
          <div className="grid aspect-square place-items-center overflow-hidden rounded-sm border border-border bg-muted">
            <img src={gallery[imgIdx]} alt={p.data.name} className="max-h-full max-w-full object-contain p-4" />
          </div>
          {gallery.length > 1 && (
            <div className="mt-3 flex gap-2 overflow-x-auto">
              {gallery.map((g, i) => (
                <button key={i} onClick={() => setImgIdx(i)}
                  className={`h-16 w-16 shrink-0 overflow-hidden rounded-sm bg-muted ring-2 transition-fast ${i === imgIdx ? "ring-primary" : "ring-transparent"}`}>
                  <img src={g} alt="" className="h-full w-full object-contain p-1" />
                </button>
              ))}
            </div>
          )}
          <div className="mt-3 flex gap-2">
            <Button onClick={() => requireAuth(() => addToCart.mutate())}
              disabled={!inStock || addToCart.isPending}
              className="flex-1 gap-2 hover:opacity-95">
              <ShoppingCart className="h-4 w-4" /> Add to cart
            </Button>
            <Button variant="default" onClick={() => requireAuth(() => {
              if (!variant) return toast.error("Select a variant");
              addToCart.mutate(undefined, { onSuccess: () => navigate({ to: "/checkout" }) });
            })} disabled={!inStock} className="flex-1 gap-2">
              <Zap className="h-4 w-4" /> Buy now
            </Button>
          </div>
        </div>
        {/* Details */}
        <div>
          <p className="mb-1 text-xs text-muted-foreground">{p.data.category?.name}</p>
          <div className="flex items-start justify-between gap-2">
            <h1 className="text-xl font-semibold sm:text-2xl">{p.data.name}</h1>
            <button onClick={() => toggle(p.data!.id)} aria-label="Wishlist" className="grid h-9 w-9 place-items-center rounded-full hover:bg-muted transition-fast">
              <Heart className={`h-5 w-5 ${has(p.data.id) ? "fill-destructive text-destructive" : "text-muted-foreground"}`} />
            </button>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-3 text-sm">
            <span className="inline-flex items-center gap-1 rounded-sm bg-rating px-2 py-0.5 font-semibold text-white">
              {avgRating} <Star className="h-3 w-3 fill-current" />
            </span>
            <span className="text-muted-foreground">{reviews.data?.length ?? 0} Ratings & Reviews</span>
          </div>
          {inStock ? (
            <p className="mt-3 text-sm font-semibold text-success">In stock — Extra ₹{Math.round(mrp - price)} off</p>
          ) : (
            <p className="mt-3 text-sm font-semibold text-destructive">Out of stock</p>
          )}
          <div className="mt-3 flex flex-wrap items-baseline gap-3">
            <span className="text-3xl font-semibold text-price">{inr(price)}</span>
            {mrp > price && <span className="text-base text-muted-foreground line-through">{inr(mrp)}</span>}
            {discount > 0 && <span className="text-base font-semibold text-discount">{discount}% off</span>}
          </div>
          {/* Size pills */}
          {sizes.length > 0 && (
            <VariantPills label="Size" values={sizes}
              selected={variant?.size}
              onSelect={(v) => {
                const match = p.data!.variants?.find(x => x.size === v && (!variant?.color || x.color === variant.color)) ?? p.data!.variants?.find(x => x.size === v);
                if (match) setVariantId(match.id);
              }} />
          )}
          {/* Color pills */}
          {colors.length > 0 && (
            <VariantPills label="Color" values={colors}
              selected={variant?.color}
              onSelect={(v) => {
                const match = p.data!.variants?.find(x => x.color === v && (!variant?.size || x.size === variant.size)) ?? p.data!.variants?.find(x => x.color === v);
                if (match) setVariantId(match.id);
              }} />
          )}
          <div className="mt-6 grid grid-cols-3 gap-3 rounded-sm border p-3 text-center text-xs">
            <Perk icon={<Truck className="h-5 w-5" />} label="Free Delivery" />
            <Perk icon={<RotateCcw className="h-5 w-5" />} label="7-Day Returns" />
            <Perk icon={<ShieldCheck className="h-5 w-5" />} label="Warranty" />
          </div>
          {p.data.description && (
            <section className="mt-6">
              <h2 className="mb-2 text-lg font-semibold">About this product</h2>
              <p className="whitespace-pre-line text-sm text-muted-foreground">{p.data.description}</p>
            </section>
          )}
        </div>
      </div>
      {/* Reviews */}
      <section className="mt-4 rounded-sm bg-card p-4 shadow-sm">
        <h2 className="mb-3 text-lg font-semibold">Ratings & Reviews</h2>
        {reviews.isLoading && <p className="text-sm text-muted-foreground">Loading reviews…</p>}
        {reviews.data?.length === 0 && <p className="text-sm text-muted-foreground">No reviews yet. Be the first to review.</p>}
        <ul className="divide-y">
          {reviews.data?.map(r => (
            <li key={r.id} className="py-3">
              <div className="mb-1 flex items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-sm bg-rating px-1.5 py-0.5 text-xs font-semibold text-white">
                  {r.rating} <Star className="h-3 w-3 fill-current" />
                </span>
                <span className="text-xs text-muted-foreground">User #{r.userId}</span>
              </div>
              <p className="text-sm">{r.comment}</p>
            </li>
          ))}
        </ul>
        {isAuthed && <ReviewForm productId={pid} onDone={() => reviews.refetch()} />}
        {!isAuthed && (
          <p className="mt-3 text-sm text-muted-foreground">
            <Link to="/login" className="font-semibold text-primary hover:underline">Log in</Link> to write a review.
          </p>
        )}
      </section>
    </div>
  );
}
function VariantPills({ label, values, selected, onSelect }: {
  label: string; values: string[]; selected?: string; onSelect: (v: string) => void;
}) {
  return (
    <div className="mt-4">
      <p className="mb-1 text-sm font-semibold">{label}: <span className="font-normal text-muted-foreground">{selected}</span></p>
      <div className="flex flex-wrap gap-2">
        {values.map(v => (
          <button key={v} onClick={() => onSelect(v)}
            data-selected={selected === v}
            className={`min-w-[3rem] rounded-sm border px-3 py-1.5 text-sm transition-fast ${selected === v ? "border-primary bg-primary/5 text-primary font-semibold" : "border-border hover:border-primary"}`}>
            {v}
          </button>
        ))}
      </div>
    </div>
  );
}
function Perk({ icon, label }: { icon: React.ReactNode; label: string }) {
  return (
    <div className="flex flex-col items-center gap-1">
      <span className="text-primary">{icon}</span>
      <span className="font-medium">{label}</span>
    </div>
  );
}
function ReviewForm({ productId, onDone }: { productId: number; onDone: () => void }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const m = useMutation({
    mutationFn: () => reviewsApi.add({ productId, rating, comment }),
    onSuccess: () => { toast.success("Review posted"); setComment(""); onDone(); },
    onError: (e) => toast.error(apiErrorMessage(e, "Couldn't post review")),
  });
  return (
    <form onSubmit={(e) => { e.preventDefault(); if (!comment.trim()) return; m.mutate(); }}
      className="mt-4 rounded-sm border p-3">
      <p className="mb-2 text-sm font-semibold">Write a review</p>
      <div className="mb-2 flex items-center gap-1">
        {[1, 2, 3, 4, 5].map(n => (
          <button key={n} type="button" onClick={() => setRating(n)}>
            <Star className={`h-5 w-5 ${n <= rating ? "fill-rating text-rating" : "text-muted-foreground"}`} />
          </button>
        ))}
      </div>
      <textarea value={comment} onChange={e => setComment(e.target.value)} rows={3}
        placeholder="What did you like or dislike?"
        className="w-full rounded-sm border border-input bg-background p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
      <Button type="submit" disabled={m.isPending} className="mt-2" size="sm">Submit review</Button>
    </form>
  );
}
