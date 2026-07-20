import { createFileRoute, Link, Outlet, useMatchRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ordersApi } from "@/lib/api/endpoints";
import { inr } from "@/lib/format";
import { RequireAuth } from "@/components/RequireAuth";
import { Package, Truck, Clock, CheckCircle, ArrowRight } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
export const Route = createFileRoute("/orders")({ component: () => <RequireAuth><OrdersLayout /></RequireAuth> });

function OrdersLayout() {
  const matchRoute = useMatchRoute();
  const isExactOrders = matchRoute({ to: "/orders" });
  if (!isExactOrders) {
    return <Outlet />;
  }
  return <OrdersPage />;
}

function OrdersPage() {
  const q = useQuery({ queryKey: ["orders"], queryFn: ordersApi.mine });

  const getStatusConfig = (status: string) => {
    const configs: Record<string, { color: string; bg: string; icon: React.ReactNode; label: string }> = {
      PLACED: { color: "text-amber-700", bg: "bg-amber-100", icon: <Clock className="h-3 w-3" />, label: "Order Placed" },
      CONFIRMED: { color: "text-blue-700", bg: "bg-blue-100", icon: <CheckCircle className="h-3 w-3" />, label: "Confirmed" },
      PACKED: { color: "text-indigo-700", bg: "bg-indigo-100", icon: <Package className="h-3 w-3" />, label: "Packed" },
      SHIPPED: { color: "text-purple-700", bg: "bg-purple-100", icon: <Truck className="h-3 w-3" />, label: "Shipped" },
      OUT_FOR_DELIVERY: { color: "text-orange-700", bg: "bg-orange-100", icon: <Truck className="h-3 w-3" />, label: "Out for Delivery" },
      DELIVERED: { color: "text-green-700", bg: "bg-green-100", icon: <CheckCircle className="h-3 w-3" />, label: "Delivered" },
      CANCELLED: { color: "text-red-700", bg: "bg-red-100", icon: <Clock className="h-3 w-3" />, label: "Cancelled" },
      RETURNED: { color: "text-gray-700", bg: "bg-gray-100", icon: <ArrowRight className="h-3 w-3" />, label: "Returned" },
    };
    return configs[status] || { color: "text-gray-700", bg: "bg-gray-100", icon: <Package className="h-3 w-3" />, label: status };
  };

  if (q.isLoading) {
    return (
      <div className="mx-auto max-w-[1200px] px-3 py-4 sm:px-6">
        <div className="mb-3 rounded-2xl bg-card p-4 shadow-sm border border-violet-50">
          <h1 className="text-lg font-semibold text-violet-900">My Orders</h1>
        </div>
        <div className="space-y-3">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="animate-pulse rounded-2xl bg-card p-5 shadow-sm border border-violet-50">
              <div className="h-4 w-1/4 bg-violet-100 rounded mb-4" />
              <div className="h-3 w-1/2 bg-violet-100 rounded mb-2" />
              <div className="h-3 w-1/3 bg-violet-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (!q.data || q.data.length === 0) {
    return (
      <div className="mx-auto max-w-[1200px] px-3 py-4 sm:px-6">
        <div className="mb-3 rounded-2xl bg-card p-4 shadow-sm border border-violet-50">
          <h1 className="text-lg font-semibold text-violet-900">My Orders</h1>
        </div>
        <div className="rounded-2xl bg-card p-10 text-center shadow-sm border border-violet-50">
          <Package className="mx-auto mb-3 h-14 w-14 text-violet-300" />
          <p className="text-sm text-gray-500 mb-4">No orders yet.</p>
          <Link to="/products" className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-violet-500 to-pink-500 px-6 py-2.5 text-sm font-bold text-white shadow-lg hover:shadow-xl transition-all duration-300">
            Start Shopping <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-[1200px] px-3 py-4 sm:px-6">
      <div className="mb-3 rounded-2xl bg-card p-4 shadow-sm border border-violet-50">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold text-violet-900">My Orders</h1>
          <span className="rounded-full bg-violet-100 px-3 py-1 text-xs font-semibold text-violet-700">{q.data.length} order{q.data.length !== 1 ? "s" : ""}</span>
        </div>
      </div>
      <ul className="space-y-3">
        {q.data.map((o, _index) => {
          const statusConfig = getStatusConfig(o.orderStatus);
          const date = new Date(o.createdAt);
          const timeAgo = formatDistanceToNow(date, { addSuffix: true });
          return (
            <li key={o.id} className="group">
              <Link
                to="/orders/$id"
                params={{ id: String(o.id) }}
                className="block rounded-2xl bg-card p-5 shadow-sm transition-all duration-300 hover:shadow-lg border border-transparent hover:border-violet-100 relative overflow-hidden before:absolute before:inset-0 before:bg-gradient-to-r before:from-violet-500/5 before:to-pink-500/5 before:opacity-0 group-hover:before:opacity-100"
              >
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 relative z-10">
                  <div className="flex items-center gap-4 min-w-0">
                    <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${statusConfig.bg}`}>
                      {statusConfig.icon}
                    </div>
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-bold text-gray-800 truncate">Order #{o.id}</p>
                        <span className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wide ${statusConfig.color} ${statusConfig.bg}`}>
                          {statusConfig.label}
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1 flex items-center gap-2">
                        <span>{date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span>
                        <span className="text-violet-300">·</span>
                        <span>{timeAgo}</span>
                        <span className="text-violet-300">·</span>
                        <span>{o.orderItems.length} item{o.orderItems.length !== 1 ? "s" : ""}</span>
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-right sm:text-left">
                    <div>
                      <p className="text-sm font-bold text-violet-700">{inr(o.totalAmount)}</p>
                      <p className="text-xs text-gray-500">{o.paymentStatus}</p>
                    </div>
                    <div className="text-violet-400 opacity-0 group-hover:opacity-100 transition-opacity">
                      <ArrowRight className="h-5 w-5" />
                    </div>
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}