import { createFileRoute, Link } from "@tanstack/react-router";
import { ordersApi } from "@/lib/api/endpoints";
import { inr } from "@/lib/format";

export const Route = createFileRoute("/admin/orders/")({
  loader: async () => {
    const orders = await ordersApi.getAllAdmin({ page: 0, size: 50 });
    return { orders };
  },
  component: AdminOrders,
});

function AdminOrders() {
  const { orders } = Route.useLoaderData();

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">Orders</h1>
      <div className="border rounded-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted text-muted-foreground uppercase text-xs">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Payment</th>
              <th className="px-4 py-3">Total</th>
              <th className="px-4 py-3">Date</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {orders.content?.map((o) => (
              <tr key={o.id} className="hover:bg-muted/50">
                <td className="px-4 py-3">{o.id}</td>
                <td className="px-4 py-3">{o.userId}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-sm text-xs ${o.orderStatus === 'PLACED' ? 'bg-blue-100 text-blue-800' : o.orderStatus === 'SHIPPED' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'}`}>
                    {o.orderStatus}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-sm text-xs ${o.paymentStatus === 'COMPLETED' ? 'bg-success/20 text-success' : 'bg-warning/20 text-warning'}`}>
                    {o.paymentStatus}
                  </span>
                </td>
                <td className="px-4 py-3 font-medium">{inr(o.totalAmount)}</td>
                <td className="px-4 py-3">{new Date(o.createdAt).toLocaleDateString()}</td>
                <td className="px-4 py-3">
                  <Link to="/admin/orders/$id" params={{ id: String(o.id) }} className="text-primary hover:underline">View</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}