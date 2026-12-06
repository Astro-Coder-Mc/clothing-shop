import type {
  CartItem,
  ClothingSize,
  DeliveryMethodConfig,
  DeliveryMethodId,
  DeliveryRegionConfig,
  DiscountCode,
  PaymentMethodId,
  Product,
  ProductCategory,
} from '../types';

export const ALL_SIZES: ClothingSize[] = ['XS', 'S', 'M', 'L', 'XL', 'XXL'];

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'T-SHIRTS',
  'HOODIES',
  'JACKETS',
  'CARGO PANTS',
  'JEANS',
  'FULL COLLECTION',
];

export function formatUZS(amount: number): string {
  const safe = Number.isFinite(amount) ? Math.max(0, Math.round(amount)) : 0;
  return `${safe.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')} UZS`;
}

export function getTotalProductStock(product: Product): number {
  return Object.values(product.stockBySize || {}).reduce(
    (sum, qty) => sum + (Number.isFinite(qty) ? Math.max(0, qty) : 0),
    0
  );
}

export function calculateSubtotal(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + item.priceUZS * Math.max(0, item.quantity), 0);
}

export function calculateCartCount(items: CartItem[]): number {
  return items.reduce((sum, item) => sum + Math.max(0, item.quantity), 0);
}

export function calculateDiscountAmount(
  subtotalUZS: number,
  discount: DiscountCode | null | undefined
): number {
  if (!discount || !discount.active || subtotalUZS <= 0) return 0;
  if (subtotalUZS < discount.minOrderUZS) return 0;
  if (discount.type === 'percent') {
    return Math.min(subtotalUZS, Math.round((subtotalUZS * discount.value) / 100));
  }
  return Math.min(subtotalUZS, Math.max(0, Math.round(discount.value)));
}

export function calculateDeliveryFee(
  methodId: DeliveryMethodId,
  regionId: string,
  methods: DeliveryMethodConfig[],
  regions: DeliveryRegionConfig[]
): number {
  const method = methods.find((m) => m.id === methodId);
  if (!method) return 0;
  if (methodId === 'pickup') return 0;
  const region = regions.find((r) => r.id === regionId);
  return Math.max(0, method.feeUZS + (region ? region.extraFeeUZS : 0));
}

export function calculateOrderTotals(params: {
  items: CartItem[];
  deliveryMethod: DeliveryMethodId;
  regionId: string;
  methods: DeliveryMethodConfig[];
  regions: DeliveryRegionConfig[];
  discount?: DiscountCode | null;
}) {
  const subtotalUZS = calculateSubtotal(params.items);
  const discountUZS = calculateDiscountAmount(subtotalUZS, params.discount);
  const deliveryFeeUZS =
    params.items.length === 0
      ? 0
      : calculateDeliveryFee(params.deliveryMethod, params.regionId, params.methods, params.regions);
  const totalUZS = Math.max(0, subtotalUZS - discountUZS + deliveryFeeUZS);
  return {
    subtotalUZS,
    discountUZS,
    deliveryFeeUZS,
    totalUZS,
  };
}

export function addOrMergeCartItem(
  cart: CartItem[],
  candidate: Omit<CartItem, 'quantity'> & { quantity?: number }
): { ok: true; cart: CartItem[] } | { ok: false; error: string } {
  if (!candidate.size) {
    return { ok: false, error: 'Please select a size before adding to bag.' };
  }
  if (!candidate.color || !candidate.color.name) {
    return { ok: false, error: 'Please select a color before adding to bag.' };
  }
  const qty = Math.max(1, Math.round(candidate.quantity ?? 1));
  const idx = cart.findIndex(
    (item) =>
      item.productId === candidate.productId &&
      item.size === candidate.size &&
      item.color.name === candidate.color.name
  );
  if (idx >= 0) {
    const next = [...cart];
    next[idx] = { ...next[idx], quantity: next[idx].quantity + qty };
    return { ok: true, cart: next };
  }
  return {
    ok: true,
    cart: [
      ...cart,
      {
        productId: candidate.productId,
        name: candidate.name,
        slug: candidate.slug,
        image: candidate.image,
        priceUZS: candidate.priceUZS,
        color: candidate.color,
        size: candidate.size,
        quantity: qty,
      },
    ],
  };
}

