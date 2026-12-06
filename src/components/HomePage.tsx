import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, Check } from 'lucide-react';
import type {
  ClothingSize,
  Product,
  ProductCategory,
  ProductColorOption,
  SiteSettings,
} from '../types';
import { formatUZS } from '../utils/commerce';
import { IkatDivider, ResilientImage } from './GeometricMark';
import { ProductCard } from './ProductCard';
import type { AppRoute } from './Navbar';
import { storeApi } from '../api/client';

interface HomePageProps {
  products: Product[];
  settings: SiteSettings;
  wishlist: string[];
  onNavigate: (route: AppRoute, options?: { category?: string }) => void;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product, color: ProductColorOption, size: ClothingSize) => void;
}

export function HomePage({
  products,
  settings,
  wishlist,
  onNavigate,
  onSelectProduct,
  onToggleWishlist,
  onQuickAdd,
}: HomePageProps) {
  const carouselRef = useRef<HTMLDivElement>(null);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [newsletterStatus, setNewsletterStatus] = useState<{
    type: 'idle' | 'loading' | 'success' | 'error';
    message?: string;
  }>({ type: 'idle' });

  const featuredProducts = products.slice(0, 6);
  const bestSellers = products.filter((p) => p.isBestSeller);
  const [bestSellerColors, setBestSellerColors] = useState<Record<string, ProductColorOption>>({});
  const [bestSellerSizes, setBestSellerSizes] = useState<Record<string, ClothingSize>>({});
  const [bestSellerAdded, setBestSellerAdded] = useState<string | null>(null);

  const categoryCards: {
    label: ProductCategory;
    image: string;
    objectPosition: string;
    scale?: number;
    transformOrigin?: string;
    subtitle: string;
  }[] = [
    {
      label: 'T-SHIRTS',
      image: '/assets/naqsh/cat-tshirts.jpg',
      objectPosition: 'center top',
      subtitle: '290gsm Uzbek Cotton',
    },
    {
      label: 'HOODIES',
      image: '/assets/naqsh/cat-hoodies.jpg',
      objectPosition: 'center top',
      subtitle: 'Ikat Jacquard Fleece',
    },
    {
      label: 'JACKETS',
      image: '/assets/naqsh/cat-jackets.jpg',
      objectPosition: 'center top',
      subtitle: 'Structured Canvas',
    },
    {
      label: 'CARGO PANTS',
      image: '/assets/naqsh/cat-cargo.jpg',
      objectPosition: 'center center',
      subtitle: 'Architectural Utility',
    },
    {
      label: 'JEANS',
      image: '/assets/naqsh/cat-jeans.jpg',
      objectPosition: 'center center',
      subtitle: '14oz Selvedge Baggy',
    },
    {
      label: 'FULL COLLECTION',
      image: '/assets/naqsh/cat-full.jpg',
      objectPosition: 'center top',
      subtitle: 'Complete Editions',
    },
  ];

  const socialGallery = [
    {
      image: '/assets/naqsh/model-1-burgundy.jpg',
      position: 'center top',
      caption: 'Heritage Ikat Tee · Burgundy',
    },
    {
      image: '/assets/naqsh/model-2-hoodie.jpg',
      position: 'center top',
      caption: 'Ikat Sleeve Hoodie · Forest Green',
    },
    {
      image: '/assets/naqsh/model-3-jacket-back.jpg',
      position: 'center top',
      caption: 'Heritage Zip Jacket · Back Motif',
    },
    {
      image: '/assets/naqsh/model-4-cream-set.jpg',
      position: 'center top',
      caption: 'Cream Ikat Set · Samarkand',
    },
    {
      image: '/assets/naqsh/model-5-navy-shirt.jpg',
      position: 'center top',
      caption: 'Navy Ikat Overshirt · Tashkent',
    },
    {
      image: '/assets/naqsh/model-6-indigo-jeans.jpg',
      position: 'center top',
      caption: 'Ikat Diamond Tee & Baggy Denim',
    },
  ];

  const scrollCarousel = (direction: 'left' | 'right') => {
    if (!carouselRef.current) return;
    const offset = direction === 'left' ? -360 : 360;
    carouselRef.current.scrollBy({ left: offset, behavior: 'smooth' });
  };

  const handleNewsletterSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewsletterStatus({ type: 'loading' });
    try {
      const res = await storeApi.subscribeNewsletter(newsletterEmail);
      setNewsletterStatus({ type: 'success', message: res.message });
      setNewsletterEmail('');
    } catch (err) {
      setNewsletterStatus({
        type: 'error',
        message: err instanceof Error ? err.message : 'Unable to subscribe.',
      });
    }
  };

  return (
    <div>
      {/* B. HERO SECTION */}
      <section className="relative w-full min-h-[78vh] lg:min-h-[86vh] flex items-end overflow-hidden bg-[#151515]">
        <ResilientImage
          src={settings.heroBannerImage}
          alt="Models wearing NAQSH oversized Uzbek-heritage streetwear in a minimalist architectural gallery"
          className="absolute inset-0 w-full h-full object-cover object-top"
        />
        <div
          className="absolute inset-0 bg-gradient-to-tr from-[#151515]/85 via-[#151515]/30 to-transparent"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 pb-12 pt-28 flex flex-col justify-end">
          <div className="max-w-2xl space-y-5">
            <h1 className="font-editorial text-4xl sm:text-5xl lg:text-[64px] leading-[1.02] tracking-tight text-[#F4F1EA] whitespace-pre-line font-semibold">
              {settings.heroHeadline}
            </h1>
            <p className="text-base sm:text-lg text-[#E9E2D5]/90 leading-relaxed max-w-xl">
              {settings.heroSubtitle}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                type="button"
                onClick={() => onNavigate('shop')}
                className="px-7 py-3.5 bg-[#F4F1EA] text-[#151515] hover:bg-[#641F2C] hover:text-[#F4F1EA] text-xs font-semibold tracking-[0.16em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Explore Collection
              </button>
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="px-7 py-3.5 border border-[#F4F1EA]/70 text-[#F4F1EA] hover:bg-[#F4F1EA]/15 text-xs font-semibold tracking-[0.16em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Discover Our Story
              </button>
            </div>
          </div>

          <div className="mt-10 pt-5 border-t border-[#F4F1EA]/20 flex flex-wrap items-center justify-between gap-4">
            <p className="text-xs tracking-[0.22em] uppercase text-[#E9E2D5]/80">
              {settings.heroCaption}
            </p>
            <p className="text-xs tracking-[0.14em] uppercase text-[#E9E2D5]/70">
              Tashkent · Samarkand · Bukhara
            </p>
          </div>
        </div>
      </section>

      {/* C. FEATURED COLLECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-12">
          <div>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl text-[#151515] font-semibold tracking-tight">
              THE NEW COLLECTION
            </h2>
            <p className="mt-2 text-sm sm:text-base text-[#252525]/80">
              Designed with heritage. Made for the streets.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="self-start md:self-auto text-xs font-semibold tracking-[0.16em] uppercase text-[#151515] hover:text-[#641F2C] border-b border-[#151515] hover:border-[#641F2C] pb-1 transition-colors whitespace-nowrap cursor-pointer"
          >
            View All Pieces
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-7 gap-y-12">
          {featuredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlist.includes(product.id)}
              onSelectProduct={onSelectProduct}
              onToggleWishlist={onToggleWishlist}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      </section>

      {/* D. SHOP BY CATEGORY */}
      <section className="bg-[#E9E2D5]/55 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="mb-10">
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#151515] font-semibold tracking-tight">
              SHOP BY CATEGORY
            </h2>
            <IkatDivider />
          </div>

          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
            {categoryCards.map((cat) => (
              <button
                key={cat.label}
                type="button"
                onClick={() => onNavigate('shop', { category: cat.label })}
                className="group relative aspect-[4/3] overflow-hidden bg-[#151515] text-left cursor-pointer"
              >
                <div className="w-full h-full transition-transform duration-500 group-hover:scale-105">
                  <ResilientImage
                    src={cat.image}
                    alt={cat.label}
                    className="w-full h-full object-cover"
                    style={{
                      objectPosition: cat.objectPosition,
                      transform: cat.scale ? `scale(${cat.scale})` : undefined,
                      transformOrigin: cat.transformOrigin || 'center center',
                    }}
                  />
                </div>
                <div
                  className="absolute inset-0 bg-gradient-to-t from-[#151515]/80 via-[#151515]/20 to-transparent"
                  aria-hidden="true"
                />
                <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-2">
                  <div>
                    <p className="text-[11px] uppercase tracking-[0.14em] text-[#E9E2D5]/80">
                      {cat.subtitle}
                    </p>
                    <h3 className="text-base sm:text-lg font-semibold tracking-[0.14em] text-[#F4F1EA]">
                      {cat.label}
                    </h3>
                  </div>
                  <ArrowRight className="w-4 h-4 text-[#F4F1EA] transition-transform group-hover:translate-x-1 shrink-0" />
                </div>
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* E. BRAND STORY SECTION */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-stretch">
          <div className="lg:col-span-6 relative min-h-[420px] bg-[#E9E2D5] overflow-hidden">
            <ResilientImage
              src={settings.storyImage}
              alt="Models wearing NAQSH cream, navy, and ikat-woven Uzbek heritage streetwear"
              className="w-full h-full object-cover object-top"
            />
          </div>

          <div className="lg:col-span-6 flex flex-col justify-center space-y-6">
            <span className="text-xs tracking-[0.2em] uppercase text-[#641F2C] font-semibold">
              Atelier Philosophy
            </span>
            <h2 className="font-editorial text-3xl sm:text-4xl lg:text-5xl text-[#151515] font-semibold leading-[1.08]">
              {settings.storyHeadline}
            </h2>
            <p className="text-base text-[#252525]/85 leading-relaxed">
              {settings.storyParagraph1}
            </p>
            <p className="text-base text-[#252525]/85 leading-relaxed">
              {settings.storyParagraph2}
            </p>

            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-[#151515]/15">
              <div>
                <p className="font-editorial text-2xl text-[#151515] font-semibold">290–480gsm</p>
                <p className="text-xs text-[#252525]/70 mt-0.5">Combed Uzbek Cotton</p>
              </div>
              <div>
                <p className="font-editorial text-2xl text-[#151515] font-semibold">Girih</p>
                <p className="text-xs text-[#252525]/70 mt-0.5">Geometric Textile Trim</p>
              </div>
              <div>
                <p className="font-editorial text-2xl text-[#151515] font-semibold">Unisex</p>
                <p className="text-xs text-[#252525]/70 mt-0.5">Architectural Oversize</p>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="button"
                onClick={() => onNavigate('about')}
                className="px-6 py-3 border border-[#151515] text-[#151515] hover:bg-[#151515] hover:text-[#F4F1EA] text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer"
              >
                Read Full Heritage Story
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* F. PROMOTIONAL CAMPAIGN BANNER */}
      <section className="relative w-full py-24 sm:py-32 bg-[#172B24] overflow-hidden">
        <ResilientImage
          src={settings.promoImage}
          alt="NAQSH editorial campaign models wearing Uzbek-heritage streetwear"
          className="absolute inset-0 w-full h-full object-cover object-top opacity-45"
        />
        <div
          className="absolute inset-0 bg-gradient-to-r from-[#172B24]/90 via-[#172B24]/75 to-[#151515]/80"
          aria-hidden="true"
        />
        <div className="relative z-10 max-w-5xl mx-auto px-4 sm:px-6 text-center space-y-6">
          <h2 className="font-editorial text-3xl sm:text-5xl lg:text-[56px] leading-[1.06] text-[#F4F1EA] whitespace-pre-line font-semibold">
            {settings.promoHeadline}
          </h2>
          <div className="pt-2">
            <button
              type="button"
              onClick={() => onNavigate('collections')}
              className="px-8 py-4 bg-[#F4F1EA] text-[#151515] hover:bg-[#641F2C] hover:text-[#F4F1EA] text-xs font-semibold tracking-[0.18em] uppercase transition-colors cursor-pointer"
            >
              Explore The Collection
            </button>
          </div>
        </div>
      </section>

      {/* G. BEST SELLERS CAROUSEL */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-24">
        <div className="flex items-end justify-between gap-4 mb-10">
          <div>
            <h2 className="font-editorial text-3xl sm:text-4xl text-[#151515] font-semibold">
              BEST SELLERS
            </h2>
            <p className="text-sm text-[#252525]/75 mt-1">
              Most requested silhouettes across Tashkent & beyond.
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCarousel('left')}
              aria-label="Scroll best sellers left"
              className="w-10 h-10 border border-[#151515]/25 flex items-center justify-center text-[#151515] hover:bg-[#151515] hover:text-[#F4F1EA] transition-colors cursor-pointer"
            >
              <ArrowLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCarousel('right')}
              aria-label="Scroll best sellers right"
              className="w-10 h-10 border border-[#151515]/25 flex items-center justify-center text-[#151515] hover:bg-[#151515] hover:text-[#F4F1EA] transition-colors cursor-pointer"
            >
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={carouselRef}
          className="flex gap-6 overflow-x-auto snap-x snap-mandatory pb-4 scrollbar-none"
        >
          {bestSellers.map((product) => {
            const activeColor = bestSellerColors[product.id] || product.colors[0];
            const activeSize = bestSellerSizes[product.id] || 'M';
            const stockForSize = product.stockBySize[activeSize] ?? 0;

            return (
              <div
                key={product.id}
                className="min-w-[270px] sm:min-w-[310px] snap-start flex flex-col border border-[#151515]/10 bg-[#F4F1EA]"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className={`group/img aspect-[4/3] w-full overflow-hidden cursor-pointer ${
                    product.images[0].fit === 'contain' ? 'bg-[#9D9894]' : 'bg-[#E9E2D5]'
                  }`}
                >
                  <div className="w-full h-full transition-transform duration-500 group-hover/img:scale-105">
                    <ResilientImage
                      src={product.images[0].url}
                      alt={product.name}
                      className={`w-full h-full ${
                        product.images[0].fit === 'contain' ? 'object-contain p-2' : 'object-cover'
                      }`}
                      style={{
                        objectPosition: product.images[0].objectPosition || 'center',
                        transform: product.images[0].scale
                          ? `scale(${product.images[0].scale})`
                          : undefined,
                        transformOrigin: product.images[0].transformOrigin || 'center center',
                      }}
                    />
                  </div>
                </button>
                <div className="p-4 flex flex-col gap-3 flex-1 justify-between">
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] uppercase tracking-wider text-[#252525]/65">
                        {product.category}
                      </span>
                      <div className="flex items-center gap-1">
                        {product.colors.map((c) => (
                          <button
                            key={c.name}
                            type="button"
                            aria-label={`Select ${c.name} for ${product.name}`}
                            onClick={() =>
                              setBestSellerColors((prev) => ({ ...prev, [product.id]: c }))
                            }
                            className={`w-3 h-3 rounded-full cursor-pointer ${
                              activeColor.name === c.name ? 'ring-1 ring-offset-1 ring-[#151515]' : ''
                            }`}
                            style={{ backgroundColor: c.hex }}
                          />
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="mt-1 text-left font-semibold text-sm text-[#151515] hover:text-[#641F2C] cursor-pointer"
                    >
                      {product.name}
                    </button>
                    <p className="text-sm font-mono tabular-nums text-[#252525] mt-1">
                      {formatUZS(product.priceUZS)}
                    </p>
                  </div>

                  <div className="space-y-2">
                    <div className="flex items-center gap-1">
                      {product.sizes.map((sz) => {
                        const out = (product.stockBySize[sz] ?? 0) <= 0;
                        return (
                          <button
                            key={sz}
                            type="button"
                            disabled={out}
                            onClick={() =>
                              setBestSellerSizes((prev) => ({ ...prev, [product.id]: sz }))
                            }
                            className={`flex-1 py-1 text-[11px] font-mono border transition-colors ${
                              out
                                ? 'border-[#151515]/10 text-[#252525]/30 line-through cursor-not-allowed'
                                : activeSize === sz
                                ? 'border-[#151515] bg-[#151515] text-[#F4F1EA] cursor-pointer'
                                : 'border-[#151515]/20 text-[#252525] hover:border-[#151515] cursor-pointer'
                            }`}
                          >
                            {sz}
                          </button>
                        );
                      })}
                    </div>

                    <button
                      type="button"
                      disabled={stockForSize <= 0}
                      onClick={() => {
                        onQuickAdd(product, activeColor, activeSize);
                        setBestSellerAdded(product.id);
                        window.setTimeout(() => setBestSellerAdded(null), 1500);
                      }}
                      className="w-full py-2.5 bg-[#151515] text-[#F4F1EA] hover:bg-[#641F2C] disabled:opacity-40 text-xs tracking-[0.14em] uppercase font-medium transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      {bestSellerAdded === product.id ? (
                        <>
                          <Check className="w-3.5 h-3.5" />
                          <span>Added ({activeSize})</span>
                        </>
                      ) : (
                        <span>Add to Bag · {activeSize}</span>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* H. INSTAGRAM / SOCIAL GALLERY */}
      <section className="bg-[#E9E2D5]/50 py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="font-editorial text-3xl sm:text-4xl text-[#151515] font-semibold">
                STYLE BEYOND BORDERS.
              </h2>
              <p className="text-sm text-[#252525]/75 mt-1">
                Community styling in Uzbekistan and across international streets.
              </p>
            </div>
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs font-semibold tracking-[0.16em] uppercase text-[#641F2C] border-b border-[#641F2C] pb-1 self-start sm:self-auto"
            >
              Follow {settings.instagramHandle}
            </a>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3">
            {socialGallery.map((tile, idx) => (
              <a
                key={idx}
                href={settings.instagramUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="group relative aspect-[3/4] overflow-hidden bg-[#151515]"
              >
                <ResilientImage
                  src={tile.image}
                  alt={tile.caption}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                  style={{ objectPosition: tile.position }}
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/35 transition-colors flex items-end p-3 opacity-0 group-hover:opacity-100">
                  <span className="text-[11px] text-[#F4F1EA] leading-tight">
                    {tile.caption}
                  </span>
                </div>
              </a>
            ))}
          </div>
        </div>
      </section>

      {/* I. NEWSLETTER */}
      <section className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center">
        <h2 className="font-editorial text-3xl sm:text-4xl text-[#151515] font-semibold">
          BE THE FIRST TO KNOW.
        </h2>
        <p className="mt-3 text-sm sm:text-base text-[#252525]/80 max-w-lg mx-auto">
          Get early access to new collections, exclusive releases, and special offers.
        </p>

        <form
          onSubmit={handleNewsletterSubmit}
          className="mt-8 flex flex-col sm:flex-row gap-3 max-w-md mx-auto"
        >
          <label htmlFor="newsletter-email" className="sr-only">
            Email address
          </label>
          <input
            id="newsletter-email"
            type="email"
            required
            value={newsletterEmail}
            onChange={(e) => setNewsletterEmail(e.target.value)}
            placeholder="Enter your email address"
            className="flex-1 px-4 py-3 bg-transparent border border-[#151515]/30 text-sm text-[#151515] placeholder:text-[#252525]/50 focus:outline-none focus:border-[#151515]"
          />
          <button
            type="submit"
            disabled={newsletterStatus.type === 'loading'}
            className="px-7 py-3 bg-[#151515] text-[#F4F1EA] hover:bg-[#641F2C] text-xs font-semibold tracking-[0.16em] uppercase transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {newsletterStatus.type === 'loading' ? 'Joining...' : 'Subscribe'}
          </button>
        </form>

        {newsletterStatus.type === 'success' && (
          <p className="mt-3 text-xs text-[#172B24] font-medium">{newsletterStatus.message}</p>
        )}
        {newsletterStatus.type === 'error' && (
          <p className="mt-3 text-xs text-[#641F2C] font-medium">{newsletterStatus.message}</p>
        )}
      </section>
    </div>
  );
}
