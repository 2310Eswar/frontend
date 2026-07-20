import { createFileRoute, useNavigate, useParams } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/lib/api/client";
import { api } from "@/lib/api/client";

export const Route = createFileRoute("/admin/categories/$id/edit")({
  loader: async ({ params }) => {
    const category = await api.get(`/api/categories/${params.id}`).then(r => r.data);
    return { category };
  },
  component: AdminEditCategory,
});

function AdminEditCategory() {
  const { category } = Route.useLoaderData() as { category: { id: number; name: string; description?: string } };
  const { id } = useParams({ from: "/admin/categories/$id/edit" });
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [f, setF] = useState({ name: category.name || "", description: category.description || "" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put(`/api/categories/${id}`, {
        name: f.name,
        description: f.description,
      });
      
      toast.success("Category updated!");
      navigate({ to: "/admin/categories" });
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to update category"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">Edit Category</h1>
      <form onSubmit={submit} className="max-w-xl space-y-4">
        <div>
          <label className="block text-sm font-medium mb-1">Name</label>
          <input required value={f.name} onChange={e => setF({...f, name: e.target.value})} className="w-full border p-2 rounded-sm" />
        </div>
        <div>
          <label className="block text-sm font-medium mb-1">Description</label>
          <textarea value={f.description} onChange={e => setF({...f, description: e.target.value})} className="w-full border p-2 rounded-sm" rows={4} />
        </div>
        <div className="flex gap-2 pt-4">
          <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Save Changes"}</Button>
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/admin/categories" })}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}