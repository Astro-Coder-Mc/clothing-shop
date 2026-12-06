export type ProductCategory =
  | 'T-SHIRTS'
  | 'HOODIES'
  | 'JACKETS'
  | 'CARGO PANTS'
  | 'JEANS'
  | 'FULL COLLECTION';

export type ClothingSize = 'XS' | 'S' | 'M' | 'L' | 'XL' | 'XXL';

export interface ProductColorOption {
  name: string;
  hex: string;
}

export interface ProductImageAngle {
  url: string;
  label: string;
  objectPosition?: string;
  scale?: number;
  transformOrigin?: string;
  fit?: 'cover' | 'contain';
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  priceUZS: number;
  description: string;
  fabricDetails: string;
  images: ProductImageAngle[];
  colors: ProductColorOption[];
  sizes: ClothingSize[];
  stockBySize: Record<string, number>;
  isNew: boolean;
  isBestSeller: boolean;
  popularityScore: number;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  name: string;
  slug: string;
  image: string;
  priceUZS: number;
  color: ProductColorOption;
  size: ClothingSize;
  quantity: number;
}

export type DeliveryMethodId = 'home' | 'courier' | 'pickup';

export interface DeliveryMethodConfig {
  id: DeliveryMethodId;
  label: string;
  description: string;
  feeUZS: number;
  eta: string;
}

export interface DeliveryRegionConfig {
  id: string;
  name: string;
  extraFeeUZS: number;
  eta: string;
}

export type PaymentMethodId =
  | 'uzcard'
  | 'humo'
  | 'visa'
  | 'mastercard'
  | 'click'
  | 'payme'
  | 'cash_on_delivery'
  | 'cash_on_pickup';

export type PaymentStatus =
  | 'pending'
  | 'awaiting_gateway'
  | 'paid'
  | 'failed'
  | 'cancelled';

export type OrderStatus =
  | 'pending_confirmation'
  | 'confirmed'
  | 'preparing'
  | 'shipped'
  | 'delivered'
  | 'cancelled';

export interface DiscountCode {
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrderUZS: number;
  active: boolean;
}

export interface SiteSettings {
  brandName: string;
  tagline: string;
  heroHeadline: string;
  heroSubtitle: string;
  heroCaption: string;
  heroBannerImage: string;
  promoHeadline: string;
  promoImage: string;
  storyHeadline: string;
  storyParagraph1: string;
  storyParagraph2: string;
  storyImage: string;
  storeAddress: string;
  storeCity: string;
  storeLat: number | null;
  storeLng: number | null;
  locationConfigured: boolean;
  openingHours: string;
  contactPhone: string;
  telegramHandle: string;
  instagramHandle: string;
  instagramUrl: string;
  supportEmail: string;
  deliveryMethods: DeliveryMethodConfig[];
  deliveryRegions: DeliveryRegionConfig[];
  updatedAt: string;
}

export interface OrderItem {
  productId: string;
  name: string;
  priceUZS: number;
  color: string;
  colorHex: string;
  size: ClothingSize;
  quantity: number;
  image: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string | null;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  regionId: string;
  regionName: string;
  address: string;
  deliveryInstructions: string;
  deliveryMethod: DeliveryMethodId;
  paymentMethod: PaymentMethodId;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  items: OrderItem[];
  subtotalUZS: number;
  discountCode: string | null;
  discountUZS: number;
  deliveryFeeUZS: number;
  totalUZS: number;
  gatewayNotice?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CustomerProfile {
  id: string;
  email: string;
  fullName: string;
  phone: string;
  savedAddresses: {
    id: string;
    label: string;
    regionId: string;
    address: string;
  }[];
  wishlist: string[];
  createdAt: string;
}

export interface PaymentGatewayStatus {
  paymeConfigured: boolean;
  clickConfigured: boolean;
  cardGatewayConfigured: boolean;
  smsConfigured: boolean;
  emailConfigured: boolean;
  requiredEnv: {
    payme: string[];
    click: string[];
    card: string[];
    notifications: string[];
  };
}

export interface AdminAnalytics {
  totalRevenueUZS: number;
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  bestSellingProducts: {
    productId: string;
    name: string;
    unitsSold: number;
    revenueUZS: number;
  }[];
  lowStockProducts: {
    productId: string;
    name: string;
    lowSizes: { size: string; stock: number }[];
  }[];
}
