import { Minus, Plus, Trash2, X } from 'lucide-react';
import type {
  CartItem,
  ClothingSize,
  Product,
  ProductColorOption,
  SiteSettings,
} from '../types';
import { calculateSubtotal, formatUZS } from '../utils/commerce';
import { ResilientImage } from './GeometricMark';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  products: Product[];
  settings: SiteSettings;
  onClose: () => void;
  onUpdateQuantity: (index: number, nextQuantity: number) => void;
  onUpdateVariant: (
    index: number,
    updates: { size?: ClothingSize; color?: ProductColorOption }
  ) => void;
  onRemoveItem: (index: number) => void;
  onCheckout: () => void;
}

export function CartDrawer({
  open,
  items,
  products,
  settings,
  onClose,
  onUpdateQuantity,
  onUpdateVariant,
  onRemoveItem,
  onCheckout,
}: CartDrawerProps) {
  if (!open) return null;

  const subtotalUZS = calculateSubtotal(items);
  const standardDeliveryFee =
    items.length === 0 ? 0 : settings.deliveryMethods[0]?.feeUZS ?? 35000;
  const estimatedTotal = subtotalUZS + standardDeliveryFee;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-md bg-[#F4F1EA] h-full flex flex-col border-l border-[#151515]/15">
        {/* Header */}
        <div className="px-6 py-5 border-b border-[#151515]/15 flex items-center justify-between">
          <div>
            <h2 className="font-editorial text-2xl font-semibold text-[#151515]">
              SHOPPING BAG
            </h2>
            <p className="text-xs text-[#252525]/70 font-mono tabular-nums">
              {items.reduce((s, i) => s + i.quantity, 0)} items
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="p-2 text-[#151515] hover:text-[#641F2C] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto px-6 py-5 divide-y divide-[#151515]/10">
          {items.length === 0 ? (
            <div className="py-20 text-center space-y-3">
              <p className="font-editorial text-2xl text-[#151515]">Your bag is empty.</p>
              <p className="text-xs text-[#252525]/70">
                Explore the collection to add oversized heritage silhouettes.
              </p>
            </div>
          ) : (
            items.map((item, idx) => {
              const product = products.find((p) => p.id === item.productId);
              const availableSizes = product?.sizes || ['XS', 'S', 'M', 'L', 'XL', 'XXL'];
              const availableColors = product?.colors || [item.color];

              return (
                <div
                  key={`${item.productId}-${item.size}-${item.color.name}-${idx}`}
                  className="py-5 first:pt-0 flex gap-4"
                >
                  <div className="w-20 h-24 bg-[#E9E2D5] shrink-0 overflow-hidden">
                    <ResilientImage
                      src={item.image}
                      alt={item.name}
                      className="w-full h-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-2">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-sm font-semibold text-[#151515] leading-snug">
                        {item.name}
                      </h3>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(idx)}
                        aria-label={`Remove ${item.name}`}
                        className="text-[#252525]/60 hover:text-[#641F2C] p-1 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>

                    {/* Editable Size & Color inside Cart */}
                    <div className="flex flex-wrap items-center gap-2 text-xs">
                      <label className="sr-only" htmlFor={`cart-size-${idx}`}>
                        Size for {item.name}
                      </label>
                      <select
                        id={`cart-size-${idx}`}
                        value={item.size}
                        onChange={(e) =>
                          onUpdateVariant(idx, { size: e.target.value as ClothingSize })
                        }
                        className="px-2 py-1 border border-[#151515]/20 bg-[#F4F1EA] font-mono text-[11px]"
                      >
                        {availableSizes.map((sz) => (
                          <option key={sz} value={sz}>
                            Size: {sz}
                          </option>
                        ))}
                      </select>

                      <label className="sr-only" htmlFor={`cart-color-${idx}`}>
                        Color for {item.name}
                      </label>
                      <select
                        id={`cart-color-${idx}`}
                        value={item.color.name}
                        onChange={(e) => {
                          const found = availableColors.find((c) => c.name === e.target.value);
                          if (found) onUpdateVariant(idx, { color: found });
                        }}
                        className="px-2 py-1 border border-[#151515]/20 bg-[#F4F1EA] text-[11px]"
                      >
                        {availableColors.map((col) => (
                          <option key={col.name} value={col.name}>
                            {col.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div className="flex items-center justify-between pt-1">
                      <div className="flex items-center border border-[#151515]/20">
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(idx, item.quantity - 1)}
                          aria-label={`Decrease quantity for ${item.name}`}
                          className="p-1.5 hover:bg-[#E9E2D5] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="px-2.5 text-xs font-mono tabular-nums">
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQuantity(idx, item.quantity + 1)}
                          aria-label={`Increase quantity for ${item.name}`}
                          className="p-1.5 hover:bg-[#E9E2D5] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>

                      <span className="text-sm font-mono tabular-nums font-medium text-[#151515]">
                        {formatUZS(item.priceUZS * item.quantity)}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Summary & Checkout */}
        {items.length > 0 && (
          <div className="p-6 border-t border-[#151515]/15 bg-[#E9E2D5]/45 space-y-4">
            <div className="space-y-2 text-xs">
              <div className="flex justify-between text-[#252525]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums">{formatUZS(subtotalUZS)}</span>
              </div>
              <div className="flex justify-between text-[#252525]/75">
                <span>Estimated Delivery (Standard)</span>
                <span className="font-mono tabular-nums">{formatUZS(standardDeliveryFee)}</span>
              </div>
              <div className="flex justify-between text-sm font-semibold text-[#151515] pt-2 border-t border-[#151515]/15">
                <span>Estimated Total</span>
                <span className="font-mono tabular-nums">{formatUZS(estimatedTotal)}</span>
              </div>
            </div>

            <button
              type="button"
              onClick={onCheckout}
              className="w-full py-3.5 bg-[#151515] text-[#F4F1EA] hover:bg-[#641F2C] text-xs font-semibold tracking-[0.18em] uppercase transition-colors cursor-pointer"
            >
              Checkout
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
