// Normalizes the raw Cart response from backend (which may be a Cart entity or CartResponse DTO).
export interface NormalCartItem {
  id: number;
  variantId: number;
  productId: number;
  productName: string;
  imageUrl?: string;
  size?: string;
  color?: string;
  price: number;
  quantity: number;
  subtotal: number;
}
export interface NormalCart {
  id?: number;
  items: NormalCartItem[];
  totalPrice: number;
}
export function normalizeCart(raw: any): NormalCart {
  if (!raw) return { items: [], totalPrice: 0 };
  const items: NormalCartItem[] = [];
  const src = raw.items || raw.cartItems || [];
  for (const it of src) {
    // Handle either the CartItemResponse shape or the raw CartItem entity.
    const variant = it.productVariant || it.variant || {};
    const product = it.product || variant.product || {};
    const price = Number(it.price ?? variant.price ?? product.basePrice ?? 0);
    const qty = Number(it.quantity ?? 1);
    items.push({
      id: it.id,
      variantId: variant.id ?? it.productVariantId ?? it.variantId ?? product.id ?? 0,
      productId: product.id ?? 0,
      productName: product.name ?? "Product",
      imageUrl: product.imageUrl || (product.images?.[0]?.url ?? undefined),
      size: variant.size,
      color: variant.color,
      price,
      quantity: qty,
      subtotal: Number(it.subtotal ?? price * qty),
    });
  }
  const totalPrice = Number(
    raw.totalPrice ?? items.reduce((s, i) => s + i.subtotal, 0),
  );
  return { id: raw.id, items, totalPrice };
}
