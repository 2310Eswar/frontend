import { createFileRoute, useNavigate, Outlet, useMatchRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { useMemo } from "react";
import { categoriesApi, productsApi } from "@/lib/api/endpoints";
import { ProductCard } from "@/components/ProductCard";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
interface Search {
  keyword?: string;
  categoryId?: number;
  page?: number;
  sort?: string;
  minPrice?: number;
  maxPrice?: number;
  minRating?: number;
}
export const Route = createFileRoute("/products")({
  validateSearch: (s: Record<string, unknown>): Search => ({
    keyword: s.keyword ? String(s.keyword) : undefined,
    categoryId: s.categoryId ? Number(s.categoryId) : undefined,
    page: s.page !== undefined ? Number(s.page) : 0,
    sort: s.sort ? String(s.sort) : undefined,
    minPrice: s.minPrice !== undefined ? Number(s.minPrice) : undefined,
    maxPrice: s.maxPrice !== undefined ? Number(s.maxPrice) : undefined,
    minRating: s.minRating !== undefined ? Number(s.minRating) : undefined,
  }),
  component: ProductsLayout,
});

function ProductsLayout() {
  const matchRoute = useMatchRoute();
  const isExactProducts = matchRoute({ to: "/products" });
  if (!isExactProducts) {
    return <Outlet />;
  }
  return <Catalog />;
}

function Catalog() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: Route.fullPath });
  const cats = useQuery({ queryKey: ["categories"], queryFn: categoriesApi.list });
  const products = useQuery({
    queryKey: ["products", search],
    queryFn: () => productsApi.list({
      keyword: search.keyword,
      categoryId: search.categoryId,
      page: search.page ?? 0,
      size: 20,
      sort: search.sort,
    }),
  });
  const filtered = useMemo(() => {
    const list = products.data?.content ?? [];
    return list.filter(p => {
      const v = p.variants?.[0];
      const price = Number(v?.sellingPrice ?? v?.price ?? p.basePrice ?? 0);
      if (search.minPrice != null && price < search.minPrice) return false;
      if (search.maxPrice != null && price > search.maxPrice) return false;
      return true;
    });
  }, [products.data, search.minPrice, search.maxPrice]);
  function set(patch: Partial<Search>) {
    navigate({ to: ".", search: (prev: any) => ({ ...prev, ...patch, page: patch.page ?? 0 }) });
  }
  const title = search.keyword ? `Results for "${search.keyword}"`
    : search.categoryId ? cats.data?.find(c => c.id === search.categoryId)?.name ?? "Category"
    : "All Products";
  return (
    <div className="mx-auto grid max-w-[1400px] gap-3 px-3 py-4 sm:px-6 md:grid-cols-[240px_1fr]">
      {/* Sidebar */}
      <aside className="hidden rounded-md bg-card p-4 elevation-1 md:block">
        <h3 className="mb-3 text-sm font-semibold uppercase tracking-wide">Filters</h3>
        <FilterGroup label="Categories">
          <ul className="space-y-1.5 text-sm">
            <li>
              <button onClick={() => set({ categoryId: undefined })}
                className={`w-full rounded-sm px-3 py-1.5 text-left transition-fast ${!search.categoryId ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"}`}>
                All
              </button>
            </li>
            {(cats.data ?? []).map(c => (
              <li key={c.id}>
                <button onClick={() => set({ categoryId: c.id, keyword: undefined })}
                  className={`w-full rounded-sm px-3 py-1.5 text-left transition-fast ${search.categoryId === c.id ? "bg-primary/10 text-primary font-medium" : "hover:bg-muted"}`}>
                  {c.name}
                </button>
              </li>
            ))}
          </ul>
        </FilterGroup>
        <FilterGroup label="Price">
          <div className="px-1">
            <Slider
              min={0} max={100000} step={500}
              value={[search.minPrice ?? 0, search.maxPrice ?? 100000]}
              onValueChange={([a, b]: number[]) => set({ minPrice: a, maxPrice: b })}
              className="slider-track"
            />
            <div className="mt-2 flex justify-between text-xs text-muted-foreground">
              <span>₹{search.minPrice ?? 0}</span><span>₹{search.maxPrice ?? 100000}</span>
            </div>
          </div>
        </FilterGroup>
        <FilterGroup label="Customer Ratings">
          {[4, 3, 2].map(r => (
            <label key={r} className="flex cursor-pointer items-center gap-2 rounded-sm px-2 py-1.5 text-sm hover:bg-muted transition-fast">
              <input type="radio" name="rating" checked={search.minRating === r} onChange={() => set({ minRating: r })} className="text-primary" />
              {r}★ & above
            </label>
          ))}
        </FilterGroup>
        <Button variant="outline" size="sm" className="w-full" onClick={() => navigate({ to: ".", search: {} as any })}>
          Clear filters
        </Button>
      </aside>
      {/* Content */}
      <section>
        <div className="mb-3 flex flex-wrap items-center justify-between gap-2 rounded-md bg-card p-3 elevation-1">
          <div className="min-w-0">
            <h1 className="truncate text-lg font-semibold sm:text-xl">{title}</h1>
            <p className="text-xs text-muted-foreground">
              {products.data ? `${products.data.totalElements} results` : "Loading…"}
            </p>
          </div>
          <label className="flex shrink-0 items-center gap-2 text-sm">
            <span className="text-muted-foreground">Sort by</span>
            <select
              value={search.sort ?? ""}
              onChange={e => set({ sort: e.target.value || undefined })}
              className="rounded-sm border border-border bg-card px-2 py-1.5 text-sm focus:ring-2 focus:ring-primary focus:border-transparent"
            >
              <option value="">Relevance</option>
              <option value="basePrice,asc">Price — Low to High</option>
              <option value="basePrice,desc">Price — High to Low</option>
              <option value="name,asc">Name A-Z</option>
            </select>
          </label>
        </div>
        {products.isError && (
          <div className="rounded-md bg-card p-6 text-sm text-destructive elevation-1">
            Failed to load products. Is the backend reachable?
          </div>
        )}
        <div className="grid grid-cols-2 gap-1.5 rounded-md bg-card p-2 elevation-1 sm:grid-cols-3 lg:grid-cols-4">
          {products.isLoading && Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-sm bg-muted" />
          ))}
          {!products.isLoading && filtered.length === 0 && (
            <p className="col-span-full p-6 text-center text-sm text-muted-foreground">No products match your filters.</p>
          )}
          {filtered.map(p => <ProductCard key={p.id} p={p} />)}
        </div>
        {products.data && products.data.totalPages > 1 && (
          <div className="mt-4 flex items-center justify-center gap-2">
            <Button variant="outline" size="sm" disabled={products.data.first} onClick={() => set({ page: (search.page ?? 0) - 1 })}>Previous</Button>
            <span className="text-sm">Page {(search.page ?? 0) + 1} of {products.data.totalPages}</span>
            <Button variant="outline" size="sm" disabled={products.data.last} onClick={() => set({ page: (search.page ?? 0) + 1 })}>Next</Button>
          </div>
        )}
      </section>
    </div>
  );
}
function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="mb-4 border-b pb-3 last:border-0">
      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wide text-muted-foreground">{label}</h4>
      {children}
    </div>
  );
}