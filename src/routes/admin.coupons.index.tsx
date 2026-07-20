import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { couponsApi } from "@/lib/api/endpoints";
import { Button } from "@/components/ui/button";
import { inr } from "@/lib/format";
import { toast } from "sonner";
import { apiErrorMessage } from "@/lib/api/client";
import { api } from "@/lib/api/client";

export const Route = createFileRoute("/admin/coupons/")({
  component: AdminCoupons,
});

function AdminCoupons() {
  const queryClient = useQueryClient();
  const coupons = useQuery({ queryKey: ["adminCoupons"], queryFn: () => couponsApi.listAdmin() });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/api/coupons/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminCoupons"] });
      toast.success("Coupon deactivated");
    },
    onError: (err) => toast.error(apiErrorMessage(err, "Failed to deactivate coupon")),
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">Coupons</h1>
        <Link to="/admin/coupons/new" className="inline-flex items-center justify-center rounded-sm text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none ring-offset-background bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4">
          Add Coupon
        </Link>
      </div>

      <div className="border rounded-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted text-muted-foreground uppercase text-xs">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Code</th>
              <th className="px-4 py-3">Discount %</th>
              <th className="px-4 py-3">Max Discount</th>
              <th className="px-4 py-3">Valid Until</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {coupons.isLoading && <tr><td colSpan={7} className="px-4 py-4 text-center">Loading...</td></tr>}
            {coupons.data?.map((c: any) => (
              <tr key={c.id} className="hover:bg-muted/50">
                <td className="px-4 py-3">{c.id}</td>
                <td className="px-4 py-3 font-medium">{c.code}</td>
                <td className="px-4 py-3">{c.discountPercentage}%</td>
                <td className="px-4 py-3">{c.maxDiscountAmount ? inr(c.maxDiscountAmount) : "No limit"}</td>
                <td className="px-4 py-3">{c.validUntil ? new Date(c.validUntil).toLocaleDateString() : "No expiry"}</td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-sm text-xs ${c.active ? "bg-success/20 text-success" : "bg-destructive/20 text-destructive"}`}>
                    {c.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-3 flex gap-2">
                  {/* @ts-ignore */}
                  <Link to={`/admin/coupons/${c.id}/edit`} className="text-primary hover:underline">Edit</Link>
                  {c.active && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-destructive hover:text-destructive p-0 h-auto"
                      onClick={() => {
                        if (confirm("Deactivate this coupon?")) {
                          deleteMutation.mutate(c.id);
                        }
                      }}
                    >
                      Deactivate
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}