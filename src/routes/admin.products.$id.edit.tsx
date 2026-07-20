import { createFileRoute, useNavigate, useParams } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { apiErrorMessage } from "@/lib/api/client";
import { api } from "@/lib/api/client";
import { categoriesApi, productsApi } from "@/lib/api/endpoints";
import type { ProductVariantResponse } from "@/lib/api-types";

export const Route = createFileRoute("/admin/products/$id/edit")({
  loader: async ({ params }) => {
    const [product, categories] = await Promise.all([
      productsApi.byId(Number(params.id)),
      categoriesApi.list(),
    ]);
    return { product, categories };
  },
  component: AdminEditProduct,
});

function AdminEditProduct() {
  const { product, categories } = Route.useLoaderData();
  const { id } = useParams({ from: "/admin/products/$id/edit" });
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [loading, setLoading] = useState(false);
  const [f, setF] = useState({ name: "", description: "", basePrice: "", categoryId: "" });
  const [galleryImages, setGalleryImages] = useState<File[]>([]);
  const [currentImages, setCurrentImages] = useState<Array<{ id: number; url: string; isPrimary: boolean }>>([]);
  const [variants, setVariants] = useState<ProductVariantResponse[]>([]);
  const [editingVariantId, setEditingVariantId] = useState<number | null>(null);
  const [variantForm, setVariantForm] = useState<{
    sku: string;
    size: string;
    color: string;
    price: string;
    mrp: string;
    sellingPrice: string;
    discountType: string;
    discountValue: string;
    discountStartAt: string;
    discountEndAt: string;
    stockQuantity: string;
  }>({ sku: "", size: "", color: "", price: "", mrp: "", sellingPrice: "", discountType: "", discountValue: "", discountStartAt: "", discountEndAt: "", stockQuantity: "" });

  useEffect(() => {
    if (product) {
      setF({
        name: product.name,
        description: product.description || "",
        basePrice: String(product.basePrice),
        categoryId: String(product.category?.id || ""),
      });
      if (product.images && product.images.length > 0) {
        setCurrentImages(product.images.map(img => ({
          id: img.id,
          url: img.url,
          isPrimary: img.primary,
        })));
      }
      if (product.variants && product.variants.length > 0) {
        setVariants(product.variants);
      }
    }
  }, [product]);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    try {
      await api.put(`/api/products/${id}`, {
        name: f.name,
        description: f.description,
        basePrice: Number(f.basePrice),
        categoryId: Number(f.categoryId),
        variants: variants.map(v => ({
          id: v.id, sku: v.sku, size: v.size, color: v.color, price: Number(v.price),
          mrp: v.mrp ? Number(v.mrp) : null,
          sellingPrice: v.sellingPrice ? Number(v.sellingPrice) : null,
          discountType: v.discountType || null,
          discountValue: v.discountValue ? Number(v.discountValue) : null,
          discountStartAt: v.discountStartAt || null,
          discountEndAt: v.discountEndAt || null,
          stockQuantity: v.stockQuantity ? Number(v.stockQuantity) : 0
        }))
      });

      // Upload images
      for (const img of galleryImages) {
        const fd = new FormData();
        fd.append("file", img);
        await api.post(`/api/products/${id}/images`, fd, {
          headers: { "Content-Type": "multipart/form-data" }
        });
      }

      toast.success("Product updated!");
      queryClient.invalidateQueries({ queryKey: ["product", Number(id)] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      queryClient.invalidateQueries({ queryKey: ["admin-products"] });
      navigate({ to: "/admin/products" });
    } catch (err) {
      toast.error(apiErrorMessage(err, "Failed to update product"));
    } finally {
      setLoading(false);
    }
  }

  async function deleteImage(imageId: number) {
    if (!confirm("Delete this image?")) return;
    try {
      await api.delete(`/api/products/${id}/images/${imageId}`);
      setCurrentImages(currentImages.filter(img => img.id !== imageId));
      toast.success("Image deleted");
    } catch (err) {
      toast.error("Failed to delete image");
    }
  }

  async function setPrimaryImage(imageId: number) {
    try {
      await api.patch(`/api/products/${id}/images/${imageId}/primary`);
      setCurrentImages(currentImages.map(img => ({
        ...img,
        isPrimary: img.id === imageId,
      })));
      queryClient.invalidateQueries({ queryKey: ["product", Number(id)] });
      queryClient.invalidateQueries({ queryKey: ["products"] });
      toast.success("Primary image updated");
    } catch (err) {
      toast.error("Failed to set primary image");
    }
  }

  function startEditVariant(variant: ProductVariantResponse) {
    setEditingVariantId(variant.id);
    setVariantForm({
      sku: variant.sku || "",
      size: variant.size || "",
      color: variant.color || "",
      price: variant.price?.toString() || "",
      mrp: variant.mrp?.toString() || "",
      sellingPrice: variant.sellingPrice?.toString() || "",
      discountType: variant.discountType || "",
      discountValue: variant.discountValue?.toString() || "",
      discountStartAt: variant.discountStartAt ? variant.discountStartAt.slice(0, 16) : "",
      discountEndAt: variant.discountEndAt ? variant.discountEndAt.slice(0, 16) : "",
      stockQuantity: variant.stockQuantity?.toString() || "",
    });
  }

  async function saveVariant(variantId: number) {
    try {
      if (variantId > 0) {
        await api.put(`/api/products/${id}/variants/${variantId}/pricing`, {
          price: variantForm.price ? Number(variantForm.price) : null,
          mrp: variantForm.mrp ? Number(variantForm.mrp) : null,
          sellingPrice: variantForm.sellingPrice ? Number(variantForm.sellingPrice) : null,
          discountType: variantForm.discountType || null,
          discountValue: variantForm.discountValue ? Number(variantForm.discountValue) : null,
          discountStartAt: variantForm.discountStartAt || null,
          discountEndAt: variantForm.discountEndAt || null,
        });
      }
      setVariants(variants.map(v => v.id === variantId ? { 
        ...v, 
        ...variantForm, 
        price: variantForm.price ? Number(variantForm.price) : (v.price || Number(variantForm.sellingPrice)) 
      } as any : v));
      setEditingVariantId(null);
      if (variantId > 0) {
        toast.success("Variant updated");
        queryClient.invalidateQueries({ queryKey: ["product", Number(id)] });
        queryClient.invalidateQueries({ queryKey: ["products"] });
      } else {
        toast.success("Variant added locally. Click 'Save Changes' to apply.");
      }
    } catch (err) {
      toast.error("Failed to update variant");
    }
  }

  function cancelEditVariant() {
    setEditingVariantId(null);
  }

  return (
    <div>
      <h1 className="text-xl font-bold mb-4">Edit Product</h1>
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

        <div className="border-t pt-4">
          <h3 className="font-medium mb-2">Images</h3>
          
          <div>
            <label className="block text-sm font-medium mb-1">Upload New Images</label>
            <input type="file" accept="image/*" multiple onChange={e => setGalleryImages(Array.from(e.target.files || []))} className="w-full border p-2 rounded-sm" />
          </div>

          {currentImages.length > 0 && (
            <div>
              <label className="block text-sm font-medium mb-1">Current Gallery</label>
              <div className="flex flex-wrap gap-2">
                {currentImages.map(img => (
                  <div key={img.id} className="relative border rounded p-1" style={{ width: 100 }}>
                    <img src={img.url} alt="" className="w-full aspect-square object-cover" />
                    {img.isPrimary && <span className="absolute top-1 right-1 bg-primary text-primary-foreground text-xs px-1 rounded">Primary</span>}
                    <div className="flex gap-1 mt-1">
                      {!img.isPrimary && (
                        <Button type="button" variant="ghost" size="sm" className="px-1 py-0 text-xs" onClick={() => setPrimaryImage(img.id)}>
                          Set Primary
                        </Button>
                      )}
                      <Button type="button" variant="ghost" size="sm" className="px-1 py-0 text-xs text-destructive" onClick={() => deleteImage(img.id)}>
                        Delete
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {variants.length > 0 && (
          <div className="border-t pt-4">
            <h3 className="font-medium mb-2">Variants & Pricing</h3>
            <div className="space-y-2">
              {variants.map(variant => {
                const isEditing = editingVariantId === variant.id;
                return (
                  <div key={variant.id} className="border rounded p-3 bg-muted/30">
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-medium">{variant.size} / {variant.color} (SKU: {variant.sku})</span>
                      <span className="text-sm text-muted-foreground">Stock: {variant.stockQuantity}</span>
                    </div>
                    {isEditing ? (
                      <div className="grid gap-2 sm:grid-cols-3">
                        <div>
                          <label className="block text-xs font-medium mb-1">SKU</label>
                          <input type="text" value={variantForm.sku} onChange={e => setVariantForm({...variantForm, sku: e.target.value})} className="w-full border p-1 rounded-sm text-sm" placeholder="SKU" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Size</label>
                          <input type="text" value={variantForm.size} onChange={e => setVariantForm({...variantForm, size: e.target.value})} className="w-full border p-1 rounded-sm text-sm" placeholder="Size" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Color</label>
                          <input type="text" value={variantForm.color} onChange={e => setVariantForm({...variantForm, color: e.target.value})} className="w-full border p-1 rounded-sm text-sm" placeholder="Color" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Price</label>
                          <input type="number" step="0.01" value={variantForm.price} onChange={e => setVariantForm({...variantForm, price: e.target.value})} className="w-full border p-1 rounded-sm text-sm" placeholder="Price" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">MRP</label>
                          <input type="number" step="0.01" value={variantForm.mrp} onChange={e => setVariantForm({...variantForm, mrp: e.target.value})} className="w-full border p-1 rounded-sm text-sm" placeholder="MRP" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Selling Price</label>
                          <input type="number" step="0.01" value={variantForm.sellingPrice} onChange={e => setVariantForm({...variantForm, sellingPrice: e.target.value})} className="w-full border p-1 rounded-sm text-sm" placeholder="Selling Price" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Discount Type</label>
                          <select value={variantForm.discountType} onChange={e => setVariantForm({...variantForm, discountType: e.target.value})} className="w-full border p-1 rounded-sm text-sm">
                            <option value="">None</option>
                            <option value="PERCENTAGE">Percentage</option>
                            <option value="FLAT">Flat</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Discount Value</label>
                          <input type="number" step="0.01" value={variantForm.discountValue} onChange={e => setVariantForm({...variantForm, discountValue: e.target.value})} className="w-full border p-1 rounded-sm text-sm" placeholder="Discount Value" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Discount Start</label>
                          <input type="datetime-local" value={variantForm.discountStartAt} onChange={e => setVariantForm({...variantForm, discountStartAt: e.target.value})} className="w-full border p-1 rounded-sm text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Discount End</label>
                          <input type="datetime-local" value={variantForm.discountEndAt} onChange={e => setVariantForm({...variantForm, discountEndAt: e.target.value})} className="w-full border p-1 rounded-sm text-sm" />
                        </div>
                        <div>
                          <label className="block text-xs font-medium mb-1">Stock Quantity</label>
                          <input type="number" value={variantForm.stockQuantity} onChange={e => setVariantForm({...variantForm, stockQuantity: e.target.value})} className="w-full border p-1 rounded-sm text-sm" />
                        </div>
                        <div className="sm:col-span-2 flex gap-2">
                          <Button type="button" size="sm" onClick={() => saveVariant(variant.id)}>Save</Button>
                          <Button type="button" size="sm" variant="outline" onClick={cancelEditVariant}>Cancel</Button>
                        </div>
                      </div>
                    ) : (
                      <div className="grid gap-2 sm:grid-cols-5 text-sm">
                        <div><span className="text-muted-foreground">Price:</span> {variant.price ? `₹${variant.price}` : "—"}</div>
                        <div><span className="text-muted-foreground">MRP:</span> {variant.mrp ? `₹${variant.mrp}` : "—"}</div>
                        <div><span className="text-muted-foreground">Selling:</span> {variant.sellingPrice ? `₹${variant.sellingPrice}` : "—"}</div>
                        <div><span className="text-muted-foreground">Discount:</span> {variant.discountType && variant.discountValue ? `${variant.discountType} ${variant.discountValue}` : "—"}</div>
                        <div className="flex gap-1">
                          <Button type="button" variant="ghost" size="sm" className="px-2 py-1 text-xs" onClick={() => startEditVariant(variant)}>Edit</Button>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
            <Button type="button" variant="outline" size="sm" className="mt-3" onClick={() => {
              const tempId = -Date.now();
              setVariants([...variants, { id: tempId, sku: `SKU-${Date.now()}`, size: "Standard", color: "Standard", stockQuantity: 10, price: Number(f.basePrice) } as any]);
              startEditVariant({ id: tempId, sku: `SKU-${Date.now()}`, size: "Standard", color: "Standard", stockQuantity: 10, price: Number(f.basePrice) } as any);
            }}>
              + Add Variant
            </Button>
          </div>
        )}

        {variants.length === 0 && (
          <div className="border-t pt-4">
            <h3 className="font-medium mb-2">Variants & Pricing</h3>
            <p className="text-sm text-muted-foreground mb-3">This product has no variants. It cannot be purchased until you add one.</p>
            <Button type="button" variant="outline" size="sm" onClick={() => {
              const tempId = -Date.now();
              setVariants([{ id: tempId, sku: `SKU-${Date.now()}`, size: "Standard", color: "Standard", stockQuantity: 10, price: Number(f.basePrice) } as any]);
              startEditVariant({ id: tempId, sku: `SKU-${Date.now()}`, size: "Standard", color: "Standard", stockQuantity: 10, price: Number(f.basePrice) } as any);
            }}>
              + Add Variant
            </Button>
          </div>
        )}

        <div className="flex gap-2 pt-4">
          <Button type="submit" disabled={loading}>{loading ? "Saving..." : "Save Changes"}</Button>
          <Button type="button" variant="outline" onClick={() => navigate({ to: "/admin/products" })}>Cancel</Button>
        </div>
      </form>
    </div>
  );
}