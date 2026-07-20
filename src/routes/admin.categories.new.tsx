import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/lib/api/client";
import { api } from "@/lib/api/client";

export const Route = createFileRoute("/admin/categories/new")({
  component: AdminCreateCategory,
});

function AdminCreateCategory() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [f, setF] = useState({ name: "", description: "" });

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.post("/api/categories", {
        name: f.name,
        description: f.description,
      }).then(r => r.data);
      
      toast.success("Category created!");
      navigate({ to: "/admin/categories" });
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to create category"));
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">Add New Category</h1>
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
          <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Create Category"}</Button>
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/admin/categories" })}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}