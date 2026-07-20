import { api } from "./client";
import type {
  AddressRequest, AddressResponse, CartRequest,
  CategoryResponse, CouponResponse, JwtResponse, LoginRequest,
  OrderResponse, Page, PaymentRequest, PaymentResponse,
  ProductResponse, ReviewRequest, ReviewResponse, SignupRequest, CouponRequest, UserResponse
} from "../api-types";
// ---------- Auth ----------
export const authApi = {
  signin: (data: LoginRequest) => api.post<JwtResponse>("/api/auth/signin", data).then(r => r.data),
  signup: (data: SignupRequest) => api.post<{message: string}>("/api/auth/signup", data).then(r => r.data),
};
// ---------- Users ----------
export const usersApi = {
  profile: () => api.get<UserResponse>("/api/user/profile").then(r => r.data),
  getAllAdmin: () => api.get<UserResponse[]>("/api/user/admin/all").then(r => r.data),
  updateRole: (userId: number, role: string) => api.put<UserResponse>(`/api/user/admin/${userId}/role`, null, { params: { role } }).then(r => r.data),
  getSellerProfile: (sellerId: number) => api.get<any>(`/api/user/admin/sellers/${sellerId}/profile`).then(r => r.data),
};
// ---------- Products ----------
export interface ProductQuery {
  page?: number; size?: number; sort?: string;
  keyword?: string; categoryId?: number;
}
export const productsApi = {
  list: (q: ProductQuery = {}) => {
    const params: Record<string, any> = { page: q.page ?? 0, size: q.size ?? 20 };
    if (q.sort) params.sort = q.sort;
    if (q.keyword) return api.get<Page<ProductResponse>>("/api/products/search", { params: { ...params, keyword: q.keyword } }).then(r => r.data);
    if (q.categoryId) return api.get<Page<ProductResponse>>(`/api/products/category/${q.categoryId}`, { params }).then(r => r.data);
    return api.get<Page<ProductResponse>>("/api/products", { params }).then(r => r.data);
  },
  listAdmin: (q: ProductQuery = {}) => {
    const params: Record<string, any> = { page: q.page ?? 0, size: q.size ?? 20 };
    if (q.sort) params.sort = q.sort;
    return api.get<Page<ProductResponse>>("/api/products/admin/all", { params }).then(r => r.data);
  },
  deals: () => api.get<ProductResponse[]>("/api/products/deals").then(r => r.data),
  byId: (id: number) => api.get<ProductResponse>(`/api/products/${id}`).then(r => r.data),
  getImages: (productId: number) => api.get<any[]>(`/api/products/${productId}/images`).then(r => r.data),
};
// ---------- Categories ----------
export const categoriesApi = {
  list: () => api.get<CategoryResponse[]>("/api/categories").then(r => r.data),
  listAdmin: () => api.get<CategoryResponse[]>("/api/categories/admin/all").then(r => r.data),
};
// ---------- Cart (returns raw Cart shape from backend; normalized to CartResponse) ----------
export const cartApi = {
  get: () => api.get<any>("/api/cart").then(r => r.data),
  add: (body: CartRequest) => api.post<any>("/api/cart/add", body).then(r => r.data),
  update: (variantId: number, quantity: number) =>
    api.put<any>(`/api/cart/items/${variantId}`, { productVariantId: variantId, quantity }).then(r => r.data),
  remove: (variantId: number) => api.delete<any>(`/api/cart/items/${variantId}`).then(r => r.data),
  clear: () => api.delete<void>("/api/cart/clear").then(r => r.data),
};
// ---------- Addresses ----------
export const addressesApi = {
  list: () => api.get<AddressResponse[]>("/api/addresses").then(r => r.data),
  add: (body: AddressRequest) => api.post<AddressResponse>("/api/addresses", body).then(r => r.data),
  update: (id: number, body: AddressRequest) => api.put<AddressResponse>(`/api/addresses/${id}`, body).then(r => r.data),
  remove: (id: number) => api.delete<void>(`/api/addresses/${id}`).then(r => r.data),
};
// ---------- Orders ----------
export const ordersApi = {
  place: (addressId: number, couponCode?: string) =>
    api.post<OrderResponse>(`/api/orders/place/${addressId}`, null, {
      params: couponCode ? { couponCode } : undefined,
    }).then(r => r.data),
  mine: () => api.get<OrderResponse[]>("/api/orders/my-orders").then(r => r.data),
  getAll: (query: { page?: number; size?: number } = {}) => api.get<Page<OrderResponse>>("/api/orders", { params: { page: query.page ?? 0, size: query.size ?? 20 } }).then(r => r.data),
  getAllAdmin: (query: { page?: number; size?: number } = {}) => api.get<Page<OrderResponse>>("/api/orders/admin/all", { params: { page: query.page ?? 0, size: query.size ?? 20 } }).then(r => r.data),
  byId: (id: number) => api.get<OrderResponse>(`/api/orders/${id}`).then(r => r.data),
  updateStatus: (id: number, status: string) => api.put<OrderResponse>(`/api/orders/${id}/status`, null, { params: { status } }).then(r => r.data),
};
// ---------- Payments ----------
export const paymentsApi = {
  pay: (body: PaymentRequest) => api.post<PaymentResponse>("/api/payments", body).then(r => r.data),
  byOrder: (orderId: number) => api.get<PaymentResponse>(`/api/payments/order/${orderId}`).then(r => r.data),
};
// ---------- Reviews ----------
export const reviewsApi = {
  forProduct: (productId: number) => api.get<ReviewResponse[]>(`/api/reviews/product/${productId}`).then(r => r.data),
  add: (body: ReviewRequest) => api.post<ReviewResponse>("/api/reviews", body).then(r => r.data),
};
// ---------- Coupons (admin only on backend, but endpoint kept for admins) ----------
export const couponsApi = {
  list: () => api.get<CouponResponse[]>("/api/coupons").then(r => r.data),
  listAdmin: () => api.get<CouponResponse[]>("/api/coupons/admin/all").then(r => r.data),
  add: (body: CouponRequest) => api.post<CouponResponse>("/api/coupons", body).then(r => r.data),
  update: (id: number, body: CouponRequest) => api.put<CouponResponse>(`/api/coupons/${id}`, body).then(r => r.data),
  remove: (id: number) => api.delete<void>(`/api/coupons/${id}`).then(r => r.data),
};
// ---------- Wishlist ----------
export const wishlistApi = {
  get: () => api.get<number[]>("/api/wishlist").then(r => r.data),
  add: (productId: number) => api.post<void>(`/api/wishlist/${productId}`).then(r => r.data),
  remove: (productId: number) => api.delete<void>(`/api/wishlist/${productId}`).then(r => r.data),
};
