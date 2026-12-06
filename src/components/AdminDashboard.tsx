import { useEffect, useState } from 'react';
import {
  BarChart3,
  Check,
  Edit3,
  LogOut,
  Package,
  Plus,
  Settings,
  Shield,
  Tag,
  Trash2,
  Upload,
} from 'lucide-react';
import type {
  AdminAnalytics,
  ClothingSize,
  DiscountCode,
  Order,
  OrderStatus,
  PaymentGatewayStatus,
  PaymentStatus,
  Product,
  ProductCategory,
  SiteSettings,
} from '../types';
import { ALL_SIZES, PRODUCT_CATEGORIES, formatUZS } from '../utils/commerce';
import { storeApi } from '../api/client';
import { ResilientImage } from './GeometricMark';

interface AdminDashboardProps {
  adminToken: string | null;
  onAdminTokenChange: (token: string | null) => void;
  onStorefrontDataChanged: () => void;
}

export function AdminDashboard({
  adminToken,
  onAdminTokenChange,
  onStorefrontDataChanged,
}: AdminDashboardProps) {
  const [authStatus, setAuthStatus] = useState<{ claimed: boolean; envConfigured: boolean } | null>(
    null
  );
  const [passcodeInput, setPasscodeInput] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<
    'analytics' | 'products' | 'orders' | 'website' | 'discounts'
  >('analytics');
  const [loading, setLoading] = useState(false);
  const [analytics, setAnalytics] = useState<AdminAnalytics | null>(null);
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [discounts, setDiscounts] = useState<DiscountCode[]>([]);
  const [paymentStatus, setPaymentStatus] = useState<PaymentGatewayStatus | null>(null);
  const [newsletterCount, setNewsletterCount] = useState(0);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  // Product Form State
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [prodName, setProdName] = useState('');
  const [prodCategory, setProdCategory] = useState<ProductCategory>('T-SHIRTS');
  const [prodPrice, setProdPrice] = useState(450000);
  const [prodDesc, setProdDesc] = useState('');
  const [prodFabric, setProdFabric] = useState('100% Combed Uzbek Cotton');
  const [prodImageUrl, setProdImageUrl] = useState('/assets/naqsh/tee-burgundy.jpg');
  const [prodColorsText, setProdColorsText] = useState('Burgundy:#641F2C, Deep Black:#151515');
  const [prodStockM, setProdStockM] = useState(10);
  const [prodIsNew, setProdIsNew] = useState(true);
  const [prodIsBestSeller, setProdIsBestSeller] = useState(false);

  // Discount Form State
  const [discCode, setDiscCode] = useState('');
  const [discType, setDiscType] = useState<'percent' | 'fixed'>('percent');
  const [discValue, setDiscValue] = useState(15);
  const [discMinOrder, setDiscMinOrder] = useState(300000);

  useEffect(() => {
    storeApi.getAdminAuthStatus().then(setAuthStatus).catch(() => {});
  }, []);

  const loadOverview = async (token: string) => {
    setLoading(true);
    try {
      const data = await storeApi.getAdminOverview(token);
      setAnalytics(data.analytics);
      setOrders(data.orders);
      setProducts(data.products);
      setSettings(data.settings);
      setDiscounts(data.discountCodes);
      setNewsletterCount(data.newsletterCount);
      setPaymentStatus(data.paymentStatus);
    } catch {
      onAdminTokenChange(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (adminToken) {
      void loadOverview(adminToken);
    }
  }, [adminToken]);

  const showFeedback = (msg: string) => {
    setFeedbackBanner(msg);
    window.setTimeout(() => setFeedbackBanner(null), 3000);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    try {
      const res = authStatus?.claimed
        ? await storeApi.loginAdmin(passcodeInput)
        : await storeApi.claimAdmin(passcodeInput);
      onAdminTokenChange(res.token);
      setPasscodeInput('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authorization failed.');
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !adminToken) return;
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const res = await storeApi.uploadImage(adminToken, String(reader.result));
        setProdImageUrl(res.url);
        showFeedback('Product image uploaded.');
      } catch (err) {
        showFeedback(err instanceof Error ? err.message : 'Upload failed.');
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    const parsedColors = prodColorsText
      .split(',')
      .map((entry) => {
        const [name, hex] = entry.split(':').map((s) => s.trim());
        return { name: name || 'Deep Black', hex: hex || '#151515' };
      })
      .filter((c) => c.name);

    const stockBySize: Record<ClothingSize, number> = {
      XS: Math.max(0, Math.round(prodStockM / 2)),
      S: prodStockM,
      M: prodStockM,
      L: prodStockM,
      XL: Math.max(0, Math.round(prodStockM / 2)),
      XXL: Math.max(0, Math.round(prodStockM / 3)),
    };

    try {
      if (editingProductId) {
        await storeApi.updateProduct(adminToken, editingProductId, {
          name: prodName,
          category: prodCategory,
          priceUZS: Number(prodPrice),
          description: prodDesc,
          fabricDetails: prodFabric,
          images: [{ url: prodImageUrl, label: 'Studio' }],
          colors: parsedColors,
          stockBySize,
          isNew: prodIsNew,
          isBestSeller: prodIsBestSeller,
        });
        showFeedback('Product updated.');
      } else {
        await storeApi.createProduct(adminToken, {
          name: prodName,
          category: prodCategory,
          priceUZS: Number(prodPrice),
          description: prodDesc,
          fabricDetails: prodFabric,
          images: [{ url: prodImageUrl, label: 'Studio' }],
          colors: parsedColors,
          sizes: ALL_SIZES,
          stockBySize,
          isNew: prodIsNew,
          isBestSeller: prodIsBestSeller,
        });
        showFeedback('New product created.');
      }
      setEditingProductId(null);
      setProdName('');
      setProdDesc('');
      await loadOverview(adminToken);
      onStorefrontDataChanged();
    } catch (err) {
      showFeedback(err instanceof Error ? err.message : 'Unable to save product.');
    }
  };

  const handleEditProductClick = (p: Product) => {
    setEditingProductId(p.id);
    setProdName(p.name);
    setProdCategory(p.category);
    setProdPrice(p.priceUZS);
    setProdDesc(p.description);
    setProdFabric(p.fabricDetails);
    setProdImageUrl(p.images[0]?.url || '');
    setProdColorsText(p.colors.map((c) => `${c.name}:${c.hex}`).join(', '));
    setProdStockM(p.stockBySize.M ?? 10);
    setProdIsNew(p.isNew);
    setProdIsBestSeller(p.isBestSeller);
    setActiveTab('products');
  };

  const handleDeleteProduct = async (id: string) => {
    if (!adminToken) return;
    await storeApi.deleteProduct(adminToken, id);
    await loadOverview(adminToken);
    onStorefrontDataChanged();
    showFeedback('Product deleted.');
  };

  const handleOrderStatusChange = async (
    orderId: string,
    updates: { orderStatus?: OrderStatus; paymentStatus?: PaymentStatus }
  ) => {
    if (!adminToken) return;
    await storeApi.updateOrderStatus(adminToken, orderId, updates);
    await loadOverview(adminToken);
    showFeedback('Order status updated.');
  };

  const handleSaveSettings = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken || !settings) return;
    const res = await storeApi.updateSettings(adminToken, settings);
    setSettings(res.settings);
    onStorefrontDataChanged();
    showFeedback('Storefront, location, and delivery settings saved.');
  };

  const handleSaveDiscount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminToken) return;
    await storeApi.saveDiscount(adminToken, {
      code: discCode.toUpperCase(),
      type: discType,
      value: Number(discValue),
      minOrderUZS: Number(discMinOrder),
      active: true,
    });
    setDiscCode('');
    await loadOverview(adminToken);
    showFeedback('Discount code saved.');
  };

  // Auth Gate (First-Run Claim or Login)
  if (!adminToken) {
    return (
      <div className="max-w-md mx-auto px-4 py-20">
        <div className="border border-[#151515]/20 bg-[#E9E2D5]/45 p-8 space-y-6">
          <div className="flex items-center gap-3">
            <Shield className="w-6 h-6 text-[#641F2C]" />
            <div>
              <h1 className="font-editorial text-3xl text-[#151515] font-semibold">
                {authStatus?.claimed ? 'ADMIN SIGN IN' : 'CLAIM ADMIN ACCESS'}
              </h1>
              <p className="text-xs text-[#252525]/75">
                {authStatus?.claimed
                  ? 'Enter your administrator passcode to manage store operations.'
                  : 'First-run setup: set the initial administrator passcode (minimum 6 characters).'}
              </p>
            </div>
          </div>

          <form onSubmit={handleAuthSubmit} className="space-y-4">
            <div>
              <label htmlFor="admin-passcode-input" className="block text-xs mb-1 font-medium">
                Administrator Passcode
              </label>
              <input
                id="admin-passcode-input"
                type="password"
                required
                minLength={6}
                value={passcodeInput}
                onChange={(e) => setPasscodeInput(e.target.value)}
                placeholder="Enter passcode"
                className="w-full px-3.5 py-2.5 border border-[#151515]/25 bg-[#F4F1EA] text-sm"
              />
            </div>
            {authError && <p className="text-xs text-[#641F2C]">{authError}</p>}
            <button
              type="submit"
              className="w-full py-3 bg-[#151515] text-[#F4F1EA] hover:bg-[#641F2C] text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
            >
              {authStatus?.claimed ? 'Unlock Dashboard' : 'Set Passcode & Enter'}
            </button>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#151515]/15 pb-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.18em] text-[#641F2C] font-semibold">
            NAQSH Operations Console
          </p>
          <h1 className="font-editorial text-4xl text-[#151515] font-semibold mt-1">
            ADMINISTRATION
          </h1>
        </div>

        <button
          type="button"
          onClick={() => onAdminTokenChange(null)}
          className="inline-flex items-center gap-2 px-4 py-2 border border-[#151515]/25 text-xs uppercase tracking-wider hover:bg-[#151515] hover:text-[#F4F1EA] transition-colors self-start cursor-pointer"
        >
          <LogOut className="w-3.5 h-3.5" />
          <span>Lock Console</span>
        </button>
      </div>

      {feedbackBanner && (
        <div className="p-3 bg-[#172B24] text-[#F4F1EA] text-xs flex items-center gap-2">
          <Check className="w-4 h-4" />
          <span>{feedbackBanner}</span>
        </div>
      )}

      {/* Navigation Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-[#151515]/10 pb-3">
        {[
          { id: 'analytics', label: 'Analytics', icon: BarChart3 },
          { id: 'products', label: `Products (${products.length})`, icon: Package },
          { id: 'orders', label: `Orders (${orders.length})`, icon: Check },
          { id: 'website', label: 'Website & Delivery', icon: Settings },
          { id: 'discounts', label: 'Promo Codes', icon: Tag },
        ].map((tab) => {
          const Icon = tab.icon;
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as typeof activeTab)}
              className={`inline-flex items-center gap-2 px-4 py-2 text-xs uppercase tracking-wider font-semibold transition-colors cursor-pointer ${
                active
                  ? 'bg-[#151515] text-[#F4F1EA]'
                  : 'bg-[#E9E2D5]/55 text-[#252525] hover:bg-[#E9E2D5]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {loading && !analytics && (
        <p className="text-xs text-[#252525]/70">Loading atelier operations...</p>
      )}

      {/* 1. ANALYTICS TAB */}
      {activeTab === 'analytics' && analytics && (
        <div className="space-y-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="border border-[#151515]/15 bg-[#E9E2D5]/35 p-5">
              <p className="text-[11px] uppercase tracking-wider text-[#252525]/70">
                Total Revenue
              </p>
              <p className="font-mono tabular-nums text-2xl font-semibold text-[#151515] mt-2">
                {formatUZS(analytics.totalRevenueUZS)}
              </p>
            </div>
            <div className="border border-[#151515]/15 bg-[#E9E2D5]/35 p-5">
              <p className="text-[11px] uppercase tracking-wider text-[#252525]/70">
                Total Orders
              </p>
              <p className="font-mono tabular-nums text-2xl font-semibold text-[#151515] mt-2">
                {analytics.totalOrders}
              </p>
            </div>
            <div className="border border-[#151515]/15 bg-[#E9E2D5]/35 p-5">
              <p className="text-[11px] uppercase tracking-wider text-[#252525]/70">
                Pending / Active Orders
              </p>
              <p className="font-mono tabular-nums text-2xl font-semibold text-[#641F2C] mt-2">
                {analytics.pendingOrders}
              </p>
            </div>
            <div className="border border-[#151515]/15 bg-[#E9E2D5]/35 p-5">
              <p className="text-[11px] uppercase tracking-wider text-[#252525]/70">
                Completed / Newsletter
              </p>
              <p className="font-mono tabular-nums text-2xl font-semibold text-[#172B24] mt-2">
                {analytics.completedOrders} / {newsletterCount}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="border border-[#151515]/15 p-5 space-y-3">
              <h2 className="font-editorial text-2xl font-semibold">BEST-SELLING PIECES</h2>
              {analytics.bestSellingProducts.length === 0 ? (
                <p className="text-xs text-[#252525]/70">No completed sales recorded yet.</p>
              ) : (
                <div className="divide-y divide-[#151515]/10 text-xs">
                  {analytics.bestSellingProducts.map((bp) => (
                    <div key={bp.productId} className="py-2.5 flex justify-between">
                      <span className="font-medium">{bp.name}</span>
                      <span className="font-mono tabular-nums">
                        {bp.unitsSold} sold · {formatUZS(bp.revenueUZS)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="border border-[#151515]/15 p-5 space-y-3">
              <h2 className="font-editorial text-2xl font-semibold">LOW-STOCK ALERTS (≤ 3)</h2>
              {analytics.lowStockProducts.length === 0 ? (
                <p className="text-xs text-[#172B24]">All sizes currently well stocked.</p>
              ) : (
                <div className="divide-y divide-[#151515]/10 text-xs">
                  {analytics.lowStockProducts.map((lp) => (
                    <div key={lp.productId} className="py-2.5 flex justify-between gap-2">
                      <span className="font-medium">{lp.name}</span>
                      <span className="font-mono tabular-nums text-[#641F2C]">
                        {lp.lowSizes.map((s) => `${s.size}:${s.stock}`).join(', ')}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {paymentStatus && (
            <div className="border border-[#151515]/15 p-5 text-xs space-y-2 bg-[#E9E2D5]/25">
              <h3 className="uppercase tracking-[0.14em] font-semibold">
                Payment & Notification Integrations
              </h3>
              <p>
                Payme: {paymentStatus.paymeConfigured ? 'Connected' : 'Pending server env keys'} ·
                Click: {paymentStatus.clickConfigured ? 'Connected' : 'Pending server env keys'} ·
                Card Gateway: {paymentStatus.cardGatewayConfigured ? 'Connected' : 'Pending server env keys'} ·
                SMS/Email: {paymentStatus.smsConfigured || paymentStatus.emailConfigured ? 'Connected' : 'Optional'}
              </p>
            </div>
          )}
        </div>
      )}

      {/* 2. PRODUCTS TAB */}
      {activeTab === 'products' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSaveProduct}
            className="lg:col-span-5 border border-[#151515]/15 bg-[#E9E2D5]/30 p-6 space-y-4"
          >
            <h2 className="font-editorial text-2xl font-semibold">
              {editingProductId ? 'EDIT PRODUCT' : 'ADD NEW PRODUCT'}
            </h2>
            <div>
              <label htmlFor="adm-prod-name" className="block text-xs mb-1">
                Product Name *
              </label>
              <input
                id="adm-prod-name"
                type="text"
                required
                value={prodName}
                onChange={(e) => setProdName(e.target.value)}
                placeholder="Samarkand Oversized Jacket — Burgundy"
                className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA] text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="adm-prod-cat" className="block text-xs mb-1">
                  Category
                </label>
                <select
                  id="adm-prod-cat"
                  value={prodCategory}
                  onChange={(e) => setProdCategory(e.target.value as ProductCategory)}
                  className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA] text-xs"
                >
                  {PRODUCT_CATEGORIES.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="adm-prod-price" className="block text-xs mb-1">
                  Price (UZS) *
                </label>
                <input
                  id="adm-prod-price"
                  type="number"
                  required
                  min={1000}
                  step={5000}
                  value={prodPrice}
                  onChange={(e) => setProdPrice(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA] text-xs font-mono"
                />
              </div>
            </div>

            <div>
              <label htmlFor="adm-prod-desc" className="block text-xs mb-1">
                Description
              </label>
              <textarea
                id="adm-prod-desc"
                rows={3}
                value={prodDesc}
                onChange={(e) => setProdDesc(e.target.value)}
                className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA] text-xs"
              />
            </div>

            <div>
              <label htmlFor="adm-prod-colors" className="block text-xs mb-1">
                Colors (Name:#Hex, comma-separated)
              </label>
              <input
                id="adm-prod-colors"
                type="text"
                value={prodColorsText}
                onChange={(e) => setProdColorsText(e.target.value)}
                className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA] text-xs"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="adm-prod-stock" className="block text-xs mb-1">
                  Base Stock per Size
                </label>
                <input
                  id="adm-prod-stock"
                  type="number"
                  min={0}
                  value={prodStockM}
                  onChange={(e) => setProdStockM(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA] text-xs font-mono"
                />
              </div>
              <div>
                <label className="block text-xs mb-1">Upload Product Photo</label>
                <label className="flex items-center justify-center gap-1.5 px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA] text-xs cursor-pointer hover:bg-[#E9E2D5]">
                  <Upload className="w-3.5 h-3.5" />
                  <span>Choose File</span>
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            <div className="flex items-center gap-6 text-xs pt-1">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodIsNew}
                  onChange={(e) => setProdIsNew(e.target.checked)}
                />
                <span>Mark as New</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={prodIsBestSeller}
                  onChange={(e) => setProdIsBestSeller(e.target.checked)}
                />
                <span>Best Seller</span>
              </label>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="submit"
                className="flex-1 py-2.5 bg-[#151515] text-[#F4F1EA] hover:bg-[#641F2C] text-xs uppercase tracking-wider font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>{editingProductId ? 'Update Product' : 'Add Product'}</span>
              </button>
              {editingProductId && (
                <button
                  type="button"
                  onClick={() => {
                    setEditingProductId(null);
                    setProdName('');
                  }}
                  className="px-4 py-2.5 border border-[#151515]/25 text-xs uppercase"
                >
                  Cancel
                </button>
              )}
            </div>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {products.map((p) => (
              <div
                key={p.id}
                className="border border-[#151515]/15 p-4 flex items-center justify-between gap-4 bg-[#F4F1EA]"
              >
                <div className="flex items-center gap-4 min-w-0">
                  <ResilientImage
                    src={p.images[0]?.url || ''}
                    alt={p.name}
                    className="w-16 h-16 object-cover bg-[#E9E2D5] shrink-0"
                  />
                  <div className="min-w-0">
                    <p className="text-[11px] uppercase tracking-wider text-[#252525]/70">
                      {p.category} {p.isNew ? '· New' : ''} {p.isBestSeller ? '· Best Seller' : ''}
                    </p>
                    <p className="text-sm font-semibold text-[#151515] truncate">{p.name}</p>
                    <p className="text-xs font-mono tabular-nums text-[#641F2C]">
                      {formatUZS(p.priceUZS)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleEditProductClick(p)}
                    aria-label={`Edit ${p.name}`}
                    className="p-2 border border-[#151515]/20 hover:bg-[#151515] hover:text-[#F4F1EA] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDeleteProduct(p.id)}
                    aria-label={`Delete ${p.name}`}
                    className="p-2 border border-[#151515]/20 hover:bg-[#641F2C] hover:text-[#F4F1EA] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. ORDERS TAB */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="p-12 text-center border border-[#151515]/15 bg-[#E9E2D5]/25 text-sm">
              No customer orders placed yet.
            </div>
          ) : (
            orders.map((ord) => (
              <div
                key={ord.id}
                className="border border-[#151515]/15 p-5 bg-[#E9E2D5]/25 space-y-4 text-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#151515]/10 pb-3">
                  <div>
                    <span className="font-mono font-semibold text-sm">{ord.orderNumber}</span>
                    <span className="ml-3 text-[#252525]/75">
                      {ord.customerName} · {ord.customerPhone}
                    </span>
                  </div>
                  <div className="font-mono tabular-nums font-semibold text-sm">
                    {formatUZS(ord.totalUZS)}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <p>
                      <strong>Address:</strong> {ord.regionName} — {ord.address} ({ord.deliveryMethod})
                    </p>
                    <p>
                      <strong>Payment:</strong> {ord.paymentMethod.replace(/_/g, ' ').toUpperCase()} ({ord.paymentStatus})
                    </p>
                    <p>
                      <strong>Items:</strong>{' '}
                      {ord.items.map((i) => `${i.name} (${i.size}/${i.color}) ×${i.quantity}`).join(', ')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 md:justify-end">
                    {ord.paymentStatus === 'pending' && (
                      <button
                        type="button"
                        onClick={() =>
                          handleOrderStatusChange(ord.id, {
                            paymentStatus: 'paid',
                            orderStatus: 'confirmed',
                          })
                        }
                        className="px-3 py-1.5 bg-[#172B24] text-[#F4F1EA] uppercase tracking-wider font-semibold cursor-pointer"
                      >
                        Confirm Cash Payment
                      </button>
                    )}

                    <label className="sr-only" htmlFor={`order-status-${ord.id}`}>
                      Order status for {ord.orderNumber}
                    </label>
                    <select
                      id={`order-status-${ord.id}`}
                      value={ord.orderStatus}
                      onChange={(e) =>
                        handleOrderStatusChange(ord.id, {
                          orderStatus: e.target.value as OrderStatus,
                        })
                      }
                      className="px-3 py-1.5 border border-[#151515]/25 bg-[#F4F1EA] uppercase tracking-wider"
                    >
                      <option value="pending_confirmation">Pending Confirmation</option>
                      <option value="confirmed">Confirmed</option>
                      <option value="preparing">Preparing</option>
                      <option value="shipped">Shipped</option>
                      <option value="delivered">Delivered</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* 4. WEBSITE & DELIVERY SETTINGS TAB */}
      {activeTab === 'website' && settings && (
        <form onSubmit={handleSaveSettings} className="space-y-8 max-w-4xl">
          <div className="border border-[#151515]/15 p-6 space-y-4 bg-[#E9E2D5]/25">
            <h2 className="font-editorial text-2xl font-semibold">
              PHYSICAL STORE ADDRESS & GOOGLE MAPS PIN
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="sm:col-span-2">
                <label htmlFor="set-store-address" className="block mb-1">
                  Street Address (Leave blank if showroom is not yet open)
                </label>
                <input
                  id="set-store-address"
                  type="text"
                  value={settings.storeAddress}
                  onChange={(e) => setSettings({ ...settings, storeAddress: e.target.value })}
                  placeholder="Enter verified street address"
                  className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA]"
                />
              </div>
              <div>
                <label htmlFor="set-store-city" className="block mb-1">
                  City
                </label>
                <input
                  id="set-store-city"
                  type="text"
                  value={settings.storeCity}
                  onChange={(e) => setSettings({ ...settings, storeCity: e.target.value })}
                  className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA]"
                />
              </div>
              <div>
                <label htmlFor="set-hours" className="block mb-1">
                  Opening Hours
                </label>
                <input
                  id="set-hours"
                  type="text"
                  value={settings.openingHours}
                  onChange={(e) => setSettings({ ...settings, openingHours: e.target.value })}
                  className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA]"
                />
              </div>
              <div>
                <label htmlFor="set-lat" className="block mb-1">
                  Map Latitude (Optional)
                </label>
                <input
                  id="set-lat"
                  type="number"
                  step="any"
                  value={settings.storeLat ?? ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      storeLat: e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                  placeholder="41.2995"
                  className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA] font-mono"
                />
              </div>
              <div>
                <label htmlFor="set-lng" className="block mb-1">
                  Map Longitude (Optional)
                </label>
                <input
                  id="set-lng"
                  type="number"
                  step="any"
                  value={settings.storeLng ?? ''}
                  onChange={(e) =>
                    setSettings({
                      ...settings,
                      storeLng: e.target.value === '' ? null : Number(e.target.value),
                    })
                  }
                  placeholder="69.2401"
                  className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA] font-mono"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={settings.locationConfigured}
                    onChange={(e) =>
                      setSettings({ ...settings, locationConfigured: e.target.checked })
                    }
                  />
                  <span>Publish physical store address & Google Maps pin publicly</span>
                </label>
              </div>
            </div>
          </div>

          <div className="border border-[#151515]/15 p-6 space-y-4 bg-[#E9E2D5]/25 text-xs">
            <h2 className="font-editorial text-2xl font-semibold">
              BANNERS, BRAND STORY & SOCIAL CONTACTS
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="set-hero-headline" className="block mb-1">
                  Hero Headline
                </label>
                <textarea
                  id="set-hero-headline"
                  rows={2}
                  value={settings.heroHeadline}
                  onChange={(e) => setSettings({ ...settings, heroHeadline: e.target.value })}
                  className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA]"
                />
              </div>
              <div>
                <label htmlFor="set-promo-headline" className="block mb-1">
                  Promotional Banner Headline
                </label>
                <textarea
                  id="set-promo-headline"
                  rows={2}
                  value={settings.promoHeadline}
                  onChange={(e) => setSettings({ ...settings, promoHeadline: e.target.value })}
                  className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA]"
                />
              </div>
              <div>
                <label htmlFor="set-phone" className="block mb-1">
                  Contact Phone
                </label>
                <input
                  id="set-phone"
                  type="text"
                  value={settings.contactPhone}
                  onChange={(e) => setSettings({ ...settings, contactPhone: e.target.value })}
                  className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA]"
                />
              </div>
              <div>
                <label htmlFor="set-telegram" className="block mb-1">
                  Telegram Handle
                </label>
                <input
                  id="set-telegram"
                  type="text"
                  value={settings.telegramHandle}
                  onChange={(e) => setSettings({ ...settings, telegramHandle: e.target.value })}
                  className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA]"
                />
              </div>
              <div>
                <label htmlFor="set-instagram" className="block mb-1">
                  Instagram Handle
                </label>
                <input
                  id="set-instagram"
                  type="text"
                  value={settings.instagramHandle}
                  onChange={(e) => setSettings({ ...settings, instagramHandle: e.target.value })}
                  className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA]"
                />
              </div>
              <div>
                <label htmlFor="set-instagram-url" className="block mb-1">
                  Instagram URL
                </label>
                <input
                  id="set-instagram-url"
                  type="url"
                  value={settings.instagramUrl}
                  onChange={(e) => setSettings({ ...settings, instagramUrl: e.target.value })}
                  className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA]"
                />
              </div>
            </div>
          </div>

          <div className="border border-[#151515]/15 p-6 space-y-4 bg-[#E9E2D5]/25 text-xs">
            <h2 className="font-editorial text-2xl font-semibold">
              DELIVERY FEES & UZBEKISTAN ZONES
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {settings.deliveryMethods.map((dm, idx) => (
                <div key={dm.id} className="p-3 bg-[#F4F1EA] border border-[#151515]/15 space-y-2">
                  <p className="font-semibold uppercase">{dm.label}</p>
                  <label className="block">
                    Fee (UZS)
                    <input
                      type="number"
                      min={0}
                      step={5000}
                      value={dm.feeUZS}
                      onChange={(e) => {
                        const next = [...settings.deliveryMethods];
                        next[idx] = { ...dm, feeUZS: Number(e.target.value) };
                        setSettings({ ...settings, deliveryMethods: next });
                      }}
                      className="mt-1 w-full px-2 py-1.5 border border-[#151515]/20 font-mono"
                    />
                  </label>
                  <label className="block">
                    Estimated Time
                    <input
                      type="text"
                      value={dm.eta}
                      onChange={(e) => {
                        const next = [...settings.deliveryMethods];
                        next[idx] = { ...dm, eta: e.target.value };
                        setSettings({ ...settings, deliveryMethods: next });
                      }}
                      className="mt-1 w-full px-2 py-1.5 border border-[#151515]/20"
                    />
                  </label>
                </div>
              ))}
            </div>
          </div>

          <button
            type="submit"
            className="px-7 py-3.5 bg-[#151515] text-[#F4F1EA] hover:bg-[#641F2C] text-xs font-semibold uppercase tracking-[0.16em] cursor-pointer"
          >
            Save All Store Settings
          </button>
        </form>
      )}

      {/* 5. DISCOUNTS TAB */}
      {activeTab === 'discounts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          <form
            onSubmit={handleSaveDiscount}
            className="lg:col-span-5 border border-[#151515]/15 bg-[#E9E2D5]/30 p-6 space-y-4 text-xs"
          >
            <h2 className="font-editorial text-2xl font-semibold">CREATE PROMO CODE</h2>
            <div>
              <label htmlFor="disc-code" className="block mb-1">
                Code
              </label>
              <input
                id="disc-code"
                type="text"
                required
                value={discCode}
                onChange={(e) => setDiscCode(e.target.value)}
                placeholder="SAMARKAND20"
                className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA] font-mono uppercase"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="disc-type" className="block mb-1">
                  Type
                </label>
                <select
                  id="disc-type"
                  value={discType}
                  onChange={(e) => setDiscType(e.target.value as 'percent' | 'fixed')}
                  className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA]"
                >
                  <option value="percent">Percentage (%)</option>
                  <option value="fixed">Fixed UZS</option>
                </select>
              </div>
              <div>
                <label htmlFor="disc-value" className="block mb-1">
                  Value
                </label>
                <input
                  id="disc-value"
                  type="number"
                  required
                  min={1}
                  value={discValue}
                  onChange={(e) => setDiscValue(Number(e.target.value))}
                  className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA] font-mono"
                />
              </div>
            </div>
            <div>
              <label htmlFor="disc-min" className="block mb-1">
                Minimum Order (UZS)
              </label>
              <input
                id="disc-min"
                type="number"
                min={0}
                step={50000}
                value={discMinOrder}
                onChange={(e) => setDiscMinOrder(Number(e.target.value))}
                className="w-full px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA] font-mono"
              />
            </div>
            <button
              type="submit"
              className="w-full py-2.5 bg-[#151515] text-[#F4F1EA] uppercase tracking-wider font-semibold cursor-pointer"
            >
              Save Discount Code
            </button>
          </form>

          <div className="lg:col-span-7 space-y-3">
            {discounts.map((d) => (
              <div
                key={d.code}
                className="border border-[#151515]/15 p-4 flex items-center justify-between text-xs"
              >
                <div>
                  <span className="font-mono font-semibold text-sm text-[#641F2C]">
                    {d.code}
                  </span>
                  <p className="text-[#252525]/75 mt-1">
                    {d.type === 'percent' ? `${d.value}% off` : `${formatUZS(d.value)} off`} · Min
                    order {formatUZS(d.minOrderUZS)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={async () => {
                    if (!adminToken) return;
                    await storeApi.deleteDiscount(adminToken, d.code);
                    await loadOverview(adminToken);
                  }}
                  aria-label={`Delete discount ${d.code}`}
                  className="p-2 border border-[#151515]/20 hover:bg-[#641F2C] hover:text-[#F4F1EA] cursor-pointer"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
