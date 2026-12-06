import { useState } from 'react';
import { ArrowLeft, Check, Heart, Minus, Plus, Ruler, X } from 'lucide-react';
import type {
  ClothingSize,
  Product,
  ProductColorOption,
  SiteSettings,
} from '../types';
import { formatUZS } from '../utils/commerce';
import { ResilientImage } from './GeometricMark';
import { ProductCard } from './ProductCard';

interface ProductDetailPageProps {
  product: Product;
  relatedProducts: Product[];
  settings: SiteSettings;
  isWishlisted: boolean;
  wishlist: string[];
  onBack: () => void;
  onSelectProduct: (product: Product) => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (
    product: Product,
    color: ProductColorOption,
    size: ClothingSize,
    quantity: number
  ) => void;
  onBuyNow: (
    product: Product,
    color: ProductColorOption,
    size: ClothingSize,
    quantity: number
  ) => void;
}

export function ProductDetailPage({
  product,
  relatedProducts,
  settings,
  isWishlisted,
  wishlist,
  onBack,
  onSelectProduct,
  onToggleWishlist,
  onAddToCart,
  onBuyNow,
}: ProductDetailPageProps) {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [selectedColor, setSelectedColor] = useState<ProductColorOption | null>(null);
  const [selectedSize, setSelectedSize] = useState<ClothingSize | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [addedFeedback, setAddedFeedback] = useState(false);
  const [sizeGuideOpen, setSizeGuideOpen] = useState(false);

  const activeImage = product.images[activeImageIdx] || product.images[0];

  const handleValidateSelection = (): boolean => {
    if (!selectedColor) {
      setValidationError('Please select a color before adding to your bag.');
      return false;
    }
    if (!selectedSize) {
      setValidationError('Please select a size (XS–XXL) before adding to your bag.');
      return false;
    }
    const available = product.stockBySize[selectedSize] ?? 0;
    if (available < quantity) {
      setValidationError(`Only ${available} units available in size ${selectedSize}.`);
      return false;
    }
    setValidationError(null);
    return true;
  };

  const handleAdd = () => {
    if (!handleValidateSelection() || !selectedColor || !selectedSize) return;
    onAddToCart(product, selectedColor, selectedSize, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 2600);
  };

  const handleBuyNowClick = () => {
    if (!handleValidateSelection() || !selectedColor || !selectedSize) return;
    onBuyNow(product, selectedColor, selectedSize, quantity);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
      <button
        type="button"
        onClick={onBack}
        className="inline-flex items-center gap-2 text-xs uppercase tracking-[0.14em] text-[#252525] hover:text-[#641F2C] mb-8 cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Back to Shop</span>
      </button>

      {/* Main Split: Sticky Gallery Left / Purchase Module Right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14 items-start">
        {/* Image Gallery */}
        <div className="lg:col-span-7 space-y-4">
          <div
            className={`aspect-[4/3] w-full overflow-hidden ${
              activeImage.fit === 'contain' ? 'bg-[#9D9894]' : 'bg-[#E9E2D5]'
            }`}
          >
            <ResilientImage
              src={activeImage.url}
              alt={`${product.name} — ${activeImage.label}`}
              className={`w-full h-full ${
                activeImage.fit === 'contain' ? 'object-contain p-3' : 'object-cover'
              }`}
              style={{
                objectPosition: activeImage.objectPosition || 'center center',
                transform: activeImage.scale ? `scale(${activeImage.scale})` : undefined,
                transformOrigin: activeImage.transformOrigin || 'center center',
              }}
            />
          </div>

          <div className="grid grid-cols-4 gap-3">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setActiveImageIdx(idx)}
                className={`group relative aspect-[4/3] overflow-hidden border transition-colors cursor-pointer ${
                  img.fit === 'contain' ? 'bg-[#9D9894]' : 'bg-[#E9E2D5]'
                } ${
                  activeImageIdx === idx
                    ? 'border-[#151515] ring-1 ring-[#151515]'
                    : 'border-transparent opacity-75 hover:opacity-100'
                }`}
              >
                <ResilientImage
                  src={img.url}
                  alt={`${product.name} angle ${img.label}`}
                  className={`w-full h-full ${
                    img.fit === 'contain' ? 'object-contain p-1.5' : 'object-cover'
                  }`}
                  style={{
                    objectPosition: img.objectPosition || 'center center',
                    transform: img.scale ? `scale(${img.scale})` : undefined,
                    transformOrigin: img.transformOrigin || 'center center',
                  }}
                />
                <span className="absolute bottom-1.5 left-1.5 text-[10px] uppercase tracking-wider bg-[#F4F1EA]/90 px-1.5 py-0.5 text-[#151515]">
                  {img.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Contiguous Purchase Module */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-6">
          <div className="space-y-2 border-b border-[#151515]/15 pb-5">
            <div className="flex items-center justify-between text-xs uppercase tracking-[0.14em] text-[#252525]/70">
              <span>
                {product.category}
                {product.isNew ? ' · New Release' : ''}
              </span>
              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className="inline-flex items-center gap-1.5 text-[#151515] hover:text-[#641F2C] cursor-pointer"
              >
                <Heart
                  className="w-4 h-4"
                  fill={isWishlisted ? '#641F2C' : 'none'}
                  stroke={isWishlisted ? '#641F2C' : 'currentColor'}
                />
                <span>{isWishlisted ? 'Saved' : 'Save'}</span>
              </button>
            </div>
            <h1 className="font-editorial text-3xl sm:text-4xl text-[#151515] font-semibold leading-tight">
              {product.name}
            </h1>
            <p className="text-xl font-mono tabular-nums text-[#151515] font-medium pt-1">
              {formatUZS(product.priceUZS)}
            </p>
          </div>

          <p className="text-sm sm:text-base text-[#252525]/85 leading-relaxed">
            {product.description}
          </p>
          <p className="text-xs tracking-wide text-[#252525]/70">{product.fabricDetails}</p>

          {/* Mandatory Color Selection */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.14em] font-semibold text-[#151515]">
                Color {selectedColor ? `— ${selectedColor.name}` : '(Required)'}
              </span>
            </div>
            <div className="flex flex-wrap gap-2.5">
              {product.colors.map((color) => {
                const active = selectedColor?.name === color.name;
                return (
                  <button
                    key={color.name}
                    type="button"
                    onClick={() => {
                      setSelectedColor(color);
                      setValidationError(null);
                    }}
                    className={`flex items-center gap-2 px-3.5 py-2 border text-xs transition-colors cursor-pointer ${
                      active
                        ? 'border-[#151515] bg-[#151515] text-[#F4F1EA]'
                        : 'border-[#151515]/25 text-[#151515] hover:border-[#151515]'
                    }`}
                  >
                    <span
                      className="w-3 h-3 rounded-full border border-white/30"
                      style={{ backgroundColor: color.hex }}
                    />
                    <span>{color.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Mandatory Size Selection */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-[0.14em] font-semibold text-[#151515]">
                Size {selectedSize ? `— ${selectedSize}` : '(Required)'}
              </span>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(true)}
                className="inline-flex items-center gap-1 text-[#641F2C] hover:underline font-medium cursor-pointer"
              >
                <Ruler className="w-3.5 h-3.5" />
                <span>Size Guide</span>
              </button>
            </div>
            <div className="grid grid-cols-6 gap-2">
              {product.sizes.map((size) => {
                const stock = product.stockBySize[size] ?? 0;
                const out = stock <= 0;
                const active = selectedSize === size;
                return (
                  <button
                    key={size}
                    type="button"
                    disabled={out}
                    onClick={() => {
                      setSelectedSize(size);
                      setValidationError(null);
                      if (quantity > stock) setQuantity(Math.max(1, stock));
                    }}
                    className={`py-2.5 text-xs font-mono border transition-colors ${
                      out
                        ? 'border-[#151515]/10 text-[#252525]/30 line-through cursor-not-allowed'
                        : active
                        ? 'border-[#151515] bg-[#151515] text-[#F4F1EA] cursor-pointer'
                        : 'border-[#151515]/25 text-[#151515] hover:border-[#151515] cursor-pointer'
                    }`}
                  >
                    {size}
                  </button>
                );
              })}
            </div>
            {selectedSize && (
              <p className="text-xs text-[#172B24] font-medium">
                {product.stockBySize[selectedSize]} units ready for dispatch in {selectedSize}
              </p>
            )}
          </div>

          {/* Quantity & Actions */}
          <div className="space-y-3 pt-2">
            <div className="flex items-center gap-3">
              <div className="flex items-center border border-[#151515]/25 h-12">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Decrease quantity"
                  className="px-3.5 h-full text-[#151515] hover:bg-[#E9E2D5] cursor-pointer"
                >
                  <Minus className="w-3.5 h-3.5" />
                </button>
                <span className="px-4 text-sm font-mono tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                  aria-label="Increase quantity"
                  className="px-3.5 h-full text-[#151515] hover:bg-[#E9E2D5] cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" />
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className="flex-1 h-12 bg-[#151515] text-[#F4F1EA] hover:bg-[#641F2C] text-xs font-semibold tracking-[0.16em] uppercase transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Shopping Bag</span>
                  </>
                ) : (
                  <span>Add to Cart</span>
                )}
              </button>
            </div>

            <button
              type="button"
              onClick={handleBuyNowClick}
              className="w-full h-12 border border-[#151515] text-[#151515] hover:bg-[#151515] hover:text-[#F4F1EA] text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer"
            >
              Buy Now
            </button>

            {validationError && (
              <p role="alert" className="text-xs text-[#641F2C] font-medium pt-1">
                {validationError}
              </p>
            )}
          </div>

          {/* Delivery & Returns Accordion-Style Info */}
          <div className="border-t border-[#151515]/15 pt-5 space-y-4 text-xs text-[#252525]/80">
            <div>
              <h3 className="uppercase tracking-[0.14em] font-semibold text-[#151515] mb-1">
                Delivery Across Uzbekistan
              </h3>
              <p>
                {settings.deliveryMethods.map((m) => `${m.label}: ${formatUZS(m.feeUZS)} (${m.eta})`).join(' · ')}
              </p>
            </div>
            <div>
              <h3 className="uppercase tracking-[0.14em] font-semibold text-[#151515] mb-1">
                Returns & Exchanges
              </h3>
              <p>
                14-day complimentary size exchange or return on unworn pieces with original woven tags intact.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Related Products */}
      {relatedProducts.length > 0 && (
        <section className="mt-20 pt-14 border-t border-[#151515]/15">
          <h2 className="font-editorial text-3xl text-[#151515] font-semibold mb-8">
            COMPLETE THE SILHOUETTE
          </h2>
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {relatedProducts.slice(0, 4).map((rel) => (
              <ProductCard
                key={rel.id}
                product={rel}
                isWishlisted={wishlist.includes(rel.id)}
                onSelectProduct={(p) => {
                  setActiveImageIdx(0);
                  setSelectedColor(null);
                  setSelectedSize(null);
                  onSelectProduct(p);
                }}
                onToggleWishlist={onToggleWishlist}
                onQuickAdd={(p, c, s) => onAddToCart(p, c, s, 1)}
              />
            ))}
          </div>
        </section>
      )}

      {/* Size Guide Modal */}
      {sizeGuideOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Oversized Streetwear Size Guide"
          className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4"
        >
          <div className="bg-[#F4F1EA] max-w-lg w-full p-6 border border-[#151515]/20 space-y-4">
            <div className="flex items-center justify-between border-b border-[#151515]/15 pb-3">
              <h3 className="font-editorial text-2xl font-semibold text-[#151515]">
                Oversized Unisex Size Guide (cm)
              </h3>
              <button
                type="button"
                onClick={() => setSizeGuideOpen(false)}
                aria-label="Close size guide"
                className="p-1 text-[#252525] hover:text-[#151515]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs text-[#252525]/80">
              All NAQSH tops are cut in a relaxed architectural boxy fit. Take your usual size for the intended oversized drape, or size down once for a closer fit.
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#151515]/20 uppercase tracking-wider text-[#252525]">
                    <th className="py-2">Size</th>
                    <th className="py-2">Chest</th>
                    <th className="py-2">Length</th>
                    <th className="py-2">Shoulder</th>
                  </tr>
                </thead>
                <tbody className="font-mono tabular-nums divide-y divide-[#151515]/10">
                  <tr><td className="py-2 font-semibold">XS</td><td>114</td><td>68</td><td>54</td></tr>
                  <tr><td className="py-2 font-semibold">S</td><td>118</td><td>70</td><td>56</td></tr>
                  <tr><td className="py-2 font-semibold">M</td><td>124</td><td>73</td><td>58</td></tr>
                  <tr><td className="py-2 font-semibold">L</td><td>130</td><td>75</td><td>60</td></tr>
                  <tr><td className="py-2 font-semibold">XL</td><td>136</td><td>78</td><td>62</td></tr>
                  <tr><td className="py-2 font-semibold">XXL</td><td>142</td><td>80</td><td>64</td></tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
