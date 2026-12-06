import { useMemo, useState } from 'react';
import { Search, SlidersHorizontal, X } from 'lucide-react';
import type {
  ClothingSize,
  Product,
  ProductCategory,
  ProductColorOption,
} from '../types';
import {
  ALL_SIZES,
  PRODUCT_CATEGORIES,
  filterAndSortProducts,
  formatUZS,
} from '../utils/commerce';
import { ProductCard } from './ProductCard';

interface ShopPageProps {
  products: Product[];
  wishlist: string[];
  initialCategory?: ProductCategory | 'ALL';
  initialSearch?: string;
  title?: string;
  subtitle?: string;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product, color: ProductColorOption, size: ClothingSize) => void;
}

export function ShopPage({
  products,
  wishlist,
  initialCategory = 'ALL',
  initialSearch = '',
  title = 'THE SHOP',
  subtitle = 'Explore contemporary Uzbek-heritage silhouettes crafted in heavyweight cotton, French terry, and selvedge denim.',
  onSelectProduct,
  onToggleWishlist,
  onQuickAdd,
}: ShopPageProps) {
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState<ProductCategory | 'ALL'>(initialCategory);
  const [selectedSize, setSelectedSize] = useState<ClothingSize | 'ALL'>('ALL');
  const [selectedColor, setSelectedColor] = useState<string>('ALL');
  const [maxPrice, setMaxPrice] = useState<number>(2000000);
  const [sortBy, setSortBy] = useState<'newest' | 'price_asc' | 'price_desc' | 'popular'>('newest');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const availableColors = useMemo(() => {
    const seen: Record<string, string> = {};
    for (const p of products) {
      for (const c of p.colors) {
        if (!seen[c.name]) seen[c.name] = c.hex;
      }
    }
    return Object.entries(seen).map(([name, hex]) => ({ name, hex }));
  }, [products]);

  const filteredProducts = useMemo(
    () =>
      filterAndSortProducts(products, {
        search,
        category,
        size: selectedSize,
        color: selectedColor,
        maxPriceUZS: maxPrice < 2000000 ? maxPrice : null,
        sortBy,
      }),
    [products, search, category, selectedSize, selectedColor, maxPrice, sortBy]
  );

  const hasActiveFilters =
    Boolean(search.trim()) ||
    category !== 'ALL' ||
    selectedSize !== 'ALL' ||
    selectedColor !== 'ALL' ||
    maxPrice < 2000000;

  const resetFilters = () => {
    setSearch('');
    setCategory('ALL');
    setSelectedSize('ALL');
    setSelectedColor('ALL');
    setMaxPrice(2000000);
    setSortBy('newest');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      {/* Header */}
      <div className="border-b border-[#151515]/15 pb-8 mb-8 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div className="max-w-xl">
          <h1 className="font-editorial text-4xl sm:text-5xl text-[#151515] font-semibold tracking-tight">
            {title}
          </h1>
          <p className="mt-2 text-sm sm:text-base text-[#252525]/80">{subtitle}</p>
        </div>
        <div className="text-xs font-mono tabular-nums uppercase tracking-wider text-[#252525]/70">
          {filteredProducts.length} {filteredProducts.length === 1 ? 'Piece' : 'Pieces'} Available
        </div>
      </div>

      {/* Category Tabs + Search + Sort */}
      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4 mb-6">
        <div className="flex flex-wrap items-center gap-1.5" role="group" aria-label="Category filter">
          <button
            type="button"
            onClick={() => setCategory('ALL')}
            className={`px-3 py-2 text-xs tracking-[0.12em] uppercase font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              category === 'ALL'
                ? 'bg-[#151515] text-[#F4F1EA]'
                : 'bg-[#E9E2D5]/70 text-[#252525] hover:bg-[#E9E2D5]'
            }`}
          >
            All
          </button>
          {PRODUCT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`px-3 py-2 text-xs tracking-[0.12em] uppercase font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                category === cat
                  ? 'bg-[#151515] text-[#F4F1EA]'
                  : 'bg-[#E9E2D5]/70 text-[#252525] hover:bg-[#E9E2D5]'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 shrink-0">
          <div className="relative flex-1 sm:w-52">
            <label htmlFor="shop-search" className="sr-only">
              Search products
            </label>
            <Search className="w-4 h-4 text-[#252525]/50 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              id="shop-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search pieces..."
              className="w-full pl-9 pr-3 py-2 border border-[#151515]/20 bg-transparent text-xs text-[#151515] placeholder:text-[#252525]/50 focus:outline-none focus:border-[#151515]"
            />
          </div>

          <label htmlFor="shop-sort" className="sr-only">
            Sort products
          </label>
          <select
            id="shop-sort"
            value={sortBy}
            onChange={(e) =>
              setSortBy(e.target.value as 'newest' | 'price_asc' | 'price_desc' | 'popular')
            }
            className="px-3 py-2 border border-[#151515]/20 bg-[#F4F1EA] text-xs uppercase tracking-wider text-[#151515] focus:outline-none focus:border-[#151515] whitespace-nowrap shrink-0"
          >
            <option value="newest">Sort: Newest</option>
            <option value="popular">Sort: Most Popular</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
          </select>

          <button
            type="button"
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="px-3.5 py-2 border border-[#151515]/25 text-xs uppercase tracking-wider text-[#151515] flex items-center gap-1.5 hover:border-[#151515] whitespace-nowrap shrink-0 cursor-pointer"
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            <span>Filters</span>
          </button>
        </div>
      </div>

      {/* Expandable Filter Panel (Size, Color, Price) */}
      {mobileFiltersOpen && (
        <div className="mb-8 p-5 border border-[#151515]/15 bg-[#E9E2D5]/35 grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Size Filter */}
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[#252525] mb-2.5">
              Size
            </p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => setSelectedSize('ALL')}
                className={`px-3 py-1.5 text-xs font-mono border cursor-pointer ${
                  selectedSize === 'ALL'
                    ? 'bg-[#151515] text-[#F4F1EA] border-[#151515]'
                    : 'border-[#151515]/20 text-[#252525]'
                }`}
              >
                ALL
              </button>
              {ALL_SIZES.map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setSelectedSize(sz)}
                  className={`px-3 py-1.5 text-xs font-mono border cursor-pointer ${
                    selectedSize === sz
                      ? 'bg-[#151515] text-[#F4F1EA] border-[#151515]'
                      : 'border-[#151515]/20 text-[#252525]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {/* Color Filter */}
          <div>
            <p className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[#252525] mb-2.5">
              Colorway
            </p>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedColor('ALL')}
                className={`px-2.5 py-1 text-xs border cursor-pointer ${
                  selectedColor === 'ALL'
                    ? 'bg-[#151515] text-[#F4F1EA] border-[#151515]'
                    : 'border-[#151515]/20 text-[#252525]'
                }`}
              >
                All
              </button>
              {availableColors.map((col) => (
                <button
                  key={col.name}
                  type="button"
                  onClick={() => setSelectedColor(col.name)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 text-xs border cursor-pointer ${
                    selectedColor === col.name
                      ? 'bg-[#151515] text-[#F4F1EA] border-[#151515]'
                      : 'border-[#151515]/20 text-[#252525]'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/15"
                    style={{ backgroundColor: col.hex }}
                  />
                  <span>{col.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Price Filter */}
          <div>
            <div className="flex items-center justify-between mb-2.5">
              <label
                htmlFor="max-price-range"
                className="text-[11px] uppercase tracking-[0.14em] font-semibold text-[#252525]"
              >
                Max Price
              </label>
              <span className="text-xs font-mono tabular-nums text-[#641F2C] font-medium">
                {maxPrice >= 2000000 ? 'Any Price' : formatUZS(maxPrice)}
              </span>
            </div>
            <input
              id="max-price-range"
              type="range"
              min={350000}
              max={2000000}
              step={50000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(Number(e.target.value))}
              className="w-full accent-[#641F2C]"
            />
          </div>
        </div>
      )}

      {hasActiveFilters && (
        <div className="mb-6 flex items-center gap-3 text-xs">
          <button
            type="button"
            onClick={resetFilters}
            className="inline-flex items-center gap-1 text-[#641F2C] hover:underline font-medium cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
            <span>Clear all filters</span>
          </button>
        </div>
      )}

      {/* Product Grid: 2 columns mobile, 3–4 columns desktop */}
      {filteredProducts.length === 0 ? (
        <div className="py-20 text-center border border-[#151515]/10 bg-[#E9E2D5]/25">
          <p className="font-editorial text-2xl text-[#151515]">No pieces match your selection.</p>
          <p className="text-sm text-[#252525]/70 mt-2">
            Try resetting your filters or searching another garment category.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-5 px-6 py-2.5 bg-[#151515] text-[#F4F1EA] text-xs uppercase tracking-[0.14em] font-medium cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-x-5 sm:gap-x-7 gap-y-10">
          {filteredProducts.map((product) => (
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
      )}
    </div>
  );
}
