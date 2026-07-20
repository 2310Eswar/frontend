import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { categoriesApi, productsApi } from "@/lib/api/endpoints";
import { ProductCard } from "@/components/ProductCard";
import { ChevronRight, Smartphone, Shirt, Laptop, Home as HomeIcon, Dumbbell, Footprints, Package, Watch, Flame, TrendingUp, Sparkles } from "lucide-react";

const getCategoryIcon = (name: string, className: string) => {
  const n = name.toLowerCase();
  if (n.includes('mobile') || n.includes('phone')) return <Smartphone className={className} />;
  if (n.includes('fashion') || n.includes('cloth') || n.includes('shirt')) return <Shirt className={className} />;
  if (n.includes('laptop') || n.includes('computer')) return <Laptop className={className} />;
  if (n.includes('appliance') || n.includes('home')) return <HomeIcon className={className} />;
  if (n.includes('sport') || n.includes('fitness')) return <Dumbbell className={className} />;
  if (n.includes('shoe') || n.includes('footwear')) return <Footprints className={className} />;
  if (n.includes('watch') || n.includes('clock') || n.includes('time')) return <Watch className={className} />;
  return <Package className={className} />;
};

export const Route = createFileRoute("/")({ component: Home });

function Home() {
  const cats = useQuery({ queryKey: ["categories"], queryFn: categoriesApi.list });
  const deals = useQuery({ queryKey: ["deals"], queryFn: productsApi.deals });
  const latest = useQuery({
    queryKey: ["products", { page: 0, size: 12 }],
    queryFn: () => productsApi.list({ page: 0, size: 12 }),
  });

  return (
    <div className="mx-auto max-w-[1400px] px-4 py-8 sm:px-6 lg:px-8 space-y-12">
      
      {/* Simple Category Strip */}
      <div className="mb-8">
        {cats.isLoading ? (
          <div className="flex gap-3 overflow-hidden">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="h-10 w-24 shrink-0 animate-pulse rounded-full bg-muted/60" />
            ))}
          </div>
        ) : cats.isError ? (
          <div className="text-sm font-medium text-destructive">Couldn't load categories.</div>
        ) : (
          <div className="flex items-center gap-3 overflow-x-auto pb-2 scrollbar-hide">
            {(cats.data ?? []).map((c) => (
              <Link 
                key={c.id} 
                to="/products" 
                search={{ categoryId: c.id, page: 0 } as any}
                className="group flex items-center gap-2 whitespace-nowrap rounded-full bg-card px-5 py-2.5 text-sm font-medium text-foreground/80 shadow-sm border border-border/50 transition-colors hover:bg-primary/10 hover:text-primary hover:border-primary/30"
              >
                {getCategoryIcon(c.name, "h-4 w-4")}
                {c.name}
              </Link>
            ))}
          </div>
        )}
      </div>

      {/* Hero banner */}
      <div className="relative overflow-hidden rounded-[2.5rem] shadow-2xl animate-in fade-in slide-in-from-bottom-8 duration-700 delay-100 group">
        {/* Dynamic Background */}
        <div className="absolute inset-0 bg-gradient-to-br from-indigo-950 via-purple-900 to-fuchsia-900" />
        <div className="absolute inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-20 mix-blend-overlay" />
        
        {/* Decorative Orbs */}
        <div className="absolute -top-24 -left-24 h-96 w-96 rounded-full bg-indigo-500/30 blur-3xl mix-blend-screen transition-transform duration-1000 group-hover:scale-110" />
        <div className="absolute top-1/2 -right-32 h-[30rem] w-[30rem] -translate-y-1/2 rounded-full bg-fuchsia-500/30 blur-3xl mix-blend-screen transition-transform duration-1000 group-hover:scale-110" />
        <div className="absolute -bottom-24 left-1/3 h-72 w-72 rounded-full bg-blue-500/30 blur-3xl mix-blend-screen transition-transform duration-1000 group-hover:scale-110" />
        
        <Link to="/products" className="relative flex min-h-[380px] w-full flex-col justify-center p-8 sm:p-16 lg:p-20 z-10">
          <div className="max-w-2xl">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 px-4 py-1.5 backdrop-blur-md border border-white/20 mb-6 shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-red-500"></span>
              </span>
              <p className="text-[10px] font-bold text-white tracking-widest uppercase">Big Savings Days</p>
            </div>
            
            <h1 className="text-4xl font-black tracking-tight text-white sm:text-6xl md:text-7xl mb-5 drop-shadow-lg leading-[1.1] pb-1">
              Up to <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-300 via-orange-400 to-rose-400 drop-shadow-sm">80% off</span><br/>
              on top brands
            </h1>
            
            <p className="text-sm sm:text-lg font-medium text-purple-100/90 mb-8 max-w-lg leading-relaxed">
              Bank offers • Free delivery • Easy returns • Secure checkout
            </p>
            
            <button className="group/btn inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-sm font-bold text-purple-900 shadow-[0_0_40px_rgba(255,255,255,0.2)] transition-all hover:scale-105 hover:shadow-[0_0_60px_rgba(255,255,255,0.4)] active:scale-95">
              Shop Now 
              <ChevronRight className="h-4 w-4 transition-transform group-hover/btn:translate-x-1" />
            </button>
          </div>
        </Link>
      </div>

      <Section 
        title="Deals of the Day" 
        icon={<Flame className="h-6 w-6 text-orange-500 drop-shadow-sm" />}
        loading={deals.isLoading} 
        error={deals.error}
        items={deals.data ?? []} 
        delay="delay-200"
      />
      
      <Section 
        title="Trending Products" 
        icon={<TrendingUp className="h-6 w-6 text-emerald-500 drop-shadow-sm" />}
        loading={latest.isLoading} 
        error={latest.error}
        items={latest.data?.content ?? []} 
        delay="delay-300"
      />
      
    </div>
  );
}