export interface ProductFilterOptions {
  search?: string;
  category?: ProductCategory | 'ALL';
  size?: ClothingSize | 'ALL';
  color?: string | 'ALL';
  maxPriceUZS?: number | null;
  sortBy?: 'newest' | 'price_asc' | 'price_desc' | 'popular';
}

export function filterAndSortProducts(
  products: Product[],
  filters: ProductFilterOptions
): Product[] {
  const searchTerm = (filters.search || '').trim().toLowerCase();
  const filtered = products.filter((product) => {
    if (filters.category && filters.category !== 'ALL' && filters.category !== 'FULL COLLECTION') {
      if (product.category !== filters.category) return false;
    }
    if (filters.size && filters.size !== 'ALL') {
      const hasSize =
        product.sizes.includes(filters.size) && (product.stockBySize[filters.size] ?? 0) > 0;
      if (!hasSize) return false;
    }
    if (filters.color && filters.color !== 'ALL') {
      const hasColor = product.colors.some(
        (c) => c.name.toLowerCase() === filters.color!.toLowerCase()
      );
      if (!hasColor) return false;
    }
    if (filters.maxPriceUZS && filters.maxPriceUZS > 0) {
      if (product.priceUZS > filters.maxPriceUZS) return false;
    }
    if (searchTerm) {
      const haystack = `${product.name} ${product.category} ${product.description} ${product.colors
        .map((c) => c.name)
        .join(' ')}`.toLowerCase();
      if (!haystack.includes(searchTerm)) return false;
    }
    return true;
  });

  const sorted = [...filtered];
  switch (filters.sortBy) {
    case 'price_asc':
      sorted.sort((a, b) => a.priceUZS - b.priceUZS);
      break;
    case 'price_desc':
      sorted.sort((a, b) => b.priceUZS - a.priceUZS);
      break;
    case 'popular':
      sorted.sort((a, b) => b.popularityScore - a.popularityScore);
      break;
    case 'newest':
    default:
      sorted.sort(
        (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
      break;
  }
  return sorted;
}

export interface CheckoutValidationInput {
  customerName: string;
  customerPhone: string;
  customerEmail?: string;
  regionId: string;
  address: string;
  deliveryMethod: DeliveryMethodId;
  paymentMethod: PaymentMethodId;
  itemCount: number;
}

export function validateCheckoutInput(input: CheckoutValidationInput): {
  valid: boolean;
  errors: Record<string, string>;
} {
  const errors: Record<string, string> = {};
  if (input.itemCount <= 0) {
    errors.items = 'Your shopping bag is empty.';
  }
  if (!input.customerName || input.customerName.trim().length < 2) {
    errors.customerName = 'Please enter your full name.';
  }
  const phoneDigits = (input.customerPhone || '').replace(/\D/g, '');
  if (phoneDigits.length < 9) {
    errors.customerPhone = 'Please enter a valid Uzbekistan phone number (e.g. +998 90 123 45 67).';
  }
  if (input.customerEmail && input.customerEmail.trim().length > 0) {
    const emailOk = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.customerEmail.trim());
    if (!emailOk) {
      errors.customerEmail = 'Please enter a valid email address.';
    }
  }
  if (!input.regionId) {
    errors.regionId = 'Please select your city or region.';
  }
  if (input.deliveryMethod !== 'pickup' && (!input.address || input.address.trim().length < 5)) {
    errors.address = 'Please enter your delivery street address.';
  }
  if (input.deliveryMethod === 'pickup' && input.paymentMethod === 'cash_on_delivery') {
    errors.paymentMethod = 'Please choose Cash on Store Pickup or an online payment method.';
  }
  if (input.deliveryMethod !== 'pickup' && input.paymentMethod === 'cash_on_pickup') {
    errors.paymentMethod = 'Cash on Pickup is only available when selecting Store Pickup.';
  }
  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}

export function isOnlinePaymentMethod(method: PaymentMethodId): boolean {
  return (
    method === 'payme' ||
    method === 'click' ||
    method === 'uzcard' ||
    method === 'humo' ||
    method === 'visa' ||
    method === 'mastercard'
  );
}
