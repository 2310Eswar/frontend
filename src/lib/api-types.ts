// DTOs mapped from the Spring Boot backend at /api/*
export interface JwtResponse {
  token: string;
  id: number;
  email: string;
  name: string;
  roles: string[];
}
export interface LoginRequest { email: string; password: string; }
export interface SignupRequest {
  name: string; email: string; password: string;
  dateOfBirth?: string; mobileNumber?: string; gender?: string; role?: string;
}
export interface UserResponse {
  id: number; name: string; email: string; role: string;
  dateOfBirth?: string; mobileNumber?: string; gender?: string;
}
export interface CategoryResponse { id: number; name: string; description?: string; }
export interface ProductImageResponse { id: number; url: string; sortOrder: number; primary: boolean; }
export interface ProductVariantResponse {
  id: number; sku: string; size: string; color: string;
  price: number; mrp?: number; sellingPrice?: number;
  discountType?: string; discountValue?: number;
  discountStartAt?: string; discountEndAt?: string;
  savingsAmount?: number; discountPercentage?: number;
  stockQuantity: number;
}
export interface ProductResponse {
  id: number; name: string; description?: string;
  basePrice: number; active: boolean; imageUrl?: string;
  category?: CategoryResponse;
  images?: ProductImageResponse[];
  variants?: ProductVariantResponse[];
}
export interface Page<T> {
  content: T[]; totalElements: number; totalPages: number;
  number: number; size: number; first: boolean; last: boolean;
}
export interface CartRequest { productVariantId: number; quantity: number; }
export interface CartItemResponse { id: number; product: ProductResponse; quantity: number; subtotal: number; }
export interface CartResponse { id: number; userId: number; totalPrice: number; items: CartItemResponse[]; }
// Backend GET /api/cart returns raw Cart model (similar shape). We treat as CartResponse-ish.
export interface AddressRequest {
  houseNo: string; street: string; city: string; state: string; country: string; pincode: string;
}
export interface AddressResponse extends AddressRequest { id: number; }
export interface OrderItemResponse {
  id: number; productId: number; productName: string; quantity: number; price: number;
  imageUrl?: string;
}
export interface OrderResponse {
  id: number; userId: number; shippingAddress?: AddressResponse;
  totalAmount: number; paymentStatus: string; orderStatus: string;
  createdAt: string; couponCode?: string; discountAmount?: number;
  orderItems: OrderItemResponse[];
}
export interface PaymentRequest { orderId: number; paymentMethod: string; }
export interface PaymentResponse {
  id: number; orderId: number; paymentMethod: string; status: string; paymentDate: string;
}
export interface ReviewRequest { productId: number; rating: number; comment: string; }
export interface ReviewResponse {
  id: number; userId: number; productId: number;
  rating: number; comment: string; reviewDate: string;
}
export interface CouponRequest {
  code: string; discountPercentage: number; maxDiscountAmount: number;
  validFrom: string; validUntil: string;
}
export interface CouponResponse {
  id: number; code: string; discountPercentage: number;
  maxDiscountAmount: number; validFrom: string; validUntil: string; active: boolean;
}
export interface SellerProfileResponse {
  seller: UserResponse;
  products: ProductResponse[];
  orders: OrderResponse[];
  customers: UserResponse[];
}
