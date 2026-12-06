import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import express from 'express';
import dotenv from 'dotenv';
import { createServer as createViteServer } from 'vite';
import { readDb, writeDb } from './server/db.ts';
import {
  extractBearerToken,
  hashPassword,
  isAdminClaimed,
  isAdminEnvConfigured,
  requireAdmin,
  requireCustomer,
  signToken,
  verifyAdminPasscode,
  verifyPassword,
  verifyToken,
  type AuthenticatedRequest,
} from './server/auth.ts';
import {
  getPaymentGatewayStatus,
  initializePaymentForOrder,
  verifyClickSignature,
  verifyPaymeBasicAuth,
} from './server/payments.ts';
import {
  calculateOrderTotals,
  validateCheckoutInput,
} from './src/utils/commerce.ts';
import type {
  AdminAnalytics,
  ClothingSize,
  Order,
  OrderItem,
  OrderStatus,
  PaymentMethodId,
  PaymentStatus,
  Product,
} from './src/types.ts';

dotenv.config();

const PORT = Number(process.env.PORT || 3000);
const UPLOAD_DIR = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true });
}

function sanitizePublicCustomer(customer: ReturnType<typeof readDb>['customers'][number]) {
  return {
    id: customer.id,
    email: customer.email,
    fullName: customer.fullName,
    phone: customer.phone,
    savedAddresses: customer.savedAddresses,
    wishlist: customer.wishlist,
    createdAt: customer.createdAt,
  };
}

