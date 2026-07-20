import { createFileRoute, Link } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { toast } from "sonner";
import { addressesApi } from "@/lib/api/endpoints";
import type { AddressRequest } from "@/lib/api-types";
import { useAuth } from "@/lib/auth-context";
import { Button } from "@/components/ui/button";
import { RequireAuth } from "@/components/RequireAuth";
import { apiErrorMessage } from "@/lib/api/client";
import { Trash2, Package, LayoutDashboard, User, MapPin, Map, Heart, LogOut, ShoppingBag, Plus } from "lucide-react";

export const Route = createFileRoute("/account")({ component: () => <RequireAuth><Account /></RequireAuth> });

function Account() {
  const { user, logout } = useAuth();
  const hasDashboardAccess = user?.roles?.some(r => ["ROLE_ADMIN", "ROLE_SELLER"].includes(r));
  const qc = useQueryClient();
  const addresses = useQuery({ queryKey: ["addresses"], queryFn: addressesApi.list });
  
  const [showForm, setShowForm] = useState(false);
  const [f, setF] = useState<AddressRequest>({ houseNo: "", street: "", city: "", state: "", country: "India", pincode: "" });
  
  const add = useMutation({
    mutationFn: () => addressesApi.add(f),
    onSuccess: () => { toast.success("Address saved successfully"); setShowForm(false); qc.invalidateQueries({ queryKey: ["addresses"] }); },
    onError: (e) => toast.error(apiErrorMessage(e, "Failed to save address")),
  });
  
  const del = useMutation({
    mutationFn: (id: number) => addressesApi.remove(id),
    onSuccess: () => { toast.success("Address removed"); qc.invalidateQueries({ queryKey: ["addresses"] }); },
    onError: (e) => toast.error(apiErrorMessage(e, "Failed to remove address")),
  });

  return (
    <div className="min-h-screen bg-slate-50/50 pb-12">
      <div className="mx-auto grid max-w-[1200px] gap-6 px-4 py-8 sm:px-6 md:grid-cols-[280px_1fr]">
        
        {/* Sidebar */}
        <aside className="space-y-6">
          {/* Profile Card */}
          <div className="overflow-hidden rounded-2xl bg-white shadow-xl shadow-slate-200/40 ring-1 ring-slate-100">
            <div className="h-24 w-full" style={{ background: 'linear-gradient(135deg, oklch(0.50 0.27 285), oklch(0.60 0.25 350))' }} />
            <div className="relative px-6 pb-6 text-center">
              <div className="mx-auto -mt-12 flex h-24 w-24 items-center justify-center rounded-full border-4 border-white bg-slate-100 shadow-md">
                <User className="h-10 w-10 text-slate-400" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-slate-800">{user?.name}</h2>
              <p className="text-sm text-slate-500">{user?.email}</p>
              {user?.roles?.includes("ROLE_ADMIN") ? (
                <span className="mt-3 inline-block rounded-full bg-purple-100 px-3 py-1 text-xs font-bold tracking-wider text-purple-700">
                  ADMIN
                </span>
              ) : user?.roles?.includes("ROLE_SELLER") ? (
                <span className="mt-3 inline-block rounded-full bg-blue-100 px-3 py-1 text-xs font-bold tracking-wider text-blue-700">
                  SELLER
                </span>
              ) : null}
            </div>
          </div>

          {/* Navigation Menu */}
          <nav className="rounded-2xl bg-white p-4 shadow-xl shadow-slate-200/40 ring-1 ring-slate-100">
            <div className="flex flex-col gap-1">
              <Link to="/orders" className="group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition-all hover:bg-primary/5 hover:text-primary">
                <ShoppingBag className="h-5 w-5 opacity-70 group-hover:opacity-100" /> My Orders
              </Link>
              <Link to="/wishlist" className="group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-slate-600 transition-all hover:bg-rose-50 hover:text-rose-600">
                <Heart className="h-5 w-5 opacity-70 group-hover:opacity-100" /> Wishlist
              </Link>
              
              {hasDashboardAccess && (
                <div className="my-2 border-t border-slate-100 pt-2">
                  <p className="mb-2 px-4 text-xs font-semibold uppercase tracking-wider text-slate-400">Store Management</p>
                  <Link to="/admin/products/new" className="group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-purple-600 transition-all hover:bg-purple-50">
                    <Plus className="h-5 w-5 opacity-70 group-hover:opacity-100" /> Add Product
                  </Link>
                  <Link to="/admin/products" className="group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-purple-600 transition-all hover:bg-purple-50">
                    <Package className="h-5 w-5 opacity-70 group-hover:opacity-100" /> Manage Products
                  </Link>
                  <Link to="/admin" className="group flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-purple-600 transition-all hover:bg-purple-50">
                    <LayoutDashboard className="h-5 w-5 opacity-70 group-hover:opacity-100" /> Dashboard
                  </Link>
                </div>
              )}
              
              <div className="my-2 border-t border-slate-100 pt-2" />
              <button onClick={logout} className="group flex w-full items-center gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium text-red-600 transition-all hover:bg-red-50">
                <LogOut className="h-5 w-5 opacity-70 group-hover:opacity-100" /> Logout
              </button>
            </div>
          </nav>
        </aside>

        {/* Main Content */}
        <section className="space-y-6">
          <div className="rounded-2xl bg-white p-6 sm:p-8 shadow-xl shadow-slate-200/40 ring-1 ring-slate-100">
            <div className="mb-6 flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <h1 className="text-2xl font-extrabold text-slate-800">Saved Addresses</h1>
                <p className="text-sm text-slate-500 mt-1">Manage where your orders are delivered</p>
              </div>
              {!showForm && (
                <Button onClick={() => setShowForm(true)} className="rounded-full shadow-md hover:shadow-lg transition-all gap-2" style={{ background: 'linear-gradient(135deg, oklch(0.50 0.27 285), oklch(0.60 0.25 350))' }}>
                  <Plus className="h-4 w-4" /> Add New
                </Button>
              )}
            </div>

            {showForm && (
              <form onSubmit={(e) => { e.preventDefault(); add.mutate(); }} className="mb-8 overflow-hidden rounded-2xl border border-slate-200 bg-slate-50/50 p-6 shadow-inner">
                <h3 className="mb-4 text-lg font-bold text-slate-700">Add New Address</h3>
                <div className="grid gap-4 sm:grid-cols-2">
                  {(Object.keys(f) as (keyof AddressRequest)[]).map(k => (
                    <div key={k} className="space-y-1">
                      <label className="text-xs font-semibold uppercase tracking-wider text-slate-500">{k}</label>
                      <input placeholder={`Enter ${k}`} required value={f[k]}
                        onChange={e => setF({ ...f, [k]: e.target.value })}
                        className="w-full rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm shadow-sm focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all" />
                    </div>
                  ))}
                </div>
                <div className="mt-6 flex justify-end gap-3 border-t border-slate-200 pt-4">
                  <Button type="button" variant="ghost" onClick={() => setShowForm(false)} className="rounded-full">Cancel</Button>
                  <Button type="submit" disabled={add.isPending} className="rounded-full px-8 shadow-md">
                    {add.isPending ? "Saving..." : "Save Address"}
                  </Button>
                </div>
              </form>
            )}

            {addresses.isLoading && (
              <div className="flex justify-center py-12">
                <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-t-transparent"></div>
              </div>
            )}
            
            {addresses.data?.length === 0 && !showForm && (
              <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-slate-50 py-16 text-center">
                <Map className="mb-4 h-12 w-12 text-slate-300" />
                <h3 className="text-lg font-bold text-slate-700">No addresses yet</h3>
                <p className="mt-1 text-sm text-slate-500 max-w-sm">Add an address so you can quickly checkout when buying your favorite items.</p>
                <Button onClick={() => setShowForm(true)} variant="outline" className="mt-6 rounded-full border-slate-300 shadow-sm">
                  Add Your First Address
                </Button>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              {addresses.data?.map(a => (
                <div key={a.id} className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all hover:-translate-y-1 hover:shadow-lg hover:border-primary/30">
                  <div className="absolute right-0 top-0 h-16 w-16 -translate-y-8 translate-x-8 rounded-full bg-primary/5 transition-transform group-hover:scale-150"></div>
                  
                  <div className="relative z-10">
                    <div className="mb-2 flex items-center gap-2 text-primary">
                      <MapPin className="h-5 w-5" />
                      <span className="text-sm font-bold tracking-wide uppercase">Address</span>
                    </div>
                    <p className="font-semibold text-slate-800 text-lg leading-tight mt-3">{a.houseNo}, {a.street}</p>
                    <p className="mt-2 text-sm text-slate-500 leading-relaxed">{a.city}, {a.state}<br/>{a.country} — <span className="font-medium text-slate-700">{a.pincode}</span></p>
                  </div>
                  
                  <div className="relative z-10 mt-6 flex items-center justify-end border-t border-slate-100 pt-3">
                    <button onClick={() => del.mutate(a.id)} aria-label="Delete address" className="flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-red-500 hover:bg-red-50 transition-colors">
                      <Trash2 className="h-3.5 w-3.5" /> Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}