function Section({ title, icon, items, loading, error, delay }: {
  title: string; icon: React.ReactNode; items: any[]; loading: boolean; error: unknown; delay: string;
}) {
  return (
    <section className={`rounded-[2rem] bg-card/50 backdrop-blur-xl border border-border/50 shadow-sm animate-in fade-in slide-in-from-bottom-8 duration-700 ${delay} overflow-hidden`}>
      <div className="flex items-center justify-between border-b border-border/50 px-6 py-5 bg-gradient-to-r from-muted/40 to-transparent">
        <h2 className="text-xl font-bold flex items-center gap-3">
          {icon}
          {title}
        </h2>
        <Link 
          to="/products" 
          className="group flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-primary hover:text-primary/80 transition-colors bg-primary/10 hover:bg-primary/20 px-4 py-2 rounded-full shadow-sm"
        >
          View all
          <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
        </Link>
      </div>
      
      <div className="p-6 bg-card/30">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 sm:gap-6">
          {loading && Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="aspect-[3/4] animate-pulse rounded-[1.5rem] bg-muted/60" />
          ))}
          
          {error != null && !loading && (
            <div className="col-span-full rounded-2xl bg-destructive/10 border border-destructive/20 p-8 text-center">
              <p className="font-medium text-destructive">Failed to load {title.toLowerCase()}. Check backend connection.</p>
            </div>
          )}
          
          {!loading && !error && items.length === 0 && (
            <div className="col-span-full rounded-2xl bg-muted/30 border border-border/50 p-12 text-center">
              <Package className="h-12 w-12 text-muted-foreground/50 mx-auto mb-3" />
              <p className="font-medium text-muted-foreground">No products available yet.</p>
            </div>
          )}
          
          {!loading && !error && items.map(p => (
            <div key={p.id} className="transition-transform duration-300 hover:-translate-y-2">
              <ProductCard p={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