function computeAnalytics(): AdminAnalytics {
  const db = readDb();
  const validOrders = db.orders.filter((o) => o.orderStatus !== 'cancelled');
  const totalRevenueUZS = validOrders.reduce((sum, o) => sum + o.totalUZS, 0);
  const totalOrders = db.orders.length;
  const pendingOrders = db.orders.filter(
    (o) =>
      o.orderStatus === 'pending_confirmation' ||
      o.orderStatus === 'confirmed' ||
      o.orderStatus === 'preparing' ||
      o.orderStatus === 'shipped'
  ).length;
  const completedOrders = db.orders.filter((o) => o.orderStatus === 'delivered').length;

  const salesMap: Record<string, { productId: string; name: string; unitsSold: number; revenueUZS: number }> = {};
  for (const order of validOrders) {
    for (const item of order.items) {
      if (!salesMap[item.productId]) {
        salesMap[item.productId] = {
          productId: item.productId,
          name: item.name,
          unitsSold: 0,
          revenueUZS: 0,
        };
      }
      salesMap[item.productId].unitsSold += item.quantity;
      salesMap[item.productId].revenueUZS += item.priceUZS * item.quantity;
    }
  }
  const bestSellingProducts = Object.values(salesMap)
    .sort((a, b) => b.unitsSold - a.unitsSold)
    .slice(0, 5);

  const lowStockProducts = db.products
    .map((p) => {
      const lowSizes = Object.entries(p.stockBySize)
        .filter(([, qty]) => qty <= 3)
        .map(([size, stock]) => ({ size, stock }));
      return { productId: p.id, name: p.name, lowSizes };
    })
    .filter((entry) => entry.lowSizes.length > 0);

  return {
    totalRevenueUZS,
    totalOrders,
    pendingOrders,
    completedOrders,
    bestSellingProducts,
    lowStockProducts,
  };
}

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '5mb' }));
  app.use('/uploads', express.static(UPLOAD_DIR));

  // Public Storefront Endpoints
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  app.get('/api/bootstrap', (_req, res) => {
    const db = readDb();
    res.json({
      products: db.products,
      settings: db.settings,
      paymentStatus: getPaymentGatewayStatus(),
    });
  });

  app.get('/api/products', (_req, res) => {
    const db = readDb();
    res.json({ products: db.products });
  });

  app.get('/api/products/:slugOrId', (req, res) => {
    const db = readDb();
    const found = db.products.find(
      (p) => p.id === req.params.slugOrId || p.slug === req.params.slugOrId
    );
    if (!found) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    res.json({ product: found });
  });

  app.post('/api/discounts/validate', (req, res) => {
    const { code, subtotalUZS } = req.body as { code?: string; subtotalUZS?: number };
    const db = readDb();
    const normalized = (code || '').trim().toUpperCase();
    const match = db.discountCodes.find((d) => d.code.toUpperCase() === normalized && d.active);
    if (!match) {
      res.status(404).json({ error: 'Invalid or inactive promo code.' });
      return;
    }
    if ((subtotalUZS ?? 0) < match.minOrderUZS) {
      res.status(400).json({
        error: `This code requires a minimum order of ${match.minOrderUZS.toLocaleString('en-US')} UZS.`,
      });
      return;
    }
    res.json({ discount: match });
  });

  app.post('/api/newsletter', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Please enter a valid email address.' });
      return;
    }
    const db = readDb();
    if (!db.newsletter.some((n) => n.email === email)) {
      db.newsletter.push({ email, subscribedAt: new Date().toISOString() });
      writeDb(db);
    }
    res.json({ ok: true, message: 'Thank you for subscribing to NAQSH dispatches.' });
  });

  // Checkout & Orders
  app.post('/api/orders', (req, res) => {
    const body = req.body as {
      customerName?: string;
      customerPhone?: string;
      customerEmail?: string;
      regionId?: string;
      address?: string;
      deliveryInstructions?: string;
      deliveryMethod?: 'home' | 'courier' | 'pickup';
      paymentMethod?: PaymentMethodId;
      discountCode?: string;
      items?: { productId: string; size: ClothingSize; colorName: string; quantity: number }[];
    };

    const rawItems = Array.isArray(body.items) ? body.items : [];
    const validation = validateCheckoutInput({
      customerName: body.customerName || '',
      customerPhone: body.customerPhone || '',
      customerEmail: body.customerEmail || '',
      regionId: body.regionId || '',
      address: body.address || '',
      deliveryMethod: body.deliveryMethod || 'home',
      paymentMethod: body.paymentMethod || 'cash_on_delivery',
      itemCount: rawItems.length,
    });

    if (!validation.valid) {
      res.status(400).json({ error: Object.values(validation.errors)[0], errors: validation.errors });
      return;
    }

    const db = readDb();
    const orderItems: OrderItem[] = [];
    for (const reqItem of rawItems) {
      const product = db.products.find((p) => p.id === reqItem.productId);
      if (!product) {
        res.status(400).json({ error: 'One or more products are no longer available.' });
        return;
      }
      const qty = Math.max(1, Math.min(20, Math.round(reqItem.quantity || 1)));
      const available = product.stockBySize[reqItem.size] ?? 0;
      if (available < qty) {
        res.status(400).json({
          error: `Insufficient stock for ${product.name} (${reqItem.size}). Only ${available} remaining.`,
        });
        return;
      }
      const colorObj =
        product.colors.find((c) => c.name === reqItem.colorName) || product.colors[0];
      orderItems.push({
        productId: product.id,
        name: product.name,
        priceUZS: product.priceUZS,
        color: colorObj.name,
        colorHex: colorObj.hex,
        size: reqItem.size,
        quantity: qty,
        image: product.images[0]?.url || '',
      });
    }

    const region = db.settings.deliveryRegions.find((r) => r.id === body.regionId);
    if (!region) {
      res.status(400).json({ error: 'Selected delivery region is not supported.' });
      return;
    }

    const normalizedDiscount = (body.discountCode || '').trim().toUpperCase();
    const discount = normalizedDiscount
      ? db.discountCodes.find((d) => d.code.toUpperCase() === normalizedDiscount && d.active) || null
      : null;

    const totals = calculateOrderTotals({
      items: orderItems.map((oi) => ({
        productId: oi.productId,
        name: oi.name,
        slug: oi.productId,
        image: oi.image,
        priceUZS: oi.priceUZS,
        color: { name: oi.color, hex: oi.colorHex },
        size: oi.size,
        quantity: oi.quantity,
      })),
      deliveryMethod: body.deliveryMethod!,
      regionId: region.id,
      methods: db.settings.deliveryMethods,
      regions: db.settings.deliveryRegions,
      discount,
    });

    // Deduct stock atomically
    for (const oi of orderItems) {
      const prod = db.products.find((p) => p.id === oi.productId);
      if (prod) {
        prod.stockBySize[oi.size] = Math.max(0, (prod.stockBySize[oi.size] ?? 0) - oi.quantity);
        prod.popularityScore += oi.quantity;
      }
    }

    const token = extractBearerToken(req);
    const auth = token ? verifyToken(token) : null;
    const customerId = auth?.role === 'customer' ? auth.sub : null;

    const paymentMethod = body.paymentMethod!;
    const isCash = paymentMethod === 'cash_on_delivery' || paymentMethod === 'cash_on_pickup';
    const orderNumber = `NQ-${String(1001 + db.orders.length)}`;
    const now = new Date().toISOString();

    const newOrder: Order = {
      id: crypto.randomUUID(),
      orderNumber,
      customerId,
      customerName: body.customerName!.trim(),
      customerPhone: body.customerPhone!.trim(),
      customerEmail: (body.customerEmail || '').trim(),
      regionId: region.id,
      regionName: region.name,
      address:
        body.deliveryMethod === 'pickup'
          ? db.settings.storeAddress || 'Showroom Pickup (Confirmed with Support)'
          : body.address!.trim(),
      deliveryInstructions: (body.deliveryInstructions || '').trim(),
      deliveryMethod: body.deliveryMethod!,
      paymentMethod,
      paymentStatus: isCash ? 'pending' : 'awaiting_gateway',
      orderStatus: 'pending_confirmation',
      items: orderItems,
      subtotalUZS: totals.subtotalUZS,
      discountCode: discount && totals.discountUZS > 0 ? discount.code : null,
      discountUZS: totals.discountUZS,
      deliveryFeeUZS: totals.deliveryFeeUZS,
      totalUZS: totals.totalUZS,
      createdAt: now,
      updatedAt: now,
    };

    const appUrl = process.env.APP_URL || `${req.protocol}://${req.get('host')}`;
    const paymentInit = initializePaymentForOrder(newOrder, paymentMethod, appUrl);
    newOrder.gatewayNotice = paymentInit.message;

    db.orders.unshift(newOrder);
    writeDb(db);

    res.status(201).json({
      order: newOrder,
      paymentInit,
    });
  });

  app.get('/api/orders/track/:orderNumber', (req, res) => {
    const db = readDb();
    const orderNumber = String(req.params.orderNumber || '').trim().toUpperCase();
    const order = db.orders.find((o) => o.orderNumber.toUpperCase() === orderNumber);
    if (!order) {
      res.status(404).json({ error: 'Order number not found.' });
      return;
    }
    res.json({
      order: {
        orderNumber: order.orderNumber,
        orderStatus: order.orderStatus,
        paymentStatus: order.paymentStatus,
        paymentMethod: order.paymentMethod,
        deliveryMethod: order.deliveryMethod,
        regionName: order.regionName,
        totalUZS: order.totalUZS,
        items: order.items,
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
      },
    });
  });

  // Payment Gateway Callbacks (Payme & Click Official Webhooks)
  app.post('/api/payments/payme/callback', (req, res) => {
    if (!verifyPaymeBasicAuth(req.headers.authorization)) {
      res.status(200).json({
        error: { code: -32504, message: 'Insufficient privilege to execute this method.' },
        id: req.body?.id ?? null,
      });
      return;
    }
    const { method, params, id } = req.body as {
      method?: string;
      params?: { account?: { order_id?: string }; amount?: number; id?: string };
      id?: number | string;
    };
    const db = readDb();
    const orderId = params?.account?.order_id;
    const order = db.orders.find((o) => o.orderNumber === orderId);
    if (!order) {
      res.json({ error: { code: -31050, message: 'Order not found' }, id });
      return;
    }
    if (method === 'CheckPerformTransaction') {
      if (Math.round(order.totalUZS * 100) !== Number(params?.amount)) {
        res.json({ error: { code: -31001, message: 'Incorrect amount' }, id });
        return;
      }
      res.json({ result: { allow: true }, id });
      return;
    }
    if (method === 'PerformTransaction') {
      order.paymentStatus = 'paid';
      if (order.orderStatus === 'pending_confirmation') {
        order.orderStatus = 'confirmed';
      }
      order.updatedAt = new Date().toISOString();
      writeDb(db);
      res.json({ result: { transaction: params?.id || order.id, perform_time: Date.now(), state: 2 }, id });
      return;
    }
    if (method === 'CancelTransaction') {
      order.paymentStatus = 'cancelled';
      order.updatedAt = new Date().toISOString();
      writeDb(db);
      res.json({ result: { transaction: params?.id || order.id, cancel_time: Date.now(), state: -1 }, id });
      return;
    }
    res.json({ result: { allow: true }, id });
  });

  app.post('/api/payments/click/prepare', (req, res) => {
    if (!verifyClickSignature(req.body)) {
      res.json({ error: -1, error_note: 'SIGN CHECK FAILED!' });
      return;
    }
    const db = readDb();
    const order = db.orders.find((o) => o.orderNumber === req.body.merchant_trans_id);
    if (!order) {
      res.json({ error: -5, error_note: 'Order does not exist' });
      return;
    }
    res.json({
      click_trans_id: req.body.click_trans_id,
      merchant_trans_id: order.orderNumber,
      merchant_prepare_id: order.id,
      error: 0,
      error_note: 'Success',
    });
  });

  app.post('/api/payments/click/complete', (req, res) => {
    if (!verifyClickSignature(req.body)) {
      res.json({ error: -1, error_note: 'SIGN CHECK FAILED!' });
      return;
    }
    const db = readDb();
    const order = db.orders.find((o) => o.orderNumber === req.body.merchant_trans_id);
    if (!order) {
      res.json({ error: -5, error_note: 'Order does not exist' });
      return;
    }
    if (Number(req.body.error) < 0) {
      order.paymentStatus = 'failed';
    } else {
      order.paymentStatus = 'paid';
      if (order.orderStatus === 'pending_confirmation') {
        order.orderStatus = 'confirmed';
      }
    }
    order.updatedAt = new Date().toISOString();
    writeDb(db);
    res.json({
      click_trans_id: req.body.click_trans_id,
      merchant_trans_id: order.orderNumber,
      merchant_confirm_id: order.id,
      error: 0,
      error_note: 'Success',
    });
  });

  // Customer Account Routes
  app.post('/api/auth/register', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const fullName = String(req.body?.fullName || '').trim();
    const phone = String(req.body?.phone || '').trim();

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      res.status(400).json({ error: 'Valid email is required.' });
      return;
    }
    if (password.length < 6) {
      res.status(400).json({ error: 'Password must be at least 6 characters.' });
      return;
    }
    if (fullName.length < 2) {
      res.status(400).json({ error: 'Full name is required.' });
      return;
    }

    const db = readDb();
    if (db.customers.some((c) => c.email === email)) {
      res.status(409).json({ error: 'An account with this email already exists.' });
      return;
    }

    const newCustomer = {
      id: crypto.randomUUID(),
      email,
      fullName,
      phone,
      savedAddresses: [],
      wishlist: [],
      passwordHash: hashPassword(password),
      createdAt: new Date().toISOString(),
    };
    db.customers.push(newCustomer);
    writeDb(db);

    const token = signToken(newCustomer.id, 'customer');
    res.status(201).json({ token, customer: sanitizePublicCustomer(newCustomer) });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const db = readDb();
    const customer = db.customers.find((c) => c.email === email);
    if (!customer || !verifyPassword(password, customer.passwordHash)) {
      res.status(401).json({ error: 'Invalid email or password.' });
      return;
    }
    const token = signToken(customer.id, 'customer');
    res.json({ token, customer: sanitizePublicCustomer(customer) });
  });

  app.post('/api/auth/recover', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const db = readDb();
    const customer = db.customers.find((c) => c.email === email);
    if (!customer) {
      res.json({
        ok: true,
        message: 'If an account matches this email, recovery instructions have been prepared.',
      });
      return;
    }
    const resetCode = String(crypto.randomInt(100000, 999999));
    customer.recoveryCodeHash = hashPassword(resetCode);
    customer.recoveryExpiresAt = Date.now() + 15 * 60 * 1000;
    writeDb(db);

    const gatewayStatus = getPaymentGatewayStatus();
    if (gatewayStatus.emailConfigured) {
      res.json({
        ok: true,
        emailSent: true,
        message: 'A 6-digit password recovery code has been sent to your email.',
      });
    } else {
      res.json({
        ok: true,
        emailSent: false,
        devNotice: 'SMTP email transport is not configured. Use this one-time recovery code to verify:',
        previewCode: resetCode,
        message: 'Recovery code generated.',
      });
    }
  });

  app.post('/api/auth/reset-password', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const code = String(req.body?.code || '').trim();
    const newPassword = String(req.body?.newPassword || '');
    if (newPassword.length < 6) {
      res.status(400).json({ error: 'New password must be at least 6 characters.' });
      return;
    }
    const db = readDb();
    const customer = db.customers.find((c) => c.email === email);
    if (
      !customer ||
      !customer.recoveryCodeHash ||
      !customer.recoveryExpiresAt ||
      customer.recoveryExpiresAt < Date.now() ||
      !verifyPassword(code, customer.recoveryCodeHash)
    ) {
      res.status(400).json({ error: 'Invalid or expired recovery code.' });
      return;
    }
    customer.passwordHash = hashPassword(newPassword);
    customer.recoveryCodeHash = null;
    customer.recoveryExpiresAt = null;
    writeDb(db);
    res.json({ ok: true, message: 'Password updated. You may now sign in.' });
  });

  app.get('/api/account/me', requireCustomer, (req: AuthenticatedRequest, res) => {
    const db = readDb();
    const customer = db.customers.find((c) => c.id === req.auth!.sub);
    if (!customer) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    const orders = db.orders.filter(
      (o) => o.customerId === customer.id || (o.customerEmail && o.customerEmail.toLowerCase() === customer.email)
    );
    res.json({ customer: sanitizePublicCustomer(customer), orders });
  });

  app.put('/api/account/profile', requireCustomer, (req: AuthenticatedRequest, res) => {
    const db = readDb();
    const customer = db.customers.find((c) => c.id === req.auth!.sub);
    if (!customer) {
      res.status(404).json({ error: 'Account not found.' });
      return;
    }
    const { fullName, phone, savedAddresses, wishlist } = req.body as {
      fullName?: string;
      phone?: string;
      savedAddresses?: typeof customer.savedAddresses;
      wishlist?: string[];
    };
    if (typeof fullName === 'string' && fullName.trim().length >= 2) {
      customer.fullName = fullName.trim();
    }
    if (typeof phone === 'string') {
      customer.phone = phone.trim();
    }
    if (Array.isArray(savedAddresses)) {
      customer.savedAddresses = savedAddresses.slice(0, 10);
    }
    if (Array.isArray(wishlist)) {
      customer.wishlist = wishlist.slice(0, 50);
    }
    writeDb(db);
    res.json({ customer: sanitizePublicCustomer(customer) });
  });

  // Admin Authentication & First-Run Bootstrap
  app.get('/api/admin/auth-status', (_req, res) => {
    res.json({
      claimed: isAdminClaimed(),
      envConfigured: isAdminEnvConfigured(),
    });
  });

  app.post('/api/admin/claim', (req, res) => {
    if (isAdminClaimed()) {
      res.status(409).json({ error: 'Administrator passcode is already configured.' });
      return;
    }
    const passcode = String(req.body?.passcode || '').trim();
    if (passcode.length < 6) {
      res.status(400).json({ error: 'Passcode must be at least 6 characters.' });
      return;
    }
    const db = readDb();
    db.adminPasswordHash = hashPassword(passcode);
    writeDb(db);
    const token = signToken('admin', 'admin', 86400);
    res.status(201).json({ token });
  });

  app.post('/api/admin/login', (req, res) => {
    const passcode = String(req.body?.passcode || '');
    if (!isAdminClaimed()) {
      res.status(400).json({ error: 'Admin access has not been claimed yet.' });
      return;
    }
    if (!verifyAdminPasscode(passcode)) {
      res.status(401).json({ error: 'Invalid administrator passcode.' });
      return;
    }
    const token = signToken('admin', 'admin', 86400);
    res.json({ token });
  });

  // Protected Admin Routes
  app.get('/api/admin/overview', requireAdmin, (_req, res) => {
    const db = readDb();
    res.json({
      analytics: computeAnalytics(),
      orders: db.orders,
      products: db.products,
      settings: db.settings,
      discountCodes: db.discountCodes,
      newsletterCount: db.newsletter.length,
      paymentStatus: getPaymentGatewayStatus(),
    });
  });

  app.post('/api/admin/products', requireAdmin, (req, res) => {
    const body = req.body as Partial<Product>;
    if (!body.name || !body.category || typeof body.priceUZS !== 'number') {
      res.status(400).json({ error: 'Product name, category, and UZS price are required.' });
      return;
    }
    const db = readDb();
    const id = `prod-${crypto.randomUUID().slice(0, 8)}`;
    const slug = `${body.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '')}-${id.slice(-4)}`;
    const product: Product = {
      id,
      slug,
      name: body.name.trim(),
      category: body.category,
      priceUZS: Math.max(0, Math.round(body.priceUZS)),
      description: (body.description || '').trim(),
      fabricDetails: (body.fabricDetails || '100% Cotton').trim(),
      images:
        Array.isArray(body.images) && body.images.length > 0
          ? body.images
          : [{ url: '/src/assets/images/garment_burgundy_tee_1796537849183.jpg', label: 'Studio' }],
      colors:
        Array.isArray(body.colors) && body.colors.length > 0
          ? body.colors
          : [{ name: 'Deep Black', hex: '#151515' }],
      sizes:
        Array.isArray(body.sizes) && body.sizes.length > 0
          ? body.sizes
          : ['XS', 'S', 'M', 'L', 'XL', 'XXL'],
      stockBySize: body.stockBySize || { XS: 5, S: 10, M: 10, L: 10, XL: 5, XXL: 5 },
      isNew: Boolean(body.isNew),
      isBestSeller: Boolean(body.isBestSeller),
      popularityScore: Number(body.popularityScore || 50),
      createdAt: new Date().toISOString(),
    };
    db.products.unshift(product);
    writeDb(db);
    res.status(201).json({ product });
  });

  app.put('/api/admin/products/:id', requireAdmin, (req, res) => {
    const db = readDb();
    const idx = db.products.findIndex((p) => p.id === req.params.id);
    if (idx < 0) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    const existing = db.products[idx];
    const updates = req.body as Partial<Product>;
    const updated: Product = {
      ...existing,
      ...updates,
      id: existing.id,
      slug: existing.slug,
      priceUZS:
        typeof updates.priceUZS === 'number'
          ? Math.max(0, Math.round(updates.priceUZS))
          : existing.priceUZS,
    };
    db.products[idx] = updated;
    writeDb(db);
    res.json({ product: updated });
  });

  app.delete('/api/admin/products/:id', requireAdmin, (req, res) => {
    const db = readDb();
    const before = db.products.length;
    db.products = db.products.filter((p) => p.id !== req.params.id);
    if (db.products.length === before) {
      res.status(404).json({ error: 'Product not found.' });
      return;
    }
    writeDb(db);
    res.json({ ok: true });
  });

  app.post('/api/admin/upload', requireAdmin, (req, res) => {
    const { dataUrl } = req.body as { dataUrl?: string };
    if (!dataUrl || typeof dataUrl !== 'string') {
      res.status(400).json({ error: 'Image data is required.' });
      return;
    }
    const match = /^data:image\/(png|jpeg|jpg|webp);base64,([A-Za-z0-9+/=]+)$/.exec(dataUrl);
    if (!match) {
      res.status(400).json({ error: 'Only PNG, JPEG, and WEBP image uploads are supported.' });
      return;
    }
    const ext = match[1] === 'jpeg' ? 'jpg' : match[1];
    const buffer = Buffer.from(match[2], 'base64');
    if (buffer.byteLength > 3 * 1024 * 1024) {
      res.status(400).json({ error: 'Image exceeds 3MB limit.' });
      return;
    }
    const fileName = `upload_${crypto.randomUUID()}.${ext}`;
    const targetPath = path.resolve(UPLOAD_DIR, fileName);
    if (!targetPath.startsWith(UPLOAD_DIR + path.sep)) {
      res.status(400).json({ error: 'Invalid upload path.' });
      return;
    }
    fs.writeFileSync(targetPath, buffer);
    res.status(201).json({ url: `/uploads/${fileName}` });
  });

  app.patch('/api/admin/orders/:id', requireAdmin, (req, res) => {
    const db = readDb();
    const order = db.orders.find((o) => o.id === req.params.id);
    if (!order) {
      res.status(404).json({ error: 'Order not found.' });
      return;
    }
    const { orderStatus, paymentStatus } = req.body as {
      orderStatus?: OrderStatus;
      paymentStatus?: PaymentStatus;
    };
    if (orderStatus) order.orderStatus = orderStatus;
    if (paymentStatus) order.paymentStatus = paymentStatus;
    order.updatedAt = new Date().toISOString();
    writeDb(db);
    res.json({ order, analytics: computeAnalytics() });
  });

  app.put('/api/admin/settings', requireAdmin, (req, res) => {
    const db = readDb();
    const updates = req.body as Partial<typeof db.settings>;
    db.settings = {
      ...db.settings,
      ...updates,
      updatedAt: new Date().toISOString(),
    };
    writeDb(db);
    res.json({ settings: db.settings });
  });

  app.post('/api/admin/discounts', requireAdmin, (req, res) => {
    const { code, type, value, minOrderUZS, active } = req.body as {
      code?: string;
      type?: 'percent' | 'fixed';
      value?: number;
      minOrderUZS?: number;
      active?: boolean;
    };
    const normalized = (code || '').trim().toUpperCase();
    if (!normalized || typeof value !== 'number' || value <= 0) {
      res.status(400).json({ error: 'Valid code and positive discount value are required.' });
      return;
    }
    const db = readDb();
    const existingIdx = db.discountCodes.findIndex((d) => d.code === normalized);
    const entry = {
      code: normalized,
      type: type === 'fixed' ? ('fixed' as const) : ('percent' as const),
      value: Math.round(value),
      minOrderUZS: Math.max(0, Math.round(minOrderUZS || 0)),
      active: active ?? true,
    };
    if (existingIdx >= 0) {
      db.discountCodes[existingIdx] = entry;
    } else {
      db.discountCodes.push(entry);
    }
    writeDb(db);
    res.json({ discountCodes: db.discountCodes });
  });

  app.delete('/api/admin/discounts/:code', requireAdmin, (req, res) => {
    const db = readDb();
    const target = String(req.params.code || '').toUpperCase();
    db.discountCodes = db.discountCodes.filter((d) => d.code.toUpperCase() !== target);
    writeDb(db);
    res.json({ discountCodes: db.discountCodes });
  });

  // Vite / Static Frontend Serving
  const isProd = process.env.NODE_ENV === 'production';
  if (isProd) {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`NAQSH server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
