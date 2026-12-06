import type { ClothingSize, Product, ProductColorOption, SiteSettings } from '../types';
import { IkatDivider, ResilientImage } from './GeometricMark';
import { ProductCard } from './ProductCard';
import type { AppRoute } from './Navbar';

export function AboutUsPage({
  settings,
  onNavigate,
}: {
  settings: SiteSettings;
  onNavigate: (route: AppRoute) => void;
}) {
  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 sm:py-20 space-y-20">
      <div className="max-w-3xl space-y-5">
        <p className="text-xs uppercase tracking-[0.2em] text-[#641F2C] font-semibold">
          Our Story · {settings.brandName}
        </p>
        <h1 className="font-editorial text-4xl sm:text-6xl text-[#151515] font-semibold leading-[1.04]">
          {settings.storyHeadline}
        </h1>
        <p className="text-base sm:text-lg text-[#252525]/85 leading-relaxed">
          {settings.storyParagraph1}
        </p>
        <p className="text-base sm:text-lg text-[#252525]/85 leading-relaxed">
          {settings.storyParagraph2}
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
        <div className="lg:col-span-7 aspect-[16/9] bg-[#E9E2D5] overflow-hidden">
          <ResilientImage
            src={settings.heroBannerImage}
            alt="NAQSH editorial campaign models in architectural gallery"
            className="w-full h-full object-cover"
          />
        </div>
        <div className="lg:col-span-5 bg-[#E9E2D5]/55 p-8 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <h2 className="font-editorial text-3xl text-[#151515] font-semibold">
              THE LANGUAGE OF IKAT & GIRIH
            </h2>
            <p className="text-sm text-[#252525]/85 leading-relaxed">
              From the geometric brickwork of Samarkand and Bukhara to the hand-dyed abrbandi looms of Margilan, Uzbek visual craft carries centuries of mathematical rhythm. We translate those proportions into subtle tonal embroidery, custom jacquard pocket tapes, and heavyweight structured fits.
            </p>
          </div>
          <button
            type="button"
            onClick={() => onNavigate('shop')}
            className="self-start px-6 py-3 bg-[#151515] text-[#F4F1EA] hover:bg-[#641F2C] text-xs uppercase tracking-[0.16em] font-semibold transition-colors cursor-pointer"
          >
            Explore the Collection
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-[#151515]/15">
        <div className="space-y-2">
          <h3 className="text-xs uppercase tracking-[0.16em] font-semibold text-[#641F2C]">
            01. Uzbek Cotton Sourcing
          </h3>
          <p className="text-sm text-[#252525]/80 leading-relaxed">
            Long-staple combed Uzbek cotton knitted into 290gsm jersey and 480gsm French terry for enduring structure.
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="text-xs uppercase tracking-[0.16em] font-semibold text-[#641F2C]">
            02. Architectural Oversize
          </h3>
          <p className="text-sm text-[#252525]/80 leading-relaxed">
            Unisex dropped-shoulder proportions and wide-leg tailoring designed for effortless layering across seasons.
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="text-xs uppercase tracking-[0.16em] font-semibold text-[#641F2C]">
            03. Measured Production
          </h3>
          <p className="text-sm text-[#252525]/80 leading-relaxed">
            Small-batch seasonal capsules ensuring consistent stitching precision, colorfast dye baths, and tactile heritage trims.
          </p>
        </div>
      </div>
    </div>
  );
}

export function CollectionsPage({
  products,
  wishlist,
  onSelectProduct,
  onToggleWishlist,
  onQuickAdd,
}: {
  products: Product[];
  wishlist: string[];
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product, color: ProductColorOption, size: ClothingSize) => void;
}) {
  const newArrivals = products.filter((p) => p.isNew);
  const signatureIcons = products.filter((p) => p.isBestSeller);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14 space-y-16">
      <div className="border-b border-[#151515]/15 pb-8">
        <p className="text-xs uppercase tracking-[0.18em] text-[#641F2C] font-semibold">
          Curated Capsules
        </p>
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#151515] font-semibold mt-1">
          SEASONAL COLLECTIONS
        </h1>
        <p className="text-sm sm:text-base text-[#252525]/80 mt-2 max-w-2xl">
          Editorial capsules pairing architectural streetwear silhouettes with Uzbek ikat and geometric motifs.
        </p>
      </div>

      <section className="space-y-8">
        <div>
          <h2 className="font-editorial text-3xl text-[#151515] font-semibold">
            CAPSULE I · AUTUMN / WINTER HERITAGE DROP
          </h2>
          <IkatDivider />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {newArrivals.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              isWishlisted={wishlist.includes(p.id)}
              onSelectProduct={onSelectProduct}
              onToggleWishlist={onToggleWishlist}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      </section>

      <section className="space-y-8">
        <div>
          <h2 className="font-editorial text-3xl text-[#151515] font-semibold">
            CAPSULE II · ATELIER SIGNATURES
          </h2>
          <IkatDivider />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
          {signatureIcons.map((p) => (
            <ProductCard
              key={p.id}
              product={p}
              isWishlisted={wishlist.includes(p.id)}
              onSelectProduct={onSelectProduct}
              onToggleWishlist={onToggleWishlist}
              onQuickAdd={onQuickAdd}
            />
          ))}
        </div>
      </section>
    </div>
  );
}
