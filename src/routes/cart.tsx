import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { cartApi } from "@/lib/api/endpoints";
import { normalizeCart } from "@/lib/cart-utils";
import { inr } from "@/lib/format";
import { Button } from "@/components/ui/button";
import { RequireAuth } from "@/components/RequireAuth";
import { Minus, Plus, Trash2, ShoppingBag } from "lucide-react";
import { apiErrorMessage } from "@/lib/api/client";
export const Route = createFileRoute("/cart")({ component: () => <RequireAuth><CartPage /></RequireAuth> });
function CartPage() {
  const qc = useQueryClient();
  const navigate = useNavigate();
  const cart = useQuery({ queryKey: ["cart"], queryFn: cartApi.get, select: normalizeCart });
  const update = useMutation({
    mutationFn: ({ variantId, quantity }: { variantId: number; quantity: number }) => cartApi.update(variantId, quantity),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }),
    onError: (e) => toast.error(apiErrorMessage(e, "Couldn't update cart")),
  });
  const remove = useMutation({
    mutationFn: (variantId: number) => cartApi.remove(variantId),
    onSuccess: () => { toast.success("Removed"); qc.invalidateQueries({ queryKey: ["cart"] }); },
    onError: (e) => toast.error(apiErrorMessage(e, "Couldn't remove")),
  });
  if (cart.isLoading) return <div className="mx-auto max-w-[1200px] p-6"><div className="h-64 animate-pulse rounded-sm bg-muted" /></div>;
  const items = cart.data?.items ?? [];
  const subtotal = cart.data?.totalPrice ?? 0;
  const delivery = subtotal > 500 || subtotal === 0 ? 0 : 40;
  const total = subtotal + delivery;
  if (items.length === 0) {
    return (
      <div className="mx-auto max-w-md p-10 text-center">
        <ShoppingBag className="mx-auto mb-4 h-16 w-16 text-muted-foreground" />
        <h1 className="text-xl font-semibold">Your cart is empty</h1>
        <p className="mt-2 text-sm text-muted-foreground">Add items to it now.</p>
        <Link to="/products"><Button className="mt-4">Shop products</Button></Link>
      </div>
    );
  }
  return (
    <div className="mx-auto grid max-w-[1200px] gap-3 px-3 py-4 sm:px-6 md:grid-cols-[1fr_360px]">
      <section className="rounded-sm bg-card shadow-sm">
        <div className="border-b p-4"><h1 className="text-lg font-semibold">My Cart ({items.length})</h1></div>
        <ul className="divide-y">
          {items.map(it => (
            <li key={it.id ?? it.variantId} className="flex gap-3 p-4">
              <Link to="/products/$id" params={{ id: String(it.productId) }} className="h-24 w-24 shrink-0 overflow-hidden rounded-sm bg-muted">
                <img src={it.imageUrl || "https://placehold.co/200"} alt="" className="h-full w-full object-contain p-1" />
              </Link>
              <div className="min-w-0 flex-1">
                <Link to="/products/$id" params={{ id: String(it.productId) }} className="line-clamp-2 text-sm font-medium hover:text-primary">{it.productName}</Link>
                {(it.size || it.color) && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    {[it.size, it.color].filter(Boolean).join(" · ")}
                  </p>
                )}
                <div className="mt-2 flex items-baseline gap-2">
                  <span className="text-base font-semibold">{inr(it.price)}</span>
                </div>
                <div className="mt-3 flex items-center gap-3">
                  <div className="inline-flex items-center rounded-full border">
                    <button aria-label="Decrease" onClick={() => update.mutate({ variantId: it.variantId, quantity: Math.max(1, it.quantity - 1) })}
                      disabled={it.quantity <= 1} className="grid h-8 w-8 place-items-center hover:bg-muted disabled:opacity-40">
                      <Minus className="h-3 w-3" />
                    </button>
                    <span className="w-8 text-center text-sm font-semibold">{it.quantity}</span>
                    <button aria-label="Increase" onClick={() => update.mutate({ variantId: it.variantId, quantity: it.quantity + 1 })}
                      className="grid h-8 w-8 place-items-center hover:bg-muted">
                      <Plus className="h-3 w-3" />
                    </button>
                  </div>
                  <button onClick={() => remove.mutate(it.variantId)} className="inline-flex items-center gap-1 text-sm font-semibold text-destructive hover:underline">
                    <Trash2 className="h-4 w-4" /> Remove
                  </button>
                </div>
              </div>
              <div className="text-right text-sm font-semibold">{inr(it.subtotal)}</div>
            </li>
          ))}
        </ul>
        <div className="sticky bottom-0 flex justify-end border-t bg-card p-3">
          <Button size="lg" onClick={() => navigate({ to: "/checkout" })}
            className="bg-[oklch(0.7_0.18_45)] px-8 text-white hover:opacity-95">
            Place order
          </Button>
        </div>
      </section>
      <aside className="h-fit rounded-sm bg-card p-4 shadow-sm md:sticky md:top-24">
        <h2 className="mb-3 border-b pb-2 text-xs font-semibold uppercase text-muted-foreground">Price Details</h2>
        <dl className="space-y-2 text-sm">
          <Row label={`Price (${items.length} items)`} value={inr(subtotal)} />
          <Row label="Delivery Charges" value={delivery === 0 ? <span className="text-success">FREE</span> : inr(delivery)} />
        </dl>
        <div className="mt-3 flex items-center justify-between border-t border-dashed pt-3 text-base font-semibold">
          <span>Total Amount</span><span>{inr(total)}</span>
        </div>
        <p className="mt-2 text-xs font-semibold text-success">You will save ₹0 on this order</p>
      </aside>
    </div>
  );
}
function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="flex justify-between"><dt className="text-muted-foreground">{label}</dt><dd>{value}</dd></div>;
}
