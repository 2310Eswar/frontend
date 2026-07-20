import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { usersApi } from "@/lib/api/endpoints";
import type { SellerProfileResponse } from "@/lib/api-types";
import { Package, ShoppingCart, Users, DollarSign, Store, Phone, Mail, UserCircle } from "lucide-react";

export const Route = createFileRoute("/admin/sellers/$id")({
  component: AdminSellerProfile,
});

function AdminSellerProfile() {
  const { id } = Route.useParams();
  
  const profile = useQuery({
    queryKey: ["sellerProfile", id],
    queryFn: () => usersApi.getSellerProfile(Number(id)),
  });

  if (profile.isLoading) return (
    <div className="flex flex-col items-center justify-center p-24 space-y-4">
      <div className="h-10 w-10 animate-spin rounded-full border-4 border-primary border-r-transparent"></div>
      <p className="text-muted-foreground font-medium">Loading seller profile...</p>
    </div>
  );
  
  if (profile.isError || !profile.data) return (
    <div className="p-8 text-center text-red-500 bg-red-500/10 rounded-xl border border-red-500/20">
      <h3 className="font-bold text-lg mb-2">Error</h3>
      <p>Failed to load seller profile. Please try again.</p>
    </div>
  );

  const data = profile.data as SellerProfileResponse;
  const { seller, products, orders, customers } = data;
  const totalRevenue = orders.reduce((sum, o) => sum + o.totalAmount, 0);

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      {/* Header Section */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600 via-purple-600 to-fuchsia-600 p-8 text-white shadow-xl">
        <div className="absolute top-0 right-0 -mt-16 -mr-16 opacity-10">
          <Store className="h-64 w-64" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-5">
            <div className="flex h-20 w-20 items-center justify-center rounded-full bg-white/20 backdrop-blur-md border border-white/30 text-3xl font-bold uppercase shadow-inner">
              {seller.name.charAt(0)}
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h1 className="text-3xl font-extrabold tracking-tight">{seller.name}</h1>
                <span className="rounded-full bg-green-400/20 px-2.5 py-0.5 text-xs font-semibold text-green-100 border border-green-400/30">Active</span>
              </div>
              <p className="text-purple-100 font-medium">Seller Profile & Dashboard</p>
            </div>
          </div>
          <div className="flex flex-col gap-2 text-sm font-medium bg-black/10 p-4 rounded-xl backdrop-blur-sm border border-white/10">
            <div className="flex items-center gap-2">
              <Mail className="h-4 w-4 text-purple-200" />
              <span>{seller.email}</span>
            </div>
            <div className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-purple-200" />
              <span>{seller.mobileNumber || 'No mobile provided'}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[
          { label: "Total Revenue", value: `₹${totalRevenue.toFixed(2)}`, icon: DollarSign, color: "text-emerald-500", bg: "bg-emerald-500/10" },
          { label: "Total Orders", value: orders.length, icon: ShoppingCart, color: "text-blue-500", bg: "bg-blue-500/10" },
          { label: "Active Products", value: products.length, icon: Package, color: "text-purple-500", bg: "bg-purple-500/10" },
          { label: "Total Customers", value: customers.length, icon: Users, color: "text-amber-500", bg: "bg-amber-500/10" },
        ].map((stat, i) => (
          <div key={i} className="flex items-center gap-4 rounded-2xl border bg-card p-6 shadow-sm hover:shadow-md transition-shadow">
            <div className={`flex h-12 w-12 items-center justify-center rounded-full ${stat.bg} ${stat.color}`}>
              <stat.icon className="h-6 w-6" />
            </div>
            <div>
              <p className="text-sm font-medium text-muted-foreground">{stat.label}</p>
              <h3 className="text-2xl font-bold">{stat.value}</h3>
            </div>
          </div>
        ))}
      </div>

      {/* Tables Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        
        {/* Products Section */}
        <div className="rounded-2xl border bg-card/60 shadow-sm backdrop-blur-sm overflow-hidden flex flex-col">
          <div className="border-b px-6 py-4 bg-muted/20 flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <Package className="h-5 w-5 text-purple-500" /> 
              Product Catalog
            </h2>
            <span className="text-xs font-semibold bg-primary/10 text-primary px-2.5 py-1 rounded-full">{products.length} Items</span>
          </div>
          <div className="overflow-x-auto p-0 flex-1 max-h-96 overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/40 text-muted-foreground uppercase text-xs sticky top-0 backdrop-blur-md">
                <tr>
                  <th className="px-6 py-3 font-semibold">Product Name</th>
                  <th className="px-6 py-3 font-semibold text-right">Base Price</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {products.length === 0 ? (
                  <tr><td colSpan={2} className="px-6 py-8 text-center text-muted-foreground">No products listed yet.</td></tr>
                ) : products.map(p => (
                  <tr key={p.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-medium">{p.name}</td>
                    <td className="px-6 py-4 text-right font-semibold">₹{p.basePrice.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Orders Section */}
        <div className="rounded-2xl border bg-card/60 shadow-sm backdrop-blur-sm overflow-hidden flex flex-col">
          <div className="border-b px-6 py-4 bg-muted/20 flex items-center justify-between">
            <h2 className="text-lg font-bold flex items-center gap-2">
              <ShoppingCart className="h-5 w-5 text-blue-500" /> 
              Recent Orders
            </h2>
            <span className="text-xs font-semibold bg-primary/10 text-primary px-2.5 py-1 rounded-full">{orders.length} Orders</span>
          </div>
          <div className="overflow-x-auto p-0 flex-1 max-h-96 overflow-y-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-muted/40 text-muted-foreground uppercase text-xs sticky top-0 backdrop-blur-md">
                <tr>
                  <th className="px-6 py-3 font-semibold">Order ID</th>
                  <th className="px-6 py-3 font-semibold">Status</th>
                  <th className="px-6 py-3 font-semibold text-right">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {orders.length === 0 ? (
                  <tr><td colSpan={3} className="px-6 py-8 text-center text-muted-foreground">No orders received yet.</td></tr>
                ) : orders.map(o => (
                  <tr key={o.id} className="hover:bg-muted/30 transition-colors">
                    <td className="px-6 py-4 font-medium">#{o.id}</td>
                    <td className="px-6 py-4">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                        o.orderStatus === 'DELIVERED' ? 'bg-emerald-100 text-emerald-800 border border-emerald-200' :
                        o.orderStatus === 'CANCELLED' ? 'bg-rose-100 text-rose-800 border border-rose-200' :
                        'bg-blue-100 text-blue-800 border border-blue-200'
                      }`}>
                        {o.orderStatus}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right font-semibold">₹{o.totalAmount.toFixed(2)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
        
      </div>
      
      {/* Customers Section (Full Width) */}
      <div className="rounded-2xl border bg-card/60 shadow-sm backdrop-blur-sm overflow-hidden">
        <div className="border-b px-6 py-4 bg-muted/20 flex items-center justify-between">
          <h2 className="text-lg font-bold flex items-center gap-2">
            <Users className="h-5 w-5 text-amber-500" /> 
            Customer Base
          </h2>
          <span className="text-xs font-semibold bg-primary/10 text-primary px-2.5 py-1 rounded-full">{customers.length} Customers</span>
        </div>
        <div className="overflow-x-auto p-0 max-h-96 overflow-y-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/40 text-muted-foreground uppercase text-xs sticky top-0 backdrop-blur-md">
              <tr>
                <th className="px-6 py-3 font-semibold">Customer Name</th>
                <th className="px-6 py-3 font-semibold">Email Address</th>
                <th className="px-6 py-3 font-semibold">Mobile Number</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {customers.length === 0 ? (
                <tr><td colSpan={3} className="px-6 py-8 text-center text-muted-foreground">No unique customers yet.</td></tr>
              ) : customers.map(c => (
                <tr key={c.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4 font-medium flex items-center gap-3">
                    <UserCircle className="h-8 w-8 text-muted-foreground/50" />
                    {c.name}
                  </td>
                  <td className="px-6 py-4 text-muted-foreground">{c.email}</td>
                  <td className="px-6 py-4 text-muted-foreground">{c.mobileNumber || 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
      
    </div>
  );
}
