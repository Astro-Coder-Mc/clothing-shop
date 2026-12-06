import type {
  AdminAnalytics,
  ClothingSize,
  CustomerProfile,
  DeliveryMethodId,
  DiscountCode,
  Order,
  OrderStatus,
  PaymentGatewayStatus,
  PaymentMethodId,
  PaymentStatus,
  Product,
  SiteSettings,
} from '../types';

async function apiRequest<T>(
  url: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...((options.headers as Record<string, string>) || {}),
  };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  const res = await fetch(url, { ...options, headers });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || `Request failed (${res.status})`);
  }
  return data as T;
}

export const storeApi = {
  bootstrap: () =>
    apiRequest<{
      products: Product[];
      settings: SiteSettings;
      paymentStatus: PaymentGatewayStatus;
    }>('/api/bootstrap'),

  validateDiscount: (code: string, subtotalUZS: number) =>
    apiRequest<{ discount: DiscountCode }>('/api/discounts/validate', {
      method: 'POST',
      body: JSON.stringify({ code, subtotalUZS }),
    }),

  subscribeNewsletter: (email: string) =>
    apiRequest<{ ok: boolean; message: string }>('/api/newsletter', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  createOrder: (
    payload: {
      customerName: string;
      customerPhone: string;
      customerEmail: string;
      regionId: string;
      address: string;
      deliveryInstructions: string;
      deliveryMethod: DeliveryMethodId;
      paymentMethod: PaymentMethodId;
      discountCode?: string;
      items: { productId: string; size: ClothingSize; colorName: string; quantity: number }[];
    },
    customerToken?: string | null
  ) =>
    apiRequest<{
      order: Order;
      paymentInit: {
        gatewayConnected: boolean;
        redirectUrl: string | null;
        message: string;
        requiredCredentials?: string[];
      };
    }>(
      '/api/orders',
      {
        method: 'POST',
        body: JSON.stringify(payload),
      },
      customerToken
    ),

  trackOrder: (orderNumber: string) =>
    apiRequest<{
      order: Pick<
        Order,
        | 'orderNumber'
        | 'orderStatus'
        | 'paymentStatus'
        | 'paymentMethod'
        | 'deliveryMethod'
        | 'regionName'
        | 'totalUZS'
        | 'items'
        | 'createdAt'
        | 'updatedAt'
      >;
    }>(`/api/orders/track/${encodeURIComponent(orderNumber)}`),

  // Customer auth
  register: (payload: { email: string; password: string; fullName: string; phone: string }) =>
    apiRequest<{ token: string; customer: CustomerProfile }>('/api/auth/register', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  login: (payload: { email: string; password: string }) =>
    apiRequest<{ token: string; customer: CustomerProfile }>('/api/auth/login', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  recoverPassword: (email: string) =>
    apiRequest<{
      ok: boolean;
      emailSent?: boolean;
      devNotice?: string;
      previewCode?: string;
      message: string;
    }>('/api/auth/recover', {
      method: 'POST',
      body: JSON.stringify({ email }),
    }),

  resetPassword: (payload: { email: string; code: string; newPassword: string }) =>
    apiRequest<{ ok: boolean; message: string }>('/api/auth/reset-password', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  getProfile: (token: string) =>
    apiRequest<{ customer: CustomerProfile; orders: Order[] }>('/api/account/me', {}, token),

  updateProfile: (
    token: string,
    payload: Partial<Pick<CustomerProfile, 'fullName' | 'phone' | 'savedAddresses' | 'wishlist'>>
  ) =>
    apiRequest<{ customer: CustomerProfile }>(
      '/api/account/profile',
      {
        method: 'PUT',
        body: JSON.stringify(payload),
      },
      token
    ),

  // Admin auth & management
  getAdminAuthStatus: () =>
    apiRequest<{ claimed: boolean; envConfigured: boolean }>('/api/admin/auth-status'),

  claimAdmin: (passcode: string) =>
    apiRequest<{ token: string }>('/api/admin/claim', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),

  loginAdmin: (passcode: string) =>
    apiRequest<{ token: string }>('/api/admin/login', {
      method: 'POST',
      body: JSON.stringify({ passcode }),
    }),

  getAdminOverview: (token: string) =>
    apiRequest<{
      analytics: AdminAnalytics;
      orders: Order[];
      products: Product[];
      settings: SiteSettings;
      discountCodes: DiscountCode[];
      newsletterCount: number;
      paymentStatus: PaymentGatewayStatus;
    }>('/api/admin/overview', {}, token),

  createProduct: (token: string, product: Partial<Product>) =>
    apiRequest<{ product: Product }>(
      '/api/admin/products',
      { method: 'POST', body: JSON.stringify(product) },
      token
    ),

  updateProduct: (token: string, id: string, updates: Partial<Product>) =>
    apiRequest<{ product: Product }>(
      `/api/admin/products/${encodeURIComponent(id)}`,
      { method: 'PUT', body: JSON.stringify(updates) },
      token
    ),

  deleteProduct: (token: string, id: string) =>
    apiRequest<{ ok: boolean }>(
      `/api/admin/products/${encodeURIComponent(id)}`,
      { method: 'DELETE' },
      token
    ),

  uploadImage: (token: string, dataUrl: string) =>
    apiRequest<{ url: string }>(
      '/api/admin/upload',
      { method: 'POST', body: JSON.stringify({ dataUrl }) },
      token
    ),

  updateOrderStatus: (
    token: string,
    id: string,
    updates: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus }
  ) =>
    apiRequest<{ order: Order; analytics: AdminAnalytics }>(
      `/api/admin/orders/${encodeURIComponent(id)}`,
      { method: 'PATCH', body: JSON.stringify(updates) },
      token
    ),

  updateSettings: (token: string, settings: Partial<SiteSettings>) =>
    apiRequest<{ settings: SiteSettings }>(
      '/api/admin/settings',
      { method: 'PUT', body: JSON.stringify(settings) },
      token
    ),

  saveDiscount: (token: string, discount: DiscountCode) =>
    apiRequest<{ discountCodes: DiscountCode[] }>(
      '/api/admin/discounts',
      { method: 'POST', body: JSON.stringify(discount) },
      token
    ),

  deleteDiscount: (token: string, code: string) =>
    apiRequest<{ discountCodes: DiscountCode[] }>(
      `/api/admin/discounts/${encodeURIComponent(code)}`,
      { method: 'DELETE' },
      token
    ),
};
