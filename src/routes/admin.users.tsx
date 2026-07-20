import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation } from "@tanstack/react-query";
import { usersApi } from "@/lib/api/endpoints";
import { toast } from "sonner";
import { useState } from "react";
import { Search, Users, ShieldCheck, Store, User, ExternalLink } from "lucide-react";

export const Route = createFileRoute("/admin/users")({
  component: AdminUsers,
});

function AdminUsers() {
  const { data: users, isLoading, isError, refetch } = useQuery({ queryKey: ["admin_users"], queryFn: usersApi.getAllAdmin });
  const [searchTerm, setSearchTerm] = useState("");

  const updateRole = useMutation({
    mutationFn: ({ userId, role }: { userId: number; role: string }) => usersApi.updateRole(userId, role),
    onSuccess: () => {
      toast.success("User role updated successfully");
      refetch();
    },
    onError: () => {
      toast.error("Failed to update user role");
    }
  });

  const filteredUsers = users?.filter(u => 
    u.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    u.email.toLowerCase().includes(searchTerm.toLowerCase())
  ) || [];

  const adminCount = users?.filter(u => u.role === 'ROLE_ADMIN').length || 0;
  const sellerCount = users?.filter(u => u.role === 'ROLE_SELLER').length || 0;
  const customerCount = users?.filter(u => u.role === 'ROLE_CUSTOMER').length || 0;

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold tracking-tight flex items-center gap-2">
            <Users className="h-8 w-8 text-primary" />
            Users Management
          </h1>
          <p className="text-muted-foreground mt-1">Manage user roles and view seller profiles.</p>
        </div>
        <div className="relative max-w-sm w-full">
          <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
            <Search className="h-4 w-4 text-muted-foreground" />
          </div>
          <input
            type="text"
            className="w-full bg-card/60 backdrop-blur-sm border border-border text-sm rounded-full focus:ring-primary focus:border-primary block pl-10 p-2.5 shadow-sm"
            placeholder="Search by name or email..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-primary/10 text-primary">
            <Users className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Total Users</p>
            <h3 className="text-2xl font-bold">{users?.length || 0}</h3>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-purple-500/10 text-purple-600">
            <ShieldCheck className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Admins</p>
            <h3 className="text-2xl font-bold">{adminCount}</h3>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-blue-500/10 text-blue-600">
            <Store className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Sellers</p>
            <h3 className="text-2xl font-bold">{sellerCount}</h3>
          </div>
        </div>
        <div className="flex items-center gap-4 rounded-2xl border bg-card p-5 shadow-sm">
          <div className="flex h-12 w-12 items-center justify-center rounded-full bg-amber-500/10 text-amber-600">
            <User className="h-6 w-6" />
          </div>
          <div>
            <p className="text-sm font-medium text-muted-foreground">Customers</p>
            <h3 className="text-2xl font-bold">{customerCount}</h3>
          </div>
        </div>
      </div>

      <div className="rounded-2xl border bg-card/60 backdrop-blur-sm shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-muted/40 text-muted-foreground uppercase text-xs">
              <tr>
                <th className="px-6 py-4 font-semibold">User</th>
                <th className="px-6 py-4 font-semibold">Contact</th>
                <th className="px-6 py-4 font-semibold">Role</th>
                <th className="px-6 py-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {isLoading && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground">
                    <div className="flex flex-col items-center justify-center space-y-3">
                      <div className="h-8 w-8 animate-spin rounded-full border-4 border-primary border-r-transparent"></div>
                      <p>Loading users...</p>
                    </div>
                  </td>
                </tr>
              )}
              {isError && (
                <tr>
                  <td colSpan={4} className="px-6 py-8 text-center text-red-500 bg-red-500/10 font-medium">Failed to load users.</td>
                </tr>
              )}
              {filteredUsers.length === 0 && !isLoading && !isError && (
                <tr>
                  <td colSpan={4} className="px-6 py-12 text-center text-muted-foreground font-medium">No users found matching your search.</td>
                </tr>
              )}
              {filteredUsers.map(user => (
                <tr key={user.id} className="hover:bg-muted/30 transition-colors">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-muted text-lg font-bold text-muted-foreground uppercase shadow-sm">
                        {user.name.charAt(0)}
                      </div>
                      <div className="font-medium text-foreground">{user.name}</div>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-col text-xs space-y-1">
                      <span className="text-foreground font-medium">{user.email}</span>
                      <span className="text-muted-foreground">{user.mobileNumber || 'No mobile'}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wider ${
                      user.role === 'ROLE_ADMIN' ? 'bg-purple-100 text-purple-800 border border-purple-200' :
                      user.role === 'ROLE_SELLER' ? 'bg-blue-100 text-blue-800 border border-blue-200' :
                      'bg-gray-100 text-gray-800 border border-gray-200'
                    }`}>
                      {user.role.replace('ROLE_', '')}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right">
                    <div className="flex items-center justify-end gap-2">
                      {user.role === 'ROLE_SELLER' && (
                        <Link to="/admin/sellers/$id" params={{ id: String(user.id) }} className="inline-flex items-center gap-1.5 rounded-lg bg-primary/10 text-primary px-3 py-2 text-xs font-semibold hover:bg-primary/20 transition-colors shadow-sm">
                          <ExternalLink className="h-3.5 w-3.5" />
                          View Profile
                        </Link>
                      )}
                      <select
                        className="rounded-lg border border-border bg-background px-3 py-2 text-xs font-medium focus:ring-2 focus:ring-primary/20 focus:border-primary shadow-sm transition-all"
                        value={user.role}
                        onChange={(e) => updateRole.mutate({ userId: user.id, role: e.target.value })}
                        disabled={updateRole.isPending}
                      >
                        <option value="ROLE_CUSTOMER">Customer</option>
                        <option value="ROLE_SELLER">Seller</option>
                        <option value="ROLE_ADMIN">Admin</option>
                      </select>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
