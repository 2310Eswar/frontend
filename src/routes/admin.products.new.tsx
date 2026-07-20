import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/lib/api/client";
import { api } from "@/lib/api/client";
import { categoriesApi } from "@/lib/api/endpoints";


export const Route = createFileRoute("/admin/products/new")({
  loader: async () => {
    const categories = await categoriesApi.list();
    return { categories };
  },
  component: AdminCreateProduct,
});

function AdminCreateProduct() {
  const { categories } = Route.useLoaderData();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [f, setF] = useState({ name: "", description: "", basePrice: "", categoryId: "" });
  const [galleryImages, setGalleryImages] = useState<File[]>([]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      const p = await api.post("/api/products", {
        name: f.name,
        description: f.description,
        basePrice: Number(f.basePrice),
        categoryId: Number(f.categoryId),
        variants: [{
          sku: `SKU-${Date.now()}`,
          size: "Standard",
          color: "Standard",
          price: Number(f.basePrice),
          stockQuantity: 10
        }]
      }).then(r => r.data);
      
      // Upload images
      for (const img of galleryImages) {
        const fd = new FormData();
        fd.append("file", img);
        await api.post(`/api/products/${p.id}/images`, fd, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      }
      
      toast.success("Product created!");
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      navigate({ to: "/admin/products" });
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to create product"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">Add New Product</h1>
      <form onSubmit={submit} className="max-w-xl space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Name</label>
          <input required value={f.name} onChange={e => setF({...f, name: e.target.value})} className="w-full border p-2 rounded-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea value={f.description} onChange={e => setF({...f, description: e.target.value})} className="w-full border p-2 rounded-sm" rows={4} />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Base Price</label>
          <input required type="number" value={f.basePrice} onChange={e => setF({...f, basePrice: e.target.value})} className="w-full border p-2 rounded-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Category</label>
          <select required value={f.categoryId} onChange={e => setF({...f, categoryId: e.target.value})} className="w-full border p-2 rounded-sm">
            <option value="">Select category</option>
            {categories.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Product Images (First image becomes primary automatically)</label>
          <input type="file" accept="image/*" multiple onChange={e => setGalleryImages(Array.from(e.target.files || []))} className="w-full border p-2 rounded-sm" />
        </div>
        <div className="flex gap-2 pt-4">
          <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Create Product"}</Button>
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/admin/products" })}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}
