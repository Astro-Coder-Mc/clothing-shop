import { useState } from 'react';
import { AlertCircle, CheckCircle2, CreditCard, ExternalLink, Truck } from 'lucide-react';
import type {
  CartItem,
  CustomerProfile,
  DeliveryMethodId,
  DiscountCode,
  Order,
  PaymentGatewayStatus,
  PaymentMethodId,
  SiteSettings,
} from '../types';
import {
  calculateOrderTotals,
  formatUZS,
  validateCheckoutInput,
} from '../utils/commerce';
import { storeApi } from '../api/client';
import { ResilientImage } from './GeometricMark';

interface CheckoutPageProps {
  items: CartItem[];
  settings: SiteSettings;
  paymentStatus: PaymentGatewayStatus;
  customer: CustomerProfile | null;
  customerToken: string | null;
  onOrderComplete: () => void;
  onContinueShopping: () => void;
}

export function CheckoutPage({
  items,
  settings,
  paymentStatus,
  customer,
  customerToken,
  onOrderComplete,
  onContinueShopping,
}: CheckoutPageProps) {
  const [customerName, setCustomerName] = useState(customer?.fullName || '');
  const [customerPhone, setCustomerPhone] = useState(customer?.phone || '+998 ');
  const [customerEmail, setCustomerEmail] = useState(customer?.email || '');
  const [regionId, setRegionId] = useState(settings.deliveryRegions[0]?.id || 'tashkent');
  const [address, setAddress] = useState(customer?.savedAddresses[0]?.address || '');
  const [deliveryInstructions, setDeliveryInstructions] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryMethodId>('home');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethodId>('cash_on_delivery');

  const [promoInput, setPromoInput] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState<DiscountCode | null>(null);
  const [promoError, setPromoError] = useState<string | null>(null);

  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [confirmedOrder, setConfirmedOrder] = useState<{
    order: Order;
    paymentInit: {
      gatewayConnected: boolean;
      redirectUrl: string | null;
      message: string;
      requiredCredentials?: string[];
    };
  } | null>(null);

  const totals = calculateOrderTotals({
    items,
    deliveryMethod,
    regionId,
    methods: settings.deliveryMethods,
    regions: settings.deliveryRegions,
    discount: appliedDiscount,
  });

  const handleApplyPromo = async () => {
    setPromoError(null);
    if (!promoInput.trim()) return;
    try {
      const res = await storeApi.validateDiscount(promoInput.trim(), totals.subtotalUZS);
      setAppliedDiscount(res.discount);
    } catch (err) {
      setAppliedDiscount(null);
      setPromoError(err instanceof Error ? err.message : 'Invalid promo code.');
    }
  };

  const handleDeliveryChange = (nextMethod: DeliveryMethodId) => {
    setDeliveryMethod(nextMethod);
    if (nextMethod === 'pickup' && paymentMethod === 'cash_on_delivery') {
      setPaymentMethod('cash_on_pickup');
    } else if (nextMethod !== 'pickup' && paymentMethod === 'cash_on_pickup') {
      setPaymentMethod('cash_on_delivery');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitError(null);

    const validation = validateCheckoutInput({
      customerName,
      customerPhone,
      customerEmail,
      regionId,
      address,
      deliveryMethod,
      paymentMethod,
      itemCount: items.length,
    });
    if (!validation.valid) {
      setFormErrors(validation.errors);
      return;
    }
    setFormErrors({});
    setSubmitting(true);

    try {
      const res = await storeApi.createOrder(
        {
          customerName,
          customerPhone,
          customerEmail,
          regionId,
          address,
          deliveryInstructions,
          deliveryMethod,
          paymentMethod,
          discountCode: appliedDiscount?.code,
          items: items.map((i) => ({
            productId: i.productId,
            size: i.size,
            colorName: i.color.name,
            quantity: i.quantity,
          })),
        },
        customerToken
      );
      setConfirmedOrder(res);
      onOrderComplete();
    } catch (err) {
      setSubmitError(err instanceof Error ? err.message : 'Failed to place order.');
    } finally {
      setSubmitting(false);
    }
  };

  // Order Confirmation State
  if (confirmedOrder) {
    const { order, paymentInit } = confirmedOrder;
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-16">
        <div className="border border-[#151515]/15 bg-[#E9E2D5]/40 p-6 sm:p-10 space-y-6">
          <div className="flex items-start gap-4">
            <CheckCircle2 className="w-8 h-8 text-[#172B24] shrink-0 mt-1" />
            <div>
              <p className="text-xs uppercase tracking-[0.18em] text-[#641F2C] font-semibold">
                Order Registered
              </p>
              <h1 className="font-editorial text-3xl sm:text-4xl text-[#151515] font-semibold mt-1">
                THANK YOU FOR YOUR ORDER.
              </h1>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 py-4 border-y border-[#151515]/15 text-xs">
            <div>
              <p className="text-[#252525]/65 uppercase tracking-wider">Order Number</p>
              <p className="font-mono tabular-nums font-semibold text-sm text-[#151515] mt-1">
                {order.orderNumber}
              </p>
            </div>
            <div>
              <p className="text-[#252525]/65 uppercase tracking-wider">Total Amount</p>
              <p className="font-mono tabular-nums font-semibold text-sm text-[#151515] mt-1">
                {formatUZS(order.totalUZS)}
              </p>
            </div>
            <div>
              <p className="text-[#252525]/65 uppercase tracking-wider">Payment Status</p>
              <p className="font-semibold text-sm text-[#641F2C] mt-1 uppercase">
                {order.paymentStatus.replace('_', ' ')}
              </p>
            </div>
            <div>
              <p className="text-[#252525]/65 uppercase tracking-wider">Order Status</p>
              <p className="font-semibold text-sm text-[#172B24] mt-1 uppercase">
                {order.orderStatus.replace('_', ' ')}
              </p>
            </div>
          </div>

          {/* Payment Gateway Real Integration Feedback */}
          <div className="p-4 border border-[#151515]/15 bg-[#F4F1EA] space-y-2 text-xs">
            <p className="font-semibold text-[#151515]">
              Payment Method: {order.paymentMethod.replace(/_/g, ' ').toUpperCase()}
            </p>
            <p className="text-[#252525]/85">{paymentInit.message}</p>
            {paymentInit.redirectUrl && (
              <a
                href={paymentInit.redirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-2 px-5 py-2.5 bg-[#172B24] text-[#F4F1EA] uppercase tracking-wider font-semibold"
              >
                <span>Proceed to Payment Gateway</span>
                <ExternalLink className="w-3.5 h-3.5" />
              </a>
            )}
            {paymentInit.requiredCredentials && paymentInit.requiredCredentials.length > 0 && (
              <p className="text-[#641F2C] font-mono text-[11px] pt-1">
                Required server secrets: {paymentInit.requiredCredentials.join(', ')}
              </p>
            )}
          </div>

          <div className="space-y-2 text-xs">
            <h2 className="uppercase tracking-[0.14em] font-semibold text-[#151515]">
              Delivery Destination
            </h2>
            <p className="text-[#252525]">
              {order.customerName} · {order.customerPhone}
            </p>
            <p className="text-[#252525]">
              {order.regionName} — {order.address} ({order.deliveryMethod})
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-xs uppercase tracking-[0.14em] font-semibold text-[#151515]">
              Purchased Pieces
            </h2>
            <div className="divide-y divide-[#151515]/10">
              {order.items.map((item, idx) => (
                <div key={idx} className="py-3 flex items-center justify-between gap-4 text-xs">
                  <div className="flex items-center gap-3">
                    <ResilientImage
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 object-cover bg-[#E9E2D5]"
                    />
                    <div>
                      <p className="font-semibold text-[#151515]">{item.name}</p>
                      <p className="text-[#252525]/70">
                        {item.color} · Size {item.size} · Qty {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono tabular-nums font-medium">
                    {formatUZS(item.priceUZS * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <button
            type="button"
            onClick={onContinueShopping}
            className="px-7 py-3.5 bg-[#151515] text-[#F4F1EA] hover:bg-[#641F2C] text-xs font-semibold tracking-[0.16em] uppercase transition-colors cursor-pointer"
          >
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-24 text-center space-y-4">
        <h1 className="font-editorial text-4xl text-[#151515]">Your shopping bag is empty.</h1>
        <p className="text-sm text-[#252525]/75">
          Add garments from the collection before proceeding to checkout.
        </p>
        <button
          type="button"
          onClick={onContinueShopping}
          className="px-7 py-3.5 bg-[#151515] text-[#F4F1EA] text-xs uppercase tracking-[0.16em] font-semibold cursor-pointer"
        >
          Browse Collection
        </button>
      </div>
    );
  }

  const paymentOptions: {
    id: PaymentMethodId;
    label: string;
    group: string;
    configured: boolean;
    note?: string;
  }[] = [
    {
      id: 'cash_on_delivery',
      label: 'Cash on Delivery',
      group: 'Cash',
      configured: true,
      note: 'Pay courier in UZS upon arrival',
    },
    {
      id: 'cash_on_pickup',
      label: 'Cash on Store Pickup',
      group: 'Cash',
      configured: true,
      note: 'Pay when collecting in-store',
    },
    {
      id: 'payme',
      label: 'Payme',
      group: 'Local Integration',
      configured: paymentStatus.paymeConfigured,
      note: paymentStatus.paymeConfigured
        ? 'Connected'
        : 'Requires PAYME_MERCHANT_ID & PAYME_SECRET_KEY',
    },
    {
      id: 'click',
      label: 'Click',
      group: 'Local Integration',
      configured: paymentStatus.clickConfigured,
      note: paymentStatus.clickConfigured
        ? 'Connected'
        : 'Requires CLICK_SERVICE_ID, CLICK_MERCHANT_ID & CLICK_SECRET_KEY',
    },
    {
      id: 'uzcard',
      label: 'Uzcard',
      group: 'Online Card',
      configured: paymentStatus.cardGatewayConfigured,
      note: paymentStatus.cardGatewayConfigured ? 'Connected' : 'Requires CARD_GATEWAY_API_KEY',
    },
    {
      id: 'humo',
      label: 'Humo',
      group: 'Online Card',
      configured: paymentStatus.cardGatewayConfigured,
      note: paymentStatus.cardGatewayConfigured ? 'Connected' : 'Requires CARD_GATEWAY_API_KEY',
    },
    {
      id: 'visa',
      label: 'Visa',
      group: 'Online Card',
      configured: paymentStatus.cardGatewayConfigured,
      note: paymentStatus.cardGatewayConfigured ? 'Connected' : 'Requires CARD_GATEWAY_API_KEY',
    },
    {
      id: 'mastercard',
      label: 'Mastercard',
      group: 'Online Card',
      configured: paymentStatus.cardGatewayConfigured,
      note: paymentStatus.cardGatewayConfigured ? 'Connected' : 'Requires CARD_GATEWAY_API_KEY',
    },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16">
      <div className="mb-10 border-b border-[#151515]/15 pb-6">
        <h1 className="font-editorial text-4xl sm:text-5xl text-[#151515] font-semibold">
          CHECKOUT
        </h1>
        <p className="text-sm text-[#252525]/75 mt-1">
          Guest checkout enabled. Orders ship across all regions of Uzbekistan.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-14">
        {/* Left: Customer, Delivery, Payment */}
        <div className="lg:col-span-7 space-y-10">
          {/* Customer Info */}
          <section className="space-y-4">
            <h2 className="text-xs uppercase tracking-[0.16em] font-semibold text-[#151515]">
              01. Customer Information
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label htmlFor="checkout-name" className="block text-xs text-[#252525] mb-1">
                  Full Name *
                </label>
                <input
                  id="checkout-name"
                  type="text"
                  required
                  value={customerName}
                  onChange={(e) => setCustomerName(e.target.value)}
                  placeholder="Jasur Alimov"
                  className="w-full px-3.5 py-2.5 border border-[#151515]/25 bg-transparent text-sm focus:outline-none focus:border-[#151515]"
                />
                {formErrors.customerName && (
                  <p className="text-xs text-[#641F2C] mt-1">{formErrors.customerName}</p>
                )}
              </div>

              <div>
                <label htmlFor="checkout-phone" className="block text-xs text-[#252525] mb-1">
                  Phone Number *
                </label>
                <input
                  id="checkout-phone"
                  type="tel"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="+998 90 123 45 67"
                  className="w-full px-3.5 py-2.5 border border-[#151515]/25 bg-transparent text-sm focus:outline-none focus:border-[#151515]"
                />
                {formErrors.customerPhone && (
                  <p className="text-xs text-[#641F2C] mt-1">{formErrors.customerPhone}</p>
                )}
              </div>

              <div className="sm:col-span-2">
                <label htmlFor="checkout-email" className="block text-xs text-[#252525] mb-1">
                  Email (Optional — for order receipt)
                </label>
                <input
                  id="checkout-email"
                  type="email"
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="name@example.com"
                  className="w-full px-3.5 py-2.5 border border-[#151515]/25 bg-transparent text-sm focus:outline-none focus:border-[#151515]"
                />
                {formErrors.customerEmail && (
                  <p className="text-xs text-[#641F2C] mt-1">{formErrors.customerEmail}</p>
                )}
              </div>
            </div>
          </section>

          {/* Delivery Options & Uzbekistan Region */}
          <section className="space-y-4">
            <h2 className="text-xs uppercase tracking-[0.16em] font-semibold text-[#151515] flex items-center gap-2">
              <Truck className="w-4 h-4" />
              <span>02. Delivery Method & Region</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {settings.deliveryMethods.map((m) => {
                const active = deliveryMethod === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => handleDeliveryChange(m.id)}
                    className={`p-3.5 border text-left transition-colors cursor-pointer ${
                      active
                        ? 'border-[#151515] bg-[#151515] text-[#F4F1EA]'
                        : 'border-[#151515]/20 hover:border-[#151515]'
                    }`}
                  >
                    <p className="text-xs font-semibold uppercase tracking-wider">{m.label}</p>
                    <p
                      className={`text-xs font-mono tabular-nums mt-1 ${
                        active ? 'text-[#E9E2D5]' : 'text-[#641F2C]'
                      }`}
                    >
                      {m.feeUZS === 0 ? 'Free' : formatUZS(m.feeUZS)}
                    </p>
                    <p
                      className={`text-[11px] mt-1 ${
                        active ? 'text-[#E9E2D5]/75' : 'text-[#252525]/70'
                      }`}
                    >
                      {m.eta}
                    </p>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <label htmlFor="checkout-region" className="block text-xs text-[#252525] mb-1">
                  City / Uzbekistan Region *
                </label>
                <select
                  id="checkout-region"
                  value={regionId}
                  onChange={(e) => setRegionId(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#151515]/25 bg-[#F4F1EA] text-sm focus:outline-none focus:border-[#151515]"
                >
                  {settings.deliveryRegions.map((reg) => (
                    <option key={reg.id} value={reg.id}>
                      {reg.name} ({reg.extraFeeUZS > 0 ? `+${formatUZS(reg.extraFeeUZS)}` : 'Base rate'} · {reg.eta})
                    </option>
                  ))}
                </select>
              </div>

              {deliveryMethod !== 'pickup' && (
                <div>
                  <label htmlFor="checkout-address" className="block text-xs text-[#252525] mb-1">
                    Street Address / Apartment *
                  </label>
                  <input
                    id="checkout-address"
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="District, street, building, apt"
                    className="w-full px-3.5 py-2.5 border border-[#151515]/25 bg-transparent text-sm focus:outline-none focus:border-[#151515]"
                  />
                  {formErrors.address && (
                    <p className="text-xs text-[#641F2C] mt-1">{formErrors.address}</p>
                  )}
                </div>
              )}

              <div className="sm:col-span-2">
                <label htmlFor="checkout-notes" className="block text-xs text-[#252525] mb-1">
                  Additional Delivery Instructions (Optional)
                </label>
                <input
                  id="checkout-notes"
                  type="text"
                  value={deliveryInstructions}
                  onChange={(e) => setDeliveryInstructions(e.target.value)}
                  placeholder="Landmark, intercom code, preferred time window"
                  className="w-full px-3.5 py-2.5 border border-[#151515]/25 bg-transparent text-sm focus:outline-none focus:border-[#151515]"
                />
              </div>
            </div>
          </section>

          {/* Payment Method */}
          <section className="space-y-4">
            <h2 className="text-xs uppercase tracking-[0.16em] font-semibold text-[#151515] flex items-center gap-2">
              <CreditCard className="w-4 h-4" />
              <span>03. Payment Method</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {paymentOptions.map((opt) => {
                const disabledByDelivery =
                  (deliveryMethod === 'pickup' && opt.id === 'cash_on_delivery') ||
                  (deliveryMethod !== 'pickup' && opt.id === 'cash_on_pickup');
                const active = paymentMethod === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    disabled={disabledByDelivery}
                    onClick={() => setPaymentMethod(opt.id)}
                    className={`p-3.5 border text-left transition-colors ${
                      disabledByDelivery
                        ? 'opacity-35 border-[#151515]/10 cursor-not-allowed'
                        : active
                        ? 'border-[#151515] bg-[#E9E2D5] cursor-pointer'
                        : 'border-[#151515]/20 hover:border-[#151515] cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-semibold uppercase tracking-wider text-[#151515]">
                        {opt.label}
                      </span>
                      <span className="text-[10px] uppercase tracking-wider text-[#252525]/70">
                        {opt.group}
                      </span>
                    </div>
                    {opt.note && (
                      <p
                        className={`text-[11px] mt-1 ${
                          opt.configured ? 'text-[#172B24]' : 'text-[#641F2C]'
                        }`}
                      >
                        {opt.note}
                      </p>
                    )}
                  </button>
                );
              })}
            </div>
            {formErrors.paymentMethod && (
              <p className="text-xs text-[#641F2C]">{formErrors.paymentMethod}</p>
            )}
          </section>
        </div>

        {/* Right: Order Summary */}
        <div className="lg:col-span-5">
          <div className="border border-[#151515]/15 bg-[#E9E2D5]/40 p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-editorial text-2xl font-semibold text-[#151515]">
              ORDER SUMMARY
            </h2>

            <div className="divide-y divide-[#151515]/10 max-h-80 overflow-y-auto pr-1">
              {items.map((item, i) => (
                <div key={i} className="py-3 flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0">
                    <ResilientImage
                      src={item.image}
                      alt={item.name}
                      className="w-12 h-12 object-cover bg-[#E9E2D5] shrink-0"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-[#151515] truncate">{item.name}</p>
                      <p className="text-[#252525]/70">
                        {item.color.name} · {item.size} × {item.quantity}
                      </p>
                    </div>
                  </div>
                  <span className="font-mono tabular-nums shrink-0">
                    {formatUZS(item.priceUZS * item.quantity)}
                  </span>
                </div>
              ))}
            </div>

            {/* Promo Code */}
            <div className="pt-2 border-t border-[#151515]/15">
              <div className="flex gap-2">
                <label htmlFor="promo-code-input" className="sr-only">
                  Promo code
                </label>
                <input
                  id="promo-code-input"
                  type="text"
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                  placeholder="Promo code (e.g. NAQSH10)"
                  className="flex-1 px-3 py-2 border border-[#151515]/25 bg-[#F4F1EA] text-xs uppercase tracking-wider focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleApplyPromo}
                  className="px-4 py-2 border border-[#151515] text-xs uppercase tracking-wider font-medium hover:bg-[#151515] hover:text-[#F4F1EA] transition-colors cursor-pointer"
                >
                  Apply
                </button>
              </div>
              {appliedDiscount && (
                <p className="text-xs text-[#172B24] mt-1.5 font-medium">
                  Code {appliedDiscount.code} applied.
                </p>
              )}
              {promoError && <p className="text-xs text-[#641F2C] mt-1.5">{promoError}</p>}
            </div>

            {/* Totals */}
            <div className="space-y-2 text-xs border-t border-[#151515]/15 pt-4">
              <div className="flex justify-between">
                <span className="text-[#252525]/80">Subtotal</span>
                <span className="font-mono tabular-nums">{formatUZS(totals.subtotalUZS)}</span>
              </div>
              {totals.discountUZS > 0 && (
                <div className="flex justify-between text-[#172B24]">
                  <span>Discount</span>
                  <span className="font-mono tabular-nums">
                    -{formatUZS(totals.discountUZS)}
                  </span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-[#252525]/80">Delivery Fee</span>
                <span className="font-mono tabular-nums">
                  {totals.deliveryFeeUZS === 0 ? 'Free' : formatUZS(totals.deliveryFeeUZS)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#151515] pt-2 border-t border-[#151515]/20">
                <span>Total</span>
                <span className="font-mono tabular-nums">{formatUZS(totals.totalUZS)}</span>
              </div>
            </div>

            {submitError && (
              <div className="p-3 bg-[#641F2C]/10 border border-[#641F2C]/30 text-xs text-[#641F2C] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{submitError}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-4 bg-[#151515] text-[#F4F1EA] hover:bg-[#641F2C] disabled:opacity-50 text-xs font-semibold tracking-[0.18em] uppercase transition-colors cursor-pointer"
            >
              {submitting ? 'Processing Order...' : 'Place Order'}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
