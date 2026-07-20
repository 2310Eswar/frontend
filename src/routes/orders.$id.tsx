import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { ordersApi, paymentsApi } from "@/lib/api/endpoints";
import { inr } from "@/lib/format";
import { RequireAuth } from "@/components/RequireAuth";
import { Check, Truck, Package, MapPin, CheckCircle, XCircle, Loader2 } from "lucide-react";
import { formatDistanceToNow } from "date-fns";

export const Route = createFileRoute("/orders/$id")({ component: () => <RequireAuth><OrderDetail /></RequireAuth> });

const STAGES = [
  { key: "PLACED", label: "Order Placed", icon: Package, color: "from-amber-400 to-amber-500", bg: "bg-amber-100", text: "text-amber-700" },
  { key: "CONFIRMED", label: "Confirmed", icon: CheckCircle, color: "from-blue-400 to-blue-500", bg: "bg-blue-100", text: "text-blue-700" },
  { key: "PACKED", label: "Packed", icon: Package, color: "from-indigo-400 to-indigo-500", bg: "bg-indigo-100", text: "text-indigo-700" },
  { key: "SHIPPED", label: "Shipped", icon: Truck, color: "from-purple-400 to-purple-500", bg: "bg-purple-100", text: "text-purple-700" },
  { key: "OUT_FOR_DELIVERY", label: "Out for Delivery", icon: Truck, color: "from-orange-400 to-orange-500", bg: "bg-orange-100", text: "text-orange-700" },
  { key: "DELIVERED", label: "Delivered", icon: CheckCircle, color: "from-green-400 to-green-500", bg: "bg-green-100", text: "text-green-700" },
];

