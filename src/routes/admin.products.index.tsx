import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { productsApi } from "@/lib/api/endpoints";
import { Button } from "@/components/ui/button";
import { inr } from "@/lib/format";
import { toast } from "sonner";
import { api } from "@/lib/api/client";

export const Route = createFileRoute("/admin/products/")({
  component: AdminProducts,
});

function AdminProducts() {
  const queryClient = useQueryClient();
  const products = useQuery({ queryKey: ["adminProducts", { page: 0, size: 100 }], queryFn: () => productsApi.listAdmin({ size: 100 }) });

  const deleteMutation = useMutation({
    mutationFn: (id: number) => api.delete(`/api/products/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["adminProducts"] });
      toast.success("Product deactivated");
    },
    onError: () => toast.error("Failed to deactivate product"),
  });

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">Products</h1>
        <Link to="/admin/products/new" className="inline-flex items-center justify-center rounded-sm text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none ring-offset-background bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4">
          Add Product
        </Link>
      </div>

      <div className="border rounded-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted text-muted-foreground uppercase text-xs">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Price</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {products.isLoading && <tr><td colSpan={5} className="px-4 py-4 text-center">Loading...</td></tr>}
            {products.data?.content.map((p) => (
              <tr key={p.id} className="hover:bg-muted/50">
                <td className="px-4 py-3">{p.id}</td>
                <td className="px-4 py-3 font-medium">{p.name}</td>
                <td className="px-4 py-3">
                  {(() => {
                    const v = p.variants?.[0];
                    const price = Number(v?.sellingPrice ?? v?.price ?? p.basePrice ?? 0);
                    return inr(price);
                  })()}
                </td>
                <td className="px-4 py-3">
                  <span className={`px-2 py-1 rounded-sm text-xs ${p.active ? "bg-success/20 text-success" : "bg-destructive/20 text-destructive"}`}>
                    {p.active ? "Active" : "Inactive"}
                  </span>
                </td>
                <td className="px-4 py-3 flex gap-2">
                  <Link to="/admin/products/$id/edit" params={{ id: String(p.id) }} className="text-primary hover:underline">Edit</Link>
                  <Link to="/products/$id" params={{ id: String(p.id) }} className="text-blue-500 hover:underline">View</Link>
                  {p.active && (
                    <Button 
                      variant="ghost" 
                      size="sm" 
                      className="text-destructive hover:text-destructive p-0 h-auto"
                      onClick={() => {
                        if (confirm("Deactivate this product?")) {
                          deleteMutation.mutate(p.id);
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
