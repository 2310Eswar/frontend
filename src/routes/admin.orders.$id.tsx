import { createFileRoute, Link, useRouter } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { ordersApi } from "@/lib/api/endpoints";
import { inr } from "@/lib/format";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/admin/orders/$id")({
  loader: async ({ params }) => {
    const order = await ordersApi.byId(Number(params.id));
    return { order };
  },
  component: AdminOrderDetail,
});

function AdminOrderDetail() {
  const { order } = Route.useLoaderData();
  const router = useRouter();
  const [status, setStatus] = useState(order.orderStatus);

  const updateStatus = useMutation({
    mutationFn: (newStatus: string) => ordersApi.updateStatus(order.id, newStatus),
    onSuccess: () => {
      toast.success("Order status updated");
      router.invalidate();
    },
    onError: () => toast.error("Failed to update status")
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">Order #{order.id}</h1>
        <Link to="/admin/orders" className="text-primary hover:underline">Back to Orders</Link>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <div className="border rounded-sm p-4">
          <h3 className="font-medium mb-2">Order Info</h3>
          <dl className="space-y-1 text-sm">
            <div className="flex justify-between"><dt>Status</dt><dd><span className={`px-2 py-1 rounded-sm text-xs ${order.orderStatus === 'PLACED' ? 'bg-blue-100 text-blue-700' : order.orderStatus === 'SHIPPED' ? 'bg-yellow-100 text-yellow-700' : order.orderStatus === 'DELIVERED' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>{order.orderStatus}</span></dd></div>
            <div className="flex justify-between"><dt>Payment</dt><dd><span className={`px-2 py-1 rounded-sm text-xs ${order.paymentStatus === 'COMPLETED' ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-700'}`}>{order.paymentStatus}</span></dd></div>
            <div className="flex justify-between"><dt>Total</dt><dd className="font-bold">{inr(order.totalAmount)}</dd></div>
            <div className="flex justify-between"><dt>Discount</dt><dd>{inr(order.discountAmount || 0)}</dd></div>
            <div className="flex justify-between"><dt>Date</dt><dd>{new Date(order.createdAt).toLocaleString()}</dd></div>
            {order.couponCode && <div className="flex justify-between"><dt>Coupon</dt><dd>{order.couponCode}</dd></div>}
          </dl>
        </div>

        <div className="border rounded-sm p-4">
          <h3 className="font-medium mb-2">Shipping Address</h3>
          <address className="not-italic text-sm space-y-1">
            {order.shippingAddress && (
              <>
                <p>{order.shippingAddress.houseNo}, {order.shippingAddress.street}</p>
                <p>{order.shippingAddress.city}, {order.shippingAddress.state} {order.shippingAddress.pincode}</p>
                <p>{order.shippingAddress.country}</p>
              </>
            )}
          </address>
        </div>
      </div>

      <div className="mt-4 border rounded-sm overflow-hidden">
        <h3 className="font-medium p-4 border-b">Items</h3>
        <table className="w-full text-sm text-left">
          <thead className="bg-muted text-muted-foreground uppercase text-xs">
            <tr>
              <th className="px-4 py-3">Product</th>
              <th className="px-4 py-3">Qty</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {order.orderItems?.map(item => (
              <tr key={item.id} className="hover:bg-muted/50">
                <td className="px-4 py-3">{item.productName}</td>
                <td className="px-4 py-3">{item.quantity}</td>
                <td className="px-4 py-3">{inr(item.price)}</td>
                <td className="px-4 py-3">{inr(item.price * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="mt-4 flex items-center gap-4 border rounded-sm p-4 bg-card">
        <h3 className="font-medium">Update Status:</h3>
        <select 
          value={status} 
          onChange={e => setStatus(e.target.value)}
          className="rounded-sm border border-border px-3 py-1.5 text-sm focus:ring-2 focus:ring-primary"
        >
          <option value="PLACED">PLACED</option>
          <option value="PROCESSING">PROCESSING</option>
          <option value="SHIPPED">SHIPPED</option>
          <option value="DELIVERED">DELIVERED</option>
          <option value="CANCELLED">CANCELLED</option>
        </select>
        <Button 
          variant="default" 
          onClick={() => updateStatus.mutate(status)}
          disabled={updateStatus.isPending || status === order.orderStatus}
        >
          {updateStatus.isPending ? "Updating..." : "Update"}
        </Button>
      </div>
    </div>
  );
}