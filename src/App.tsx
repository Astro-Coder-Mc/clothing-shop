import { useCallback, useEffect, useState } from 'react';
import { storeApi } from './api/client';
import type {
  CartItem,
  ClothingSize,
  CustomerProfile,
  Order,
  PaymentGatewayStatus,
  Product,
  ProductCategory,
  ProductColorOption,
  SiteSettings,
} from './types';
import { addOrMergeCartItem, calculateCartCount } from './utils/commerce';
import { Navbar, type AppRoute } from './components/Navbar';
import { HomePage } from './components/HomePage';
import { ShopPage } from './components/ShopPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { CartDrawer } from './components/CartDrawer';
import { CheckoutPage } from './components/CheckoutPage';
import { ContactLocationPage } from './components/ContactLocationPage';
import { AboutUsPage, CollectionsPage } from './components/AboutCollectionsPages';
import { AccountPage } from './components/AccountPage';
import { AdminDashboard } from './components/AdminDashboard';
import { Footer } from './components/Footer';

const CART_STORAGE_KEY = 'naqsh_shopping_bag_v1';
const WISHLIST_STORAGE_KEY = 'naqsh_wishlist_v1';

export default function App() {
  const [route, setRoute] = useState<AppRoute>('home');
  const [shopCategory, setShopCategory] = useState<ProductCategory | 'ALL'>('ALL');
  const [shopSearch, setShopSearch] = useState('');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [products, setProducts] = useState<Product[]>([]);
  const [settings, setSettings] = useState<SiteSettings | null>(null);
  const [paymentStatus, setPaymentStatus] = useState<PaymentGatewayStatus | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  // Google Maps Demo Key Quota Banner State (Section 8 Case A)
  const [gmpQuotaExceeded, setGmpQuotaExceeded] = useState(false);

  // Cart & Wishlist persisted in browser storage (non-sensitive shopping state)
  const [cart, setCart] = useState<CartItem[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
      return [];
    }
  });
  const [cartOpen, setCartOpen] = useState(false);

  const [wishlist, setWishlist] = useState<string[]>(() => {
    try {
      const raw = localStorage.getItem(WISHLIST_STORAGE_KEY);
      return raw ? (JSON.parse(raw) as string[]) : [];
    } catch {
      return [];
    }
  });

  // Bearer Tokens held strictly in React state memory (never in localStorage)
  const [customerToken, setCustomerToken] = useState<string | null>(null);
  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [customerOrders, setCustomerOrders] = useState<Order[]>([]);
  const [adminToken, setAdminToken] = useState<string | null>(null);

  const fetchStorefront = useCallback(async () => {
    try {
      const data = await storeApi.bootstrap();
      setProducts(data.products);
      setSettings(data.settings);
      setPaymentStatus(data.paymentStatus);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Unable to load storefront.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchStorefront();
  }, [fetchStorefront]);

  useEffect(() => {
    const handler = () => setGmpQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', handler);
    return () => window.removeEventListener('gmp-quota-exceeded', handler);
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore storage quota errors
    }
  }, [wishlist]);

  const handleNavigate = (
    nextRoute: AppRoute,
    options?: { category?: string; search?: string }
  ) => {
    if (nextRoute === 'shop') {
      setShopCategory((options?.category as ProductCategory) || 'ALL');
      setShopSearch(options?.search || '');
    }
    setRoute(nextRoute);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSelectProduct = (product: Product) => {
    setSelectedProduct(product);
    setRoute('product');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleToggleWishlist = async (productId: string) => {
    const next = wishlist.includes(productId)
      ? wishlist.filter((id) => id !== productId)
      : [...wishlist, productId];
    setWishlist(next);
    if (customerToken && customer) {
      try {
        const res = await storeApi.updateProfile(customerToken, { wishlist: next });
        setCustomer(res.customer);
      } catch {
        // Keep local wishlist state
      }
    }
  };

  const handleAddToCart = (
    product: Product,
    color: ProductColorOption,
    size: ClothingSize,
    quantity = 1
  ) => {
    const res = addOrMergeCartItem(cart, {
      productId: product.id,
      name: product.name,
      slug: product.slug,
      image: product.images[0]?.url || '',
      priceUZS: product.priceUZS,
      color,
      size,
      quantity,
    });
    if (res.ok) {
      setCart(res.cart);
      setCartOpen(true);
    }
  };

  const handleBuyNow = (
    product: Product,
    color: ProductColorOption,
    size: ClothingSize,
    quantity = 1
  ) => {
    const res = addOrMergeCartItem(cart, {
      productId: product.id,
      name: product.name,
      slug: product.slug,
      image: product.images[0]?.url || '',
      priceUZS: product.priceUZS,
      color,
      size,
      quantity,
    });
    if (res.ok) {
      setCart(res.cart);
      setCartOpen(false);
      setRoute('checkout');
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleUpdateCartQuantity = (index: number, nextQuantity: number) => {
    if (nextQuantity <= 0) {
      setCart((prev) => prev.filter((_, i) => i !== index));
      return;
    }
    setCart((prev) =>
      prev.map((item, i) => (i === index ? { ...item, quantity: nextQuantity } : item))
    );
  };

  const handleUpdateCartVariant = (
    index: number,
    updates: { size?: ClothingSize; color?: ProductColorOption }
  ) => {
    setCart((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              size: updates.size ?? item.size,
              color: updates.color ?? item.color,
            }
          : item
      )
    );
  };

  const handleRemoveCartItem = (index: number) => {
    setCart((prev) => prev.filter((_, i) => i !== index));
  };

  const handleCustomerAuthSuccess = async (token: string, profile: CustomerProfile) => {
    setCustomerToken(token);
    setCustomer(profile);
    try {
      const mergedWishlist = Array.from(new Set([...wishlist, ...profile.wishlist]));
      setWishlist(mergedWishlist);
      const data = await storeApi.getProfile(token);
      setCustomerOrders(data.orders);
    } catch {
      setCustomerOrders([]);
    }
  };

  const handleOrderComplete = async () => {
    setCart([]);
    await fetchStorefront();
    if (customerToken) {
      try {
        const data = await storeApi.getProfile(customerToken);
        setCustomerOrders(data.orders);
      } catch {
        // Ignore refresh error
      }
    }
  };

  if (loading || !settings || !paymentStatus) {
    return (
      <div className="min-h-screen bg-[#F4F1EA] flex flex-col items-center justify-center p-6 text-center">
        {loadError ? (
          <div className="space-y-4">
            <p className="font-editorial text-2xl text-[#641F2C]">{loadError}</p>
            <button
              type="button"
              onClick={() => void fetchStorefront()}
              className="px-6 py-2.5 bg-[#151515] text-[#F4F1EA] text-xs uppercase tracking-wider"
            >
              Retry
            </button>
          </div>
        ) : (
          <p className="font-editorial text-2xl tracking-[0.2em] uppercase text-[#151515]">
            NAQSH
          </p>
        )}
      </div>
    );
  }

  const cartCount = calculateCartCount(cart);
  const currentProduct =
    selectedProduct && products.find((p) => p.id === selectedProduct.id)
      ? products.find((p) => p.id === selectedProduct.id)!
      : selectedProduct;

  return (
    <div className="min-h-screen flex flex-col bg-[#F4F1EA] text-[#151515]">
      {gmpQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}

      <Navbar
        brandName={settings.brandName}
        activeRoute={route}
        cartCount={cartCount}
        wishlistCount={wishlist.length}
        customerSignedIn={Boolean(customer)}
        onNavigate={handleNavigate}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {route === 'home' && (
          <HomePage
            products={products}
            settings={settings}
            wishlist={wishlist}
            onNavigate={handleNavigate}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={(p, c, s) => handleAddToCart(p, c, s, 1)}
          />
        )}

        {route === 'shop' && (
          <ShopPage
            key={`${shopCategory}-${shopSearch}`}
            products={products}
            wishlist={wishlist}
            initialCategory={shopCategory}
            initialSearch={shopSearch}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={(p, c, s) => handleAddToCart(p, c, s, 1)}
          />
        )}

        {route === 'collections' && (
          <CollectionsPage
            products={products}
            wishlist={wishlist}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={(p, c, s) => handleAddToCart(p, c, s, 1)}
          />
        )}

        {route === 'about' && <AboutUsPage settings={settings} onNavigate={handleNavigate} />}

        {route === 'product' && currentProduct && (
          <ProductDetailPage
            product={currentProduct}
            relatedProducts={products.filter((p) => p.id !== currentProduct.id)}
            settings={settings}
            isWishlisted={wishlist.includes(currentProduct.id)}
            wishlist={wishlist}
            onBack={() => handleNavigate('shop')}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
            onAddToCart={handleAddToCart}
            onBuyNow={handleBuyNow}
          />
        )}

        {route === 'checkout' && (
          <CheckoutPage
            items={cart}
            settings={settings}
            paymentStatus={paymentStatus}
            customer={customer}
            customerToken={customerToken}
            onOrderComplete={handleOrderComplete}
            onContinueShopping={() => handleNavigate('shop')}
          />
        )}

        {route === 'contact' && (
          <ContactLocationPage
            settings={settings}
            onOpenAdmin={() => handleNavigate('admin')}
          />
        )}

        {route === 'account' && (
          <AccountPage
            customer={customer}
            customerToken={customerToken}
            orders={customerOrders}
            products={products}
            settings={settings}
            wishlist={wishlist}
            onAuthSuccess={handleCustomerAuthSuccess}
            onLogout={() => {
              setCustomerToken(null);
              setCustomer(null);
              setCustomerOrders([]);
            }}
            onProfileUpdate={setCustomer}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
            onQuickAdd={(p, c, s) => handleAddToCart(p, c, s, 1)}
            onOpenAdmin={() => handleNavigate('admin')}
          />
        )}

        {route === 'admin' && (
          <AdminDashboard
            adminToken={adminToken}
            onAdminTokenChange={setAdminToken}
            onStorefrontDataChanged={() => void fetchStorefront()}
          />
        )}
      </main>

      <Footer settings={settings} onNavigate={handleNavigate} />

      <CartDrawer
        open={cartOpen}
        items={cart}
        products={products}
        settings={settings}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateCartQuantity}
        onUpdateVariant={handleUpdateCartVariant}
        onRemoveItem={handleRemoveCartItem}
        onCheckout={() => {
          setCartOpen(false);
          handleNavigate('checkout');
        }}
      />
    </div>
  );
}
