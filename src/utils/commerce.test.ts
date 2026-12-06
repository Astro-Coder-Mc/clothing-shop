import test from 'node:test';
import assert from 'node:assert/strict';
import {
  addOrMergeCartItem,
  calculateDeliveryFee,
  calculateDiscountAmount,
  calculateOrderTotals,
  filterAndSortProducts,
  formatUZS,
  validateCheckoutInput,
} from './commerce';
import type { DeliveryMethodConfig, DeliveryRegionConfig, Product } from '../types';

const sampleMethods: DeliveryMethodConfig[] = [
  { id: 'home', label: 'Home Delivery', description: 'Standard door delivery', feeUZS: 35000, eta: '1-2 days' },
  { id: 'courier', label: 'Express Courier', description: 'Same-day courier', feeUZS: 60000, eta: '3-6 hours' },
  { id: 'pickup', label: 'Store Pickup', description: 'Collect in person', feeUZS: 0, eta: 'Ready in 2 hours' },
];

const sampleRegions: DeliveryRegionConfig[] = [
  { id: 'tashkent', name: 'Tashkent', extraFeeUZS: 0, eta: 'Same / Next Day' },
  { id: 'samarkand', name: 'Samarkand', extraFeeUZS: 25000, eta: '2-3 Days' },
];

const sampleProducts: Product[] = [
  {
    id: 'p1',
    slug: 'heritage-tee-burgundy',
    name: 'Heritage Oversized Tee — Burgundy',
    category: 'T-SHIRTS',
    priceUZS: 420000,
    description: 'Heavyweight cotton tee',
    fabricDetails: '100% Cotton 280gsm',
    images: [{ url: '/a.jpg', label: 'Front' }],
    colors: [{ name: 'Burgundy', hex: '#641F2C' }],
    sizes: ['S', 'M', 'L'],
    stockBySize: { S: 5, M: 3, L: 0 },
    isNew: true,
    isBestSeller: true,
    popularityScore: 95,
    createdAt: '2026-11-01T10:00:00Z',
  },
  {
    id: 'p2',
    slug: 'ikat-hoodie-green',
    name: 'Ikat Signature Hoodie — Forest Green',
    category: 'HOODIES',
    priceUZS: 790000,
    description: 'Oversized ikat hoodie',
    fabricDetails: '460gsm fleece',
    images: [{ url: '/b.jpg', label: 'Front' }],
    colors: [{ name: 'Forest Green', hex: '#172B24' }],
    sizes: ['M', 'L', 'XL'],
    stockBySize: { M: 4, L: 6, XL: 2 },
    isNew: true,
    isBestSeller: true,
    popularityScore: 88,
    createdAt: '2026-11-10T10:00:00Z',
  },
];

test('formatUZS formats integers with space thousands separators', () => {
  assert.equal(formatUZS(420000), '420 000 UZS');
  assert.equal(formatUZS(0), '0 UZS');
  assert.equal(formatUZS(1390000), '1 390 000 UZS');
});

test('addOrMergeCartItem requires size and color and merges identical variants', () => {
  const missingSize = addOrMergeCartItem([], {
    productId: 'p1',
    name: 'Heritage Tee',
    slug: 'heritage-tee',
    image: '/a.jpg',
    priceUZS: 420000,
    color: { name: 'Burgundy', hex: '#641F2C' },
    size: '' as never,
  });
  assert.equal(missingSize.ok, false);

  const first = addOrMergeCartItem([], {
    productId: 'p1',
    name: 'Heritage Tee',
    slug: 'heritage-tee',
    image: '/a.jpg',
    priceUZS: 420000,
    color: { name: 'Burgundy', hex: '#641F2C' },
    size: 'M',
    quantity: 1,
  });
  assert.equal(first.ok, true);
  if (!first.ok) return;

  const merged = addOrMergeCartItem(first.cart, {
    productId: 'p1',
    name: 'Heritage Tee',
    slug: 'heritage-tee',
    image: '/a.jpg',
    priceUZS: 420000,
    color: { name: 'Burgundy', hex: '#641F2C' },
    size: 'M',
    quantity: 2,
  });
  assert.equal(merged.ok, true);
  if (!merged.ok) return;
  assert.equal(merged.cart.length, 1);
  assert.equal(merged.cart[0].quantity, 3);
});

test('calculateDiscountAmount and calculateOrderTotals compute regional fees and promo codes accurately', () => {
  assert.equal(
    calculateDiscountAmount(500000, {
      code: 'NAQSH10',
      type: 'percent',
      value: 10,
      minOrderUZS: 300000,
      active: true,
    }),
    50000
  );
  assert.equal(calculateDeliveryFee('pickup', 'samarkand', sampleMethods, sampleRegions), 0);
  assert.equal(calculateDeliveryFee('home', 'samarkand', sampleMethods, sampleRegions), 60000);

  const totals = calculateOrderTotals({
    items: [
      {
        productId: 'p1',
        name: 'Heritage Tee',
        slug: 'heritage-tee',
        image: '/a.jpg',
        priceUZS: 420000,
        color: { name: 'Burgundy', hex: '#641F2C' },
        size: 'M',
        quantity: 2,
      },
    ],
    deliveryMethod: 'home',
    regionId: 'samarkand',
    methods: sampleMethods,
    regions: sampleRegions,
    discount: { code: 'NAQSH10', type: 'percent', value: 10, minOrderUZS: 300000, active: true },
  });
  assert.equal(totals.subtotalUZS, 840000);
  assert.equal(totals.discountUZS, 84000);
  assert.equal(totals.deliveryFeeUZS, 60000);
  assert.equal(totals.totalUZS, 816000);
});

test('filterAndSortProducts respects stock availability by size and price sorting', () => {
  const inStockL = filterAndSortProducts(sampleProducts, { size: 'L' });
  assert.equal(inStockL.length, 1);
  assert.equal(inStockL[0].id, 'p2');

  const sortedDesc = filterAndSortProducts(sampleProducts, { sortBy: 'price_desc' });
  assert.equal(sortedDesc[0].id, 'p2');
});

test('validateCheckoutInput rejects missing address for delivery and mismatched cash methods', () => {
  const bad = validateCheckoutInput({
    customerName: 'Aziz',
    customerPhone: '998901234567',
    regionId: 'tashkent',
    address: '',
    deliveryMethod: 'home',
    paymentMethod: 'cash_on_pickup',
    itemCount: 1,
  });
  assert.equal(bad.valid, false);
  assert.ok(bad.errors.address);
  assert.ok(bad.errors.paymentMethod);

  const good = validateCheckoutInput({
    customerName: 'Aziz Karimov',
    customerPhone: '+998 90 123 45 67',
    customerEmail: 'aziz@example.com',
    regionId: 'tashkent',
    address: 'Amir Temur Avenue 14',
    deliveryMethod: 'home',
    paymentMethod: 'cash_on_delivery',
    itemCount: 1,
  });
  assert.equal(good.valid, true);
});
