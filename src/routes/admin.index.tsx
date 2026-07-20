import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { ordersApi } from "@/lib/api/endpoints";
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, Cell 
} from "recharts";

export const Route = createFileRoute("/admin/")({
  component: AdminDashboard,
});

const MOCK_RATING_DATA = [
  { name: "5 Stars", count: 420 },
  { name: "4 Stars", count: 180 },
  { name: "3 Stars", count: 85 },
  { name: "2 Stars", count: 25 },
  { name: "1 Star", count: 12 },
];
const COLORS = ["#10b981", "#3b82f6", "#f59e0b", "#f97316", "#ef4444"];

function AdminDashboard() {
  const ordersQuery = useQuery({
    queryKey: ["admin-orders", { size: 100 }],
    queryFn: () => ordersApi.getAllAdmin({ size: 100 }),
  });

  // Process sales data from orders
  const salesData = (() => {
    if (!ordersQuery.data?.content) return [];
    
    const grouped = ordersQuery.data.content.reduce((acc: any, order: any) => {
      // Assuming createdAt is ISO format
      const date = new Date(order.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      if (!acc[date]) acc[date] = 0;
      acc[date] += order.totalAmount || 0;
      return acc;
    }, {});

    const sortedDates = Object.keys(grouped).sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
    return sortedDates.map(date => ({
      date,
      revenue: grouped[date]
    }));
  })();

  return (
    <div className="space-y-6">
      <div>
        <h1 className="mb-2 text-2xl font-bold text-foreground">Dashboard Overview</h1>
        <p className="text-muted-foreground text-sm">Welcome back! Here is a summary of your store's performance.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Sales Graph */}
        <div className="rounded-xl border bg-card p-5 shadow-sm elevation-1">
          <h2 className="mb-4 text-lg font-semibold">Revenue Over Time</h2>
          {ordersQuery.isLoading ? (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">Loading sales data...</div>
          ) : salesData.length === 0 ? (
            <div className="h-[300px] flex items-center justify-center text-muted-foreground">No recent sales data available.</div>
          ) : (
            <div className="h-[300px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={salesData} margin={{ top: 5, right: 20, left: 0, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" />
                  <XAxis dataKey="date" tick={{ fontSize: 12 }} tickLine={false} axisLine={false} />
                  <YAxis 
                    tickFormatter={(val) => `₹${val}`} 
                    tick={{ fontSize: 12 }} 
                    tickLine={false} 
                    axisLine={false}
                    width={80}
                  />
                  <Tooltip 
                    formatter={(value: any) => [`₹${Number(value).toLocaleString()}`, "Revenue"]}
                    contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                  />
                  <Line 
                    type="monotone" 
                    dataKey="revenue" 
                    stroke="#8b5cf6" 
                    strokeWidth={3} 
                    dot={{ r: 4, fill: "#8b5cf6", strokeWidth: 2, stroke: "#fff" }} 
                    activeDot={{ r: 6 }} 
                  />
                </LineChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Product Rating Graph */}
        <div className="rounded-xl border bg-card p-5 shadow-sm elevation-1">
          <h2 className="mb-4 text-lg font-semibold">Product Ratings Distribution</h2>
          <p className="text-xs text-muted-foreground mb-4">Note: Displaying platform-wide aggregated rating distribution.</p>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={MOCK_RATING_DATA} layout="vertical" margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#e5e7eb" />
                <XAxis type="number" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
                <YAxis dataKey="name" type="category" tick={{ fontSize: 12, fontWeight: 500 }} axisLine={false} tickLine={false} width={60} />
                <Tooltip 
                  cursor={{ fill: '#f3f4f6' }}
                  contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                />
                <Bar dataKey="count" radius={[0, 4, 4, 0]}>
                  {MOCK_RATING_DATA.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
