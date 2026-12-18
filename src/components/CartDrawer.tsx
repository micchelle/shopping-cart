import React, { useState } from 'react';
import { Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import {
  CheckoutInput,
  FLAT_SHIPPING_FEE_NGN,
  FREE_SHIPPING_THRESHOLD_NGN,
} from '../hooks/useMarketplaceStore';
import {
  CartItem,
  CurrencyCode,
  Order,
  PaymentMethod,
  Product,
} from '../types/marketplace';
import { formatPrice } from '../utils/formatters';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  products: Product[];
  currency: CurrencyCode;
  onUpdateQuantity: (productId: string, variant: string, delta: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onPlaceOrder: (input: CheckoutInput) => Order | null;
  onOrderSuccess: (order: Order) => void;
}

export function CartDrawer({
  open,
  onClose,
  cart,
  products,
  currency,
  onUpdateQuantity,
  onRemoveItem,
  onPlaceOrder,
  onOrderSuccess,
}: CartDrawerProps) {
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [city, setCity] = useState('Lagos');
  const [deliveryNote, setDeliveryNote] = useState('');
  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>('Pay on Delivery');
  const [checkoutError, setCheckoutError] = useState('');

  if (!open) return null;

  const detailedItems = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      if (!product) return null;
      return { ...item, product };
    })
    .filter((item): item is NonNullable<typeof item> => item !== null);

  const subtotalNgn = detailedItems.reduce(
    (sum, item) => sum + item.product.priceNgn * item.quantity,
    0
  );
  const qualifiesForFreeShipping = subtotalNgn >= FREE_SHIPPING_THRESHOLD_NGN;
  const shippingNgn =
    detailedItems.length === 0 || qualifiesForFreeShipping
      ? 0
      : FLAT_SHIPPING_FEE_NGN;
  const totalNgn = subtotalNgn + shippingNgn;
  const remainingForFreeShipping = Math.max(
    0,
    FREE_SHIPPING_THRESHOLD_NGN - subtotalNgn
  );

  const handleCheckoutSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !customerName.trim() ||
      !customerPhone.trim() ||
      !deliveryAddress.trim() ||
      !city.trim()
    ) {
      setCheckoutError(
        'Please complete your name, phone number, city, and delivery street address.'
      );
      return;
    }

    const created = onPlaceOrder({
      customerName,
      customerPhone,
      deliveryAddress,
      city,
      deliveryNote,
      paymentMethod,
    });

    if (created) {
      setCheckoutError('');
      setCustomerName('');
      setCustomerPhone('');
      setDeliveryAddress('');
      setDeliveryNote('');
      onOrderSuccess(created);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag and Checkout"
      className="fixed inset-0 z-50 flex justify-end bg-black/45 backdrop-blur-[2px]"
    >
      <div className="w-full max-w-lg h-full bg-[#FAF9F6] border-l border-[#E6E3DC] flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-[#E6E3DC] flex items-center justify-between bg-white">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-[#141413]" />
            <h2 className="font-display text-lg font-bold text-[#141413]">
              Your Shopping Bag
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close shopping bag"
            className="w-9 h-9 rounded-lg border border-[#E6E3DC] flex items-center justify-center text-[#141413] hover:bg-[#F2EFE9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-6">
          {detailedItems.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-12 h-12 rounded-full bg-[#EFECE4] mx-auto flex items-center justify-center text-[#666560]">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <p className="font-display text-base font-semibold text-[#141413]">
                Your bag is currently empty
              </p>
              <p className="text-sm text-[#666560] max-w-xs mx-auto">
                Explore curated retail essentials and add items to review delivery terms and checkout.
              </p>
            </div>
          ) : (
            <>
              {/* Free Delivery Indicator */}
              <div className="px-4 py-3 rounded-xl bg-white border border-[#E6E3DC] text-xs text-[#4A4945]">
                {qualifiesForFreeShipping ? (
                  <span className="font-medium text-[#15803D]">
                    Complimentary doorstep delivery unlocked on this order.
                  </span>
                ) : (
                  <span>
                    Add{' '}
                    <strong className="font-mono tabular-nums text-[#141413]">
                      {formatPrice(remainingForFreeShipping, currency)}
                    </strong>{' '}
                    more for complimentary doorstep delivery.
                  </span>
                )}
              </div>

              {/* Itemized Cart Lines */}
              <ul className="divide-y divide-[#E6E3DC] bg-white border border-[#E6E3DC] rounded-xl">
                {detailedItems.map((item) => (
                  <li
                    key={`${item.productId}-${item.variant}`}
                    className="p-4 flex gap-4"
                  >
                    <div className="w-20 h-16 rounded-lg overflow-hidden bg-[#F2EFE9] border border-[#E6E3DC] shrink-0">
                      <ProductVisual
                        visualKey={item.product.visualKey}
                        alt={item.product.title}
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <h3 className="font-display text-sm font-semibold text-[#141413] leading-snug line-clamp-1">
                          {item.product.title}
                        </h3>
                        <button
                          type="button"
                          aria-label={`Remove ${item.product.title}`}
                          onClick={() =>
                            onRemoveItem(item.productId, item.variant)
                          }
                          className="text-[#666560] hover:text-[#B91C1C] p-1 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                      <p className="text-xs text-[#666560] mt-0.5">
                        {item.variant} · {item.product.sku}
                      </p>

                      <div className="mt-3 flex items-center justify-between">
                        <div className="inline-flex items-center border border-[#D8D4CA] rounded-md bg-[#FAF9F6]">
                          <button
                            type="button"
                            aria-label="Decrease quantity"
                            onClick={() =>
                              onUpdateQuantity(item.productId, item.variant, -1)
                            }
                            className="w-7 h-7 flex items-center justify-center text-[#141413] cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="w-7 text-center font-mono tabular-nums text-xs font-medium">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            aria-label="Increase quantity"
                            onClick={() =>
                              onUpdateQuantity(item.productId, item.variant, 1)
                            }
                            disabled={item.quantity >= item.product.stock}
                            className="w-7 h-7 flex items-center justify-center text-[#141413] disabled:opacity-35 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <p className="font-mono tabular-nums text-sm font-semibold text-[#141413]">
                          {formatPrice(
                            item.product.priceNgn * item.quantity,
                            currency
                          )}
                        </p>
                      </div>
                    </div>
                  </li>
                ))}
              </ul>

              {/* Checkout Verification Form */}
              <form
                id="checkout-form"
                onSubmit={handleCheckoutSubmit}
                className="bg-white border border-[#E6E3DC] rounded-xl p-5 space-y-4"
              >
                <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#666560]">
                  Delivery &amp; Payment Details
                </h3>

                {checkoutError && (
                  <p className="text-xs font-medium text-[#B91C1C]">
                    {checkoutError}
                  </p>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#666560] mb-1">
                      Full Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Amara Obi"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#D8D4CA] bg-[#FAF9F6] focus:outline-none focus:border-[#141413]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#666560] mb-1">
                      Phone Number
                    </label>
                    <input
                      type="tel"
                      placeholder="+234 800 000 0000"
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#D8D4CA] bg-[#FAF9F6] focus:outline-none focus:border-[#141413]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div className="sm:col-span-2">
                    <label className="block text-xs text-[#666560] mb-1">
                      Street Address
                    </label>
                    <input
                      type="text"
                      placeholder="House number, street, landmark"
                      value={deliveryAddress}
                      onChange={(e) => setDeliveryAddress(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#D8D4CA] bg-[#FAF9F6] focus:outline-none focus:border-[#141413]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#666560] mb-1">
                      City
                    </label>
                    <select
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#D8D4CA] bg-[#FAF9F6] focus:outline-none focus:border-[#141413]"
                    >
                      <option value="Lagos">Lagos</option>
                      <option value="Abuja">Abuja</option>
                      <option value="Port Harcourt">Port Harcourt</option>
                      <option value="Ibadan">Ibadan</option>
                      <option value="Enugu">Enugu</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs text-[#666560] mb-1">
                    Delivery Note (Optional)
                  </label>
                  <input
                    type="text"
                    placeholder="Gate code or preferred delivery time"
                    value={deliveryNote}
                    onChange={(e) => setDeliveryNote(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D8D4CA] bg-[#FAF9F6] focus:outline-none focus:border-[#141413]"
                  />
                </div>

                <div>
                  <p className="text-xs text-[#666560] mb-1.5">Payment Method</p>
                  <div className="grid grid-cols-2 gap-2">
                    {(
                      ['Pay on Delivery', 'Card / Bank Transfer'] as PaymentMethod[]
                    ).map((method) => {
                      const active = paymentMethod === method;
                      return (
                        <button
                          key={method}
                          type="button"
                          onClick={() => setPaymentMethod(method)}
                          className={`px-3 py-2.5 rounded-lg border text-xs font-medium text-center transition-colors cursor-pointer ${
                            active
                              ? 'bg-[#141413] text-[#FAF9F6] border-[#141413]'
                              : 'bg-[#FAF9F6] text-[#141413] border-[#D8D4CA] hover:border-[#141413]'
                          }`}
                        >
                          {method}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </form>
            </>
          )}
        </div>

        {/* Footer Totals & Submit */}
        {detailedItems.length > 0 && (
          <div className="px-6 py-5 bg-white border-t border-[#E6E3DC] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#666560]">
                <span>Subtotal</span>
                <span className="font-mono tabular-nums text-[#141413]">
                  {formatPrice(subtotalNgn, currency)}
                </span>
              </div>
              <div className="flex justify-between text-[#666560]">
                <span>Doorstep Delivery</span>
                <span className="font-mono tabular-nums text-[#141413]">
                  {shippingNgn === 0
                    ? 'Free'
                    : formatPrice(shippingNgn, currency)}
                </span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#F0EDE6] text-base font-semibold text-[#141413]">
                <span>Total Due</span>
                <span className="font-mono tabular-nums">
                  {formatPrice(totalNgn, currency)}
                </span>
              </div>
            </div>

            <button
              type="submit"
              form="checkout-form"
              className="w-full py-3.5 px-5 rounded-lg bg-[#C84B31] text-white text-sm font-semibold hover:bg-[#B03E26] transition-colors cursor-pointer"
            >
              Confirm Order · {formatPrice(totalNgn, currency)}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
