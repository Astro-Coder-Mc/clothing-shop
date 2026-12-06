import { useState } from 'react';
import { Heart, Plus } from 'lucide-react';
import type { ClothingSize, Product, ProductColorOption } from '../types';
import { formatUZS } from '../utils/commerce';
import { ResilientImage } from './GeometricMark';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onQuickAdd: (product: Product, color: ProductColorOption, size: ClothingSize) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onSelectProduct,
  onToggleWishlist,
  onQuickAdd,
}: ProductCardProps) {
  const [selectedColor, setSelectedColor] = useState<ProductColorOption>(product.colors[0]);
  const [sizePickerOpen, setSizePickerOpen] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [addedMessage, setAddedMessage] = useState(false);

  const primaryImage = product.images[0];
  const hoverImage = product.images[1] || product.images[0];
  const tagText = product.isNew ? 'New Arrival' : product.isBestSeller ? 'Best Seller' : null;

  const handleSizePick = (size: ClothingSize) => {
    const stock = product.stockBySize[size] ?? 0;
    if (stock <= 0) return;
    onQuickAdd(product, selectedColor, size);
    setSizePickerOpen(false);
    setAddedMessage(true);
    window.setTimeout(() => setAddedMessage(false), 1800);
  };

  const activeImage = hovered ? hoverImage : primaryImage;
  const isContain = activeImage.fit === 'contain';

  return (
    <article
      className="group flex flex-col"
      onMouseEnter={() => setHovered(true)}
      onMouseLeave={() => {
        setHovered(false);
        setSizePickerOpen(false);
      }}
    >
      {/* Image Container */}
      <div
        className={`relative aspect-[4/3] w-full overflow-hidden ${
          isContain ? 'bg-[#9D9894]' : 'bg-[#E9E2D5]'
        }`}
      >
        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          aria-label={`View ${product.name}`}
          className="block w-full h-full text-left cursor-pointer focus-visible:outline-2 focus-visible:outline-[#641F2C]"
        >
          <div className="w-full h-full transition-transform duration-500 ease-out group-hover:scale-[1.03]">
            <ResilientImage
              src={activeImage.url}
              alt={product.name}
              className={`w-full h-full ${isContain ? 'object-contain p-2' : 'object-cover'}`}
              style={{
                objectPosition: activeImage.objectPosition || 'center center',
                transform: activeImage.scale ? `scale(${activeImage.scale})` : undefined,
                transformOrigin: activeImage.transformOrigin || 'center center',
              }}
            />
          </div>
        </button>

        {/* Wishlist Action */}
        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={
            isWishlisted
              ? `Remove ${product.name} from wishlist`
              : `Add ${product.name} to wishlist`
          }
          className="absolute top-3 right-3 w-9 h-9 flex items-center justify-center bg-[#F4F1EA]/90 text-[#151515] hover:bg-[#151515] hover:text-[#F4F1EA] transition-colors cursor-pointer"
        >
          <Heart
            className="w-4 h-4"
            fill={isWishlisted ? '#641F2C' : 'none'}
            stroke={isWishlisted ? '#641F2C' : 'currentColor'}
          />
        </button>

        {/* Quick Add / Inline Size Picker (reveals on hover/focus on desktop) */}
        <div
          className={`absolute inset-x-3 bottom-3 transition-opacity duration-200 ${
            sizePickerOpen || addedMessage
              ? 'opacity-100'
              : 'opacity-100 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100'
          }`}
        >
          {sizePickerOpen ? (
            <div className="bg-[#F4F1EA]/95 backdrop-blur-sm p-2.5 border border-[#151515]/15">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] uppercase tracking-wider text-[#252525] font-medium">
                  Select Size · {selectedColor.name}
                </span>
                <button
                  type="button"
                  onClick={() => setSizePickerOpen(false)}
                  className="text-[11px] text-[#252525]/70 hover:text-[#151515]"
                >
                  Close
                </button>
              </div>
              <div className="grid grid-cols-6 gap-1">
                {product.sizes.map((size) => {
                  const stock = product.stockBySize[size] ?? 0;
                  const outOfStock = stock <= 0;
                  return (
                    <button
                      key={size}
                      type="button"
                      disabled={outOfStock}
                      onClick={() => handleSizePick(size)}
                      className={`py-1.5 text-[11px] font-mono tabular-nums transition-colors ${
                        outOfStock
                          ? 'bg-[#E9E2D5]/60 text-[#252525]/35 line-through cursor-not-allowed'
                          : 'bg-[#151515] text-[#F4F1EA] hover:bg-[#641F2C] cursor-pointer'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setSizePickerOpen(true)}
              className="w-full py-2 px-3 bg-[#F4F1EA]/95 hover:bg-[#151515] text-[#151515] hover:text-[#F4F1EA] text-xs font-medium tracking-[0.12em] uppercase flex items-center justify-center gap-1.5 transition-colors border border-[#151515]/10 cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>{addedMessage ? 'Added to Bag' : 'Quick Add'}</span>
            </button>
          )}
        </div>
      </div>

      {/* Product Metadata (Zero-Pill Clean Editorial) */}
      <div className="pt-3.5 flex flex-col gap-1.5">
        <div className="flex items-center justify-between gap-2 text-[11px] tracking-[0.1em] uppercase text-[#252525]/70">
          <span>
            {product.category}
            {tagText ? ` · ${tagText}` : ''}
          </span>
          {/* Color Swatches */}
          <div className="flex items-center gap-1.5" role="group" aria-label={`Colors for ${product.name}`}>
            {product.colors.map((color) => {
              const active = selectedColor.name === color.name;
              return (
                <button
                  key={color.name}
                  type="button"
                  onClick={() => setSelectedColor(color)}
                  aria-label={`Select color ${color.name}`}
                  aria-pressed={active}
                  title={color.name}
                  className={`w-3 h-3 rounded-full transition-transform cursor-pointer ${
                    active ? 'ring-1 ring-offset-2 ring-[#151515] scale-110' : 'opacity-75 hover:opacity-100'
                  }`}
                  style={{ backgroundColor: color.hex }}
                />
              );
            })}
          </div>
        </div>

        <button
          type="button"
          onClick={() => onSelectProduct(product)}
          className="text-left text-[15px] font-semibold text-[#151515] hover:text-[#641F2C] transition-colors leading-snug cursor-pointer"
        >
          {product.name}
        </button>

        <div className="text-[14px] font-mono tabular-nums text-[#252525]">
          {formatUZS(product.priceUZS)}
        </div>
      </div>
    </article>
  );
}