function OrderDetail() {
  const { id } = Route.useParams();
  const oid = Number(id);
  const order = useQuery({ queryKey: ["order", oid], queryFn: () => ordersApi.byId(oid) });
  const payment = useQuery({ queryKey: ["payment", oid], queryFn: () => paymentsApi.byOrder(oid), retry: false });

  const currentIdx = useMemo(() => {
    const status = order.data?.orderStatus;
    if (!status) return 0;
    return Math.max(0, STAGES.findIndex(s => s.key === status));
  }, [order.data?.orderStatus]);

  const isDelivered = order.data?.orderStatus === "DELIVERED";
  const isCancelled = order.data?.orderStatus === "CANCELLED";

  if (order.isLoading) return <OrderSkeleton />;
  if (order.isError || !order.data) return <OrderNotFound />;

  const o = order.data;

  return (
    <div className="mx-auto max-w-[1000px] space-y-4 px-3 py-6 sm:px-6">
      {/* Header Card */}
      <div className="rounded-2xl bg-card p-5 shadow-md border border-violet-50">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-xl font-bold text-violet-900">Order #{o.id}</h1>
            <p className="text-xs font-medium text-gray-500 mt-1">
              Placed on {new Date(o.createdAt).toLocaleString("en-IN", { dateStyle: "medium", timeStyle: "short" })}
              <span className="mx-2 text-violet-200">·</span>
              <span>{formatDistanceToNow(new Date(o.createdAt), { addSuffix: true })}</span>
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className={`inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-bold tracking-wide uppercase shadow-sm ${getStatusStyle(o.orderStatus)}`}>
              {o.orderStatus === "OUT_FOR_DELIVERY" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
              {o.orderStatus.replace(/_/g, " ")}
            </span>
          </div>
        </div>
      </div>

      {/* Delivery Tracking Timeline */}
      <div className="rounded-2xl bg-card p-6 shadow-md border border-violet-50">
        <div className="mb-6 flex items-center justify-between">
          <h2 className="text-xs font-bold uppercase tracking-widest text-gray-500">Delivery Tracking</h2>
          <span className="text-xs font-semibold text-violet-600">Step {currentIdx + 1} of {STAGES.length}</span>
        </div>

        {/* Progress Bar */}
        <div className="relative mb-8">
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-1 w-full bg-gray-100" />
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 h-1 bg-gradient-to-r from-emerald-400 to-teal-500 transition-all duration-500"
            style={{ width: `${((currentIdx) / (STAGES.length - 1)) * 100}%` }} />
          <ol className="relative flex justify-between">
            {STAGES.map((stage, i) => {
              const done = i <= currentIdx;
              const active = i === currentIdx && !isDelivered && !isCancelled;
              return (
                <li key={stage.key} className="flex flex-col items-center gap-2 text-center relative z-10">
                  <div className={`relative grid h-12 w-12 place-items-center rounded-full transition-all duration-500 ${
                    done ? `bg-gradient-to-br ${stage.color} shadow-lg shadow-emerald-200` : "bg-gray-100"
                  } ${active ? "animate-pulse ring-4 ring-emerald-200" : ""}`}>
                    {done ? (
                      <Check className="h-5 w-5 text-white" />
                    ) : (
                      <stage.icon className={`h-5 w-5 ${done ? "text-white" : "text-gray-400"}`} />
                    )}
                  </div>
                  <span className={`text-[10px] sm:text-xs font-bold tracking-wide uppercase transition-colors duration-300 ${done ? stage.text : "text-gray-400"}`}>
                    {stage.label}
                  </span>
                  {i < STAGES.length - 1 && (
                    <div className={`absolute left-1/2 top-6 h-1 w-full -translate-x-1/2 z-0 ${i < currentIdx ? "bg-gradient-to-r from-emerald-400 to-teal-500" : "bg-gray-100"}`} />
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        {/* Current Status Detail */}
        <div className={`rounded-xl p-4 transition-all duration-300 ${isDelivered ? "bg-green-50 border border-green-200" : isCancelled ? "bg-red-50 border border-red-200" : "bg-violet-50 border border-violet-200"}`}>
          <div className="flex items-start gap-3">
            <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${isDelivered ? "bg-green-100" : isCancelled ? "bg-red-100" : "bg-violet-100"}`}>
              {isDelivered ? <Check className="h-5 w-5 text-green-600" /> : isCancelled ? <XCircle className="h-5 w-5 text-red-600" /> : <Loader2 className="h-5 w-5 animate-spin text-violet-600" />}
            </div>
            <div className="flex-1">
              <p className={`font-semibold ${isDelivered ? "text-green-800" : isCancelled ? "text-red-800" : "text-violet-800"}`}>
                {isDelivered ? "Your order has been delivered!" : isCancelled ? "This order has been cancelled." : `Your order is currently: ${STAGES[currentIdx].label}`}
              </p>
              <p className="text-sm mt-1 text-gray-600">
                {isDelivered ? "Enjoy your purchase! You can write a review for the products." : isCancelled ? "Contact support if you have questions." : "We'll notify you when the status updates."}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Order Details Grid */}
      <div className="grid gap-4 md:grid-cols-[1fr_320px]">
        {/* Items Section */}
        <section className="rounded-2xl bg-card shadow-md border border-violet-50 overflow-hidden">
          <h2 className="bg-violet-50/50 p-5 text-xs font-bold uppercase tracking-widest text-violet-900 border-b border-violet-100">Items</h2>
          <ul className="divide-y divide-violet-50">
            {o.orderItems.map(it => (
              <li key={it.id} className="flex justify-between p-5 text-sm hover:bg-violet-50/30 transition-colors">
                <div className="flex items-center gap-4 min-w-0">
                  <div className="h-16 w-16 shrink-0 rounded-xl bg-gradient-to-br from-violet-50 to-pink-50 flex items-center justify-center overflow-hidden">
                    {it.imageUrl ? (
                      <img src={it.imageUrl} alt={it.productName} className="h-full w-full object-contain p-1" />
                    ) : (
                      <Package className="h-8 w-8 text-violet-300" />
                    )}
                  </div>
                  <div className="min-w-0">
                    <p className="font-bold text-gray-800 truncate">{it.productName}</p>
                    <p className="text-xs font-medium text-gray-500 mt-1">Qty {it.quantity}</p>
                  </div>
                </div>
                <span className="font-bold text-violet-700 whitespace-nowrap">{inr(it.price * it.quantity)}</span>
              </li>
            ))}
          </ul>
        </section>

        {/* Summary & Address Sidebar */}
        <aside className="h-fit rounded-2xl bg-card p-5 shadow-md border border-violet-50 md:sticky md:top-24">
          <h2 className="mb-4 text-xs font-bold uppercase tracking-widest text-gray-500">Order Summary</h2>
          <div className="space-y-3 text-sm">
            <div className="flex justify-between"><span>Subtotal ({o.orderItems.length} items)</span><span className="font-bold">{inr(o.totalAmount + (o.discountAmount || 0))}</span></div>
            {o.discountAmount && Number(o.discountAmount) > 0 && (
              <div className="flex justify-between text-emerald-600 font-medium"><span>Discount</span><span>-{inr(o.discountAmount)}</span></div>
            )}
            <div className="flex justify-between"><span>Delivery</span><span className="font-medium text-green-600">FREE</span></div>
            <div className="flex justify-between border-t border-violet-100 pt-3 text-base font-semibold"><span>Total</span><span className="text-violet-700">{inr(o.totalAmount)}</span></div>
          </div>

          <div className="mt-6 pt-6 border-t border-violet-100 space-y-3 text-sm">
            <div className="flex justify-between"><span>Payment</span><span className="font-medium">{payment.data?.paymentMethod ?? "—"} · {payment.data?.status ?? o.paymentStatus}</span></div>
            <div className="flex justify-between"><span>Order Status</span><span className="font-medium capitalize">{o.orderStatus.toLowerCase().replace(/_/g, " ")}</span></div>
          </div>

          {o.shippingAddress && (
            <div className="mt-6 rounded-xl bg-violet-50 p-4 text-sm">
              <p className="mb-2 text-[10px] font-bold uppercase tracking-widest text-violet-600 flex items-center gap-1">
                <MapPin className="h-3 w-3" /> Ship to
              </p>
              <p className="font-medium text-gray-800">{o.shippingAddress.houseNo}, {o.shippingAddress.street}</p>
              <p className="text-gray-600 mt-1">{o.shippingAddress.city}, {o.shippingAddress.state} — {o.shippingAddress.pincode}</p>
            </div>
          )}

          {isDelivered && (
            <div className="mt-6 rounded-xl bg-green-50 p-4 text-sm text-center">
              <p className="font-medium text-green-800 mb-2">Order Delivered Successfully</p>
              <p className="text-green-600">Thank you for shopping with us!</p>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}

function getStatusStyle(status: string) {
  const styles: Record<string, string> = {
    PLACED: "bg-amber-100 text-amber-700",
    CONFIRMED: "bg-blue-100 text-blue-700",
    PACKED: "bg-indigo-100 text-indigo-700",
    SHIPPED: "bg-purple-100 text-purple-700",
    OUT_FOR_DELIVERY: "bg-orange-100 text-orange-700",
    DELIVERED: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-700",
    RETURNED: "bg-gray-100 text-gray-700",
  };
  return styles[status] || "bg-gray-100 text-gray-700";
}

function OrderSkeleton() {
  return (
    <div className="mx-auto max-w-[1000px] px-3 py-6 sm:px-6 space-y-4">
      <div className="animate-pulse rounded-2xl bg-card p-5 shadow-md border border-violet-50">
        <div className="h-5 w-1/4 bg-violet-100 rounded mb-2" />
        <div className="h-3 w-1/2 bg-violet-100 rounded" />
      </div>
      <div className="animate-pulse rounded-2xl bg-card p-6 shadow-md border border-violet-50 h-64" />
      <div className="animate-pulse grid gap-4 md:grid-cols-[1fr_320px]">
        <div className="rounded-2xl bg-card shadow-md border border-violet-50 h-80" />
        <div className="rounded-2xl bg-card p-5 shadow-md border border-violet-50 h-80" />
      </div>
    </div>
  );
}

function OrderNotFound() {
  return (
    <div className="mx-auto max-w-[1000px] px-3 py-6 sm:px-6">
      <div className="rounded-2xl bg-card p-10 text-center shadow-md border border-violet-50">
        <div className="mx-auto mb-4 h-16 w-16 rounded-full bg-red-100 flex items-center justify-center">
          <XCircle className="h-8 w-8 text-red-500" />
        </div>
        <h2 className="text-xl font-bold text-gray-800 mb-2">Order Not Found</h2>
        <p className="text-gray-500 mb-6">The order you're looking for doesn't exist or you don't have permission to view it.</p>
        <a href="/orders" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-pink-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg hover:shadow-xl transition-all duration-300">
          Back to Orders
        </a>
      </div>
    </div>
  );
}