import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { Check, MapPin, CreditCard, PackageCheck } from "lucide-react";
import { addressesApi, cartApi, ordersApi, paymentsApi } from "@/lib/api/endpoints";
import { normalizeCart } from "@/lib/cart-utils";
import type { AddressRequest, AddressResponse } from "@/lib/api-types";
import { Button } from "@/components/ui/button";
import { RequireAuth } from "@/components/RequireAuth";
import { inr } from "@/lib/format";
import { apiErrorMessage } from "@/lib/api/client";
export const Route = createFileRoute("/checkout")({ component: () => <RequireAuth><Checkout /></RequireAuth> });
type Step = 0 | 1 | 2 | 3;
function Checkout() {
  const [step, setStep] = useState<Step>(0);
  const [addressId, setAddressId] = useState<number | null>(null);
  const [orderId, setOrderId] = useState<number | null>(null);
  const [couponCode, setCouponCode] = useState<string>("");
  const [paymentMethod, setPaymentMethod] = useState<string>("COD");
  const cart = useQuery({ queryKey: ["cart"], queryFn: cartApi.get, select: normalizeCart });
  const addresses = useQuery({ queryKey: ["addresses"], queryFn: addressesApi.list });
  const steps = [
    { label: "Address", icon: MapPin },
    { label: "Order Summary", icon: PackageCheck },
    { label: "Payment", icon: CreditCard },
    { label: "Success", icon: Check },
  ];
  return (
    <div className="mx-auto grid max-w-[1200px] gap-3 px-3 py-4 sm:px-6 md:grid-cols-[1fr_360px]">
      <div className="space-y-3">
        <ol className="flex items-center gap-1 rounded-sm bg-card p-3 text-xs shadow-sm sm:text-sm">
          {steps.map((s, i) => {
            const Icon = s.icon;
            const done = i < step, active = i === step;
            return (
              <li key={s.label} className="flex flex-1 items-center gap-2">
                <span className={`grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-bold ${done || active ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"}`}>
                  {done ? <Check className="h-3.5 w-3.5" /> : <Icon className="h-3.5 w-3.5" />}
                </span>
                <span className={`truncate ${active ? "font-semibold text-primary" : "text-muted-foreground"}`}>{s.label}</span>
                {i < steps.length - 1 && <span className="h-px flex-1 bg-border" />}
              </li>
            );
          })}
        </ol>
        {step === 0 && (
          <AddressStep
            addresses={addresses.data ?? []}
            loading={addresses.isLoading}
            selected={addressId}
            onSelect={setAddressId}
            onAdded={() => addresses.refetch()}
            onNext={() => addressId ? setStep(1) : toast.error("Select an address")}
          />
        )}
        {step === 1 && (
          <SummaryStep items={cart.data?.items ?? []} onBack={() => setStep(0)} onNext={() => setStep(2)} />
        )}
        {step === 2 && addressId && (
          <PaymentStep
            paymentMethod={paymentMethod}
            setPaymentMethod={setPaymentMethod}
            couponCode={couponCode}
            setCouponCode={setCouponCode}
            addressId={addressId}
            onBack={() => setStep(1)}
            onOrderPlaced={(oid) => { setOrderId(oid); setStep(3); }}
          />
        )}
        {step === 3 && orderId && <SuccessStep orderId={orderId} />}
      </div>
      <aside className="h-fit rounded-sm bg-card p-4 shadow-sm md:sticky md:top-24">
        <h2 className="mb-3 border-b pb-2 text-xs font-semibold uppercase text-muted-foreground">Price Details</h2>
        <div className="space-y-2 text-sm">
          <Row label={`Items (${cart.data?.items.length ?? 0})`} value={inr(cart.data?.totalPrice ?? 0)} />
          <Row label="Delivery" value={<span className="text-success">FREE</span>} />
        </div>
        <div className="mt-3 flex justify-between border-t border-dashed pt-3 text-base font-semibold">
          <span>Total</span><span>{inr(cart.data?.totalPrice ?? 0)}</span>
        </div>
      </aside>
    </div>
  );
}
function Row({ label, value }: { label: string; value: React.ReactNode }) {
  return <div className="flex justify-between"><span className="text-muted-foreground">{label}</span><span>{value}</span></div>;
}
function AddressStep({ addresses, loading, selected, onSelect, onNext, onAdded }: {
  addresses: AddressResponse[]; loading: boolean;
  selected: number | null; onSelect: (id: number) => void;
  onNext: () => void; onAdded: () => void;
}) {
  const [adding, setAdding] = useState(addresses.length === 0);
  return (
    <section className="rounded-sm bg-card p-4 shadow-sm">
      <h2 className="mb-3 text-lg font-semibold">Delivery Address</h2>
      {loading && <p className="text-sm text-muted-foreground">Loading addresses…</p>}
      <ul className="space-y-2">
        {addresses.map(a => (
          <li key={a.id}>
            <label className={`flex cursor-pointer items-start gap-3 rounded-sm border p-3 ${selected === a.id ? "border-primary bg-primary/5" : "border-border"}`}>
              <input type="radio" checked={selected === a.id} onChange={() => onSelect(a.id)} className="mt-1" />
              <div className="text-sm">
                <p className="font-semibold">{a.houseNo}, {a.street}</p>
                <p className="text-muted-foreground">{a.city}, {a.state}, {a.country} — {a.pincode}</p>
              </div>
            </label>
          </li>
        ))}
      </ul>
      {!adding && (
        <Button variant="outline" onClick={() => setAdding(true)} className="mt-3">+ Add new address</Button>
      )}
      {adding && <AddressForm onDone={(a) => { setAdding(false); onSelect(a.id); onAdded(); }} onCancel={() => setAdding(false)} />}
      <div className="mt-4 flex justify-end">
        <Button onClick={onNext} disabled={!selected} className="bg-accent text-accent-foreground hover:bg-accent/90">
          Deliver here
        </Button>
      </div>
    </section>
  );
}
function AddressForm({ onDone, onCancel }: { onDone: (a: AddressResponse) => void; onCancel: () => void }) {
  const [f, setF] = useState<AddressRequest>({ houseNo: "", street: "", city: "", state: "", country: "India", pincode: "" });
  const m = useMutation({
    mutationFn: () => addressesApi.add(f),
    onSuccess: (a) => { toast.success("Address saved"); onDone(a); },
    onError: (e) => toast.error(apiErrorMessage(e, "Couldn't save address")),
  });
  return (
    <form onSubmit={(e) => { e.preventDefault(); m.mutate(); }} className="mt-3 grid gap-3 rounded-sm border p-3 sm:grid-cols-2">
      {(["houseNo", "street", "city", "state", "country", "pincode"] as const).map(k => (
        <input key={k} placeholder={k.toUpperCase()} required value={f[k]} onChange={e => setF({ ...f, [k]: e.target.value })}
          className="rounded-sm border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
      ))}
      <div className="sm:col-span-2 flex justify-end gap-2">
        <Button type="button" variant="outline" onClick={onCancel}>Cancel</Button>
        <Button type="submit" disabled={m.isPending}>Save address</Button>
      </div>
    </form>
  );
}
function SummaryStep({ items, onBack, onNext }: { items: any[]; onBack: () => void; onNext: () => void }) {
  return (
    <section className="rounded-sm bg-card p-4 shadow-sm">
      <h2 className="mb-3 text-lg font-semibold">Order Summary</h2>
      {items.length === 0 && <p className="text-sm text-muted-foreground">Your cart is empty.</p>}
      <ul className="divide-y">
        {items.map(it => (
          <li key={it.variantId} className="flex gap-3 py-3">
            <div className="h-16 w-16 shrink-0 rounded-sm bg-muted">
              <img src={it.imageUrl || "https://placehold.co/100"} alt="" className="h-full w-full object-contain p-1" />
            </div>
            <div className="min-w-0 flex-1 text-sm">
              <p className="line-clamp-1 font-medium">{it.productName}</p>
              <p className="text-xs text-muted-foreground">Qty {it.quantity} · {inr(it.price)}</p>
            </div>
            <div className="text-sm font-semibold">{inr(it.subtotal)}</div>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-between">
        <Button variant="outline" onClick={onBack}>Back</Button>
        <Button onClick={onNext} disabled={items.length === 0} className="bg-accent text-accent-foreground hover:bg-accent/90">
          Continue
        </Button>
      </div>
    </section>
  );
}
function PaymentStep({ paymentMethod, setPaymentMethod, couponCode, setCouponCode, addressId, onBack, onOrderPlaced }: {
  paymentMethod: string; setPaymentMethod: (v: string) => void;
  couponCode: string; setCouponCode: (v: string) => void;
  addressId: number; onBack: () => void; onOrderPlaced: (oid: number) => void;
}) {
  const qc = useQueryClient();
  const place = useMutation({
    mutationFn: async () => {
      const order = await ordersApi.place(addressId, couponCode || undefined);
      await paymentsApi.pay({ orderId: order.id, paymentMethod });
      return order;
    },
    onSuccess: (order) => {
      toast.success("Order placed!");
      qc.invalidateQueries({ queryKey: ["cart"] });
      qc.invalidateQueries({ queryKey: ["orders"] });
      onOrderPlaced(order.id);
    },
    onError: (e) => toast.error(apiErrorMessage(e, "Order failed")),
  });
  const methods = [
    { id: "COD", label: "Cash on Delivery" },
    { id: "UPI", label: "UPI" },
    { id: "CARD", label: "Credit / Debit Card" },
    { id: "NETBANKING", label: "Net Banking" },
  ];
  return (
    <section className="rounded-sm bg-card p-4 shadow-sm">
      <h2 className="mb-3 text-lg font-semibold">Payment</h2>
      <div className="mb-4 rounded-sm border p-3">
        <p className="mb-2 text-sm font-semibold">Apply coupon</p>
        <div className="flex gap-2">
          <input value={couponCode} onChange={e => setCouponCode(e.target.value.toUpperCase())}
            placeholder="Enter code" className="flex-1 rounded-sm border border-input bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary" />
        </div>
      </div>
      <ul className="space-y-2">
        {methods.map(m => (
          <li key={m.id}>
            <label className={`flex cursor-pointer items-center gap-3 rounded-sm border p-3 text-sm ${paymentMethod === m.id ? "border-primary bg-primary/5" : "border-border"}`}>
              <input type="radio" checked={paymentMethod === m.id} onChange={() => setPaymentMethod(m.id)} />
              {m.label}
            </label>
          </li>
        ))}
      </ul>
      <div className="mt-4 flex justify-between">
        <Button variant="outline" onClick={onBack}>Back</Button>
        <Button onClick={() => place.mutate()} disabled={place.isPending}
          className="bg-[oklch(0.7_0.18_45)] text-white hover:opacity-95">
          {place.isPending ? "Placing…" : "Confirm & Pay"}
        </Button>
      </div>
    </section>
  );
}
function SuccessStep({ orderId }: { orderId: number }) {
  const navigate = useNavigate();
  return (
    <section className="rounded-sm bg-card p-8 text-center shadow-sm">
      <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-success text-success-foreground">
        <Check className="h-8 w-8" />
      </div>
      <h2 className="mt-4 text-xl font-semibold">Order placed successfully</h2>
      <p className="mt-1 text-sm text-muted-foreground">Order #{orderId} — you'll receive updates by email.</p>
      <div className="mx-auto mt-6 grid max-w-md grid-cols-4 gap-1 text-xs">
        {["Placed", "Packed", "Shipped", "Delivered"].map((s, i) => (
          <div key={s} className="flex flex-col items-center gap-1">
            <span className={`h-2 w-full rounded-sm ${i === 0 ? "bg-primary" : "bg-muted"}`} />
            <span className={i === 0 ? "font-semibold text-primary" : "text-muted-foreground"}>{s}</span>
          </div>
        ))}
      </div>
      <div className="mt-6 flex justify-center gap-2">
        <Button onClick={() => navigate({ to: "/orders/$id", params: { id: String(orderId) } })}>Track order</Button>
        <Button variant="outline" onClick={() => navigate({ to: "/products" })}>Continue shopping</Button>
      </div>
    </section>
  );
}
