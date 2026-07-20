import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { categoriesApi } from "@/lib/api/endpoints";


export const Route = createFileRoute("/admin/categories/")({
  component: AdminCategories,
});

function AdminCategories() {
  const categories = useQuery({ queryKey: ["adminCategories"], queryFn: () => categoriesApi.listAdmin() });

  return (
    <div>
      <div className="flex justify-between items-center mb-4">
        <h1 className="text-xl font-bold">Categories</h1>
        <Link to="/admin/categories/new" className="inline-flex items-center justify-center rounded-sm text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:opacity-50 disabled:pointer-events-none ring-offset-background bg-primary text-primary-foreground hover:bg-primary/90 h-10 py-2 px-4">
          Add Category
        </Link>
      </div>

      <div className="border rounded-sm overflow-hidden">
        <table className="w-full text-sm text-left">
          <thead className="bg-muted text-muted-foreground uppercase text-xs">
            <tr>
              <th className="px-4 py-3">ID</th>
              <th className="px-4 py-3">Name</th>
              <th className="px-4 py-3">Description</th>
              <th className="px-4 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border">
            {categories.isLoading && <tr><td colSpan={4} className="px-4 py-4 text-center">Loading...</td></tr>}
            {categories.data?.map((c: any) => (
              <tr key={c.id} className="hover:bg-muted/50">
                <td className="px-4 py-3">{c.id}</td>
                <td className="px-4 py-3 font-medium">{c.name}</td>
                <td className="px-4 py-3">{c.description || "-"}</td>
                <td className="px-4 py-3 flex gap-2">
                  <Link to="/admin/categories/$id/edit" params={{ id: String(c.id) }} className="text-primary hover:underline">Edit</Link>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}