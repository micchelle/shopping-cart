import React, { useEffect, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Minus,
  Plus,
  ShieldCheck,
  Truck,
  X,
} from 'lucide-react';
import { CurrencyCode, Product } from '../types/marketplace';
import { formatPrice } from '../utils/formatters';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  currency: CurrencyCode;
  onClose: () => void;
  onAddToCart: (productId: string, variant: string, quantity: number) => void;
  onSubmitInquiry: (
    product: Product,
    buyerName: string,
    buyerPhone: string,
    offerPriceNgn: number,
    message: string
  ) => void;
}

export function ProductDetailModal({
  product,
  currency,
  onClose,
  onAddToCart,
  onSubmitInquiry,
}: ProductDetailModalProps) {
  const [selectedVariant, setSelectedVariant] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  // Classified offer state
  const [buyerName, setBuyerName] = useState('');
  const [buyerPhone, setBuyerPhone] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [message, setMessage] = useState('');
  const [inquirySent, setInquirySent] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (product) {
      setSelectedVariant(product.variants[0] || 'Standard');
      setQuantity(1);
      setAddedFeedback(false);
      setOfferPrice(String(product.priceNgn));
      setInquirySent(false);
      setFormError('');
    }
  }, [product]);

  if (!product) return null;

  const isClassified = product.listingType === 'classified';
  const isOutOfStock = product.stock <= 0;

  const handleRetailAdd = () => {
    if (isOutOfStock) return;
    onAddToCart(product.id, selectedVariant, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  const handleSendOffer = (e: React.FormEvent) => {
    e.preventDefault();
    if (!buyerName.trim() || !buyerPhone.trim() || !message.trim()) {
      setFormError('Please provide your name, phone number, and message.');
      return;
    }
    const numericOffer = Number(offerPrice) || product.priceNgn;
    onSubmitInquiry(
      product,
      buyerName,
      buyerPhone,
      numericOffer,
      message
    );
    setFormError('');
    setInquirySent(true);
    setBuyerName('');
    setBuyerPhone('');
    setMessage('');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
      className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/50 backdrop-blur-[2px]"
    >
      <div className="relative w-full max-w-5xl max-h-[92vh] overflow-y-auto bg-[#FAF9F6] border border-[#E6E3DC] rounded-2xl shadow-2xl">
        {/* Top Close Strip */}
        <div className="sticky top-0 z-10 flex items-center justify-between px-6 py-4 bg-[#FAF9F6]/95 backdrop-blur-sm border-b border-[#E6E3DC]">
          <div className="flex items-center gap-2 text-xs text-[#666560]">
            <span>{product.category}</span>
            <span aria-hidden="true">·</span>
            <span className="font-mono">{product.sku}</span>
            <span aria-hidden="true">·</span>
            <span>
              {isClassified ? 'Direct Seller Listing' : 'Official Retail Store'}
            </span>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close product details"
            className="inline-flex items-center justify-center w-9 h-9 rounded-lg border border-[#E6E3DC] text-[#141413] hover:bg-[#F2EFE9] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Two-column Contiguous PDP Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 p-6 sm:p-8 items-start">
          {/* Left: Gallery & Technical Specifications */}
          <div className="lg:col-span-7 space-y-6">
            <div className="aspect-[4/3] w-full rounded-xl overflow-hidden bg-[#F2EFE9] border border-[#E6E3DC]">
              <ProductVisual
                visualKey={product.visualKey}
                alt={product.title}
              />
            </div>

            <div>
              <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#666560] mb-2">
                Overview
              </h3>
              <p className="text-[15px] leading-relaxed text-[#2C2B28]">
                {product.description}
              </p>
            </div>

            {product.specs.length > 0 && (
              <div className="border-t border-[#E6E3DC] pt-5">
                <h3 className="font-display text-sm font-semibold uppercase tracking-wider text-[#666560] mb-3">
                  Specifications
                </h3>
                <dl className="divide-y divide-[#ECE9E2] border border-[#E6E3DC] rounded-xl bg-white">
                  {product.specs.map((spec) => (
                    <div
                      key={spec.label}
                      className="flex items-center justify-between gap-4 px-4 py-3 text-sm"
                    >
                      <dt className="text-[#666560]">{spec.label}</dt>
                      <dd className="font-medium text-[#141413] text-right tabular-nums">
                        {spec.value}
                      </dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </div>

          {/* Right: Contiguous Purchase / Offer Module */}
          <div className="lg:col-span-5 lg:sticky lg:top-20 bg-white border border-[#E6E3DC] rounded-xl p-6 space-y-5">
            <div>
              <div className="flex items-center gap-2 text-xs text-[#666560] mb-1.5">
                <span>{product.brand}</span>
                <span aria-hidden="true">·</span>
                <span>{product.condition}</span>
              </div>
              <h2
                id="pdp-title"
                className="font-display text-2xl font-bold text-[#141413] leading-tight"
              >
                {product.title}
              </h2>
              <p className="font-mono tabular-nums text-2xl font-semibold text-[#141413] mt-3">
                {formatPrice(product.priceNgn, currency)}
              </p>
            </div>

            {/* Seller & Fulfillment Line */}
            <div className="py-3 border-y border-[#F0EDE6] space-y-2 text-sm text-[#4A4945]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#15803D] shrink-0" />
                <span>
                  Sold by <strong className="text-[#141413]">{product.sellerName}</strong>
                  {product.sellerVerified ? ' · Verified Merchant' : ''}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#666560] shrink-0" />
                <span>Ships or meets in {product.city}</span>
              </div>
              <div className="flex items-center gap-2">
                <Truck className="w-4 h-4 text-[#666560] shrink-0" />
                <span>
                  {isClassified
                    ? 'Inspect in person or request escrow dispatch'
                    : 'Doorstep delivery in 24–48 hrs · Pay on Delivery available'}
                </span>
              </div>
            </div>

            {/* Variant Picker */}
            {product.variants.length > 0 && (
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#666560] mb-2">
                  Option
                </p>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((variant) => {
                    const active = selectedVariant === variant;
                    return (
                      <button
                        key={variant}
                        type="button"
                        onClick={() => setSelectedVariant(variant)}
                        className={`px-3 py-2 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          active
                            ? 'bg-[#141413] text-[#FAF9F6] border-[#141413]'
                            : 'bg-[#FAF9F6] text-[#141413] border-[#D8D4CA] hover:border-[#141413]'
                        }`}
                      >
                        {variant}
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Retail Purchase Controls OR Classified Offer Form */}
            {!isClassified ? (
              <div className="space-y-4 pt-1">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-[#666560]">
                    Availability:{' '}
                    <strong
                      className={
                        isOutOfStock ? 'text-[#B91C1C]' : 'text-[#15803D]'
                      }
                    >
                      {isOutOfStock
                        ? 'Out of Stock'
                        : `${product.stock} units ready`}
                    </strong>
                  </span>

                  <div className="inline-flex items-center border border-[#D8D4CA] rounded-lg bg-[#FAF9F6]">
                    <button
                      type="button"
                      aria-label="Decrease quantity"
                      onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                      disabled={quantity <= 1}
                      className="w-9 h-9 flex items-center justify-center text-[#141413] disabled:opacity-35 cursor-pointer"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="w-9 text-center font-mono tabular-nums text-sm font-medium">
                      {quantity}
                    </span>
                    <button
                      type="button"
                      aria-label="Increase quantity"
                      onClick={() =>
                        setQuantity((q) => Math.min(product.stock, q + 1))
                      }
                      disabled={quantity >= product.stock}
                      className="w-9 h-9 flex items-center justify-center text-[#141413] disabled:opacity-35 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleRetailAdd}
                  className={`w-full py-3 px-5 rounded-lg text-sm font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
                    addedFeedback
                      ? 'bg-[#15803D] text-white'
                      : 'bg-[#C84B31] text-white hover:bg-[#B03E26]'
                  }`}
                >
                  {isOutOfStock
                    ? 'Currently Unavailable'
                    : addedFeedback
                      ? 'Added to Bag'
                      : `Add to Bag · ${formatPrice(product.priceNgn * quantity, currency)}`}
                </button>
              </div>
            ) : inquirySent ? (
              <div className="p-4 rounded-xl bg-[#F0FDF4] border border-[#BBF7D0] text-sm text-[#166534] space-y-1.5">
                <div className="flex items-center gap-2 font-semibold">
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Offer Sent to {product.sellerName}</span>
                </div>
                <p className="text-xs leading-relaxed">
                  Your offer is logged in Seller Hub under Buyer Inquiries. The seller can accept or counter directly.
                </p>
              </div>
            ) : (
              <form onSubmit={handleSendOffer} className="space-y-3 pt-1">
                <p className="text-xs font-medium uppercase tracking-wider text-[#666560]">
                  Make an Offer or Request Meetup
                </p>
                {formError && (
                  <p className="text-xs text-[#B91C1C] font-medium">
                    {formError}
                  </p>
                )}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <input
                    type="text"
                    placeholder="Your full name"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D8D4CA] bg-[#FAF9F6] focus:outline-none focus:border-[#141413]"
                  />
                  <input
                    type="tel"
                    placeholder="Phone number"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D8D4CA] bg-[#FAF9F6] focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <div>
                  <label className="block text-xs text-[#666560] mb-1">
                    Your Offer (NGN ₦)
                  </label>
                  <input
                    type="number"
                    min={1000}
                    step={500}
                    value={offerPrice}
                    onChange={(e) => setOfferPrice(e.target.value)}
                    className="w-full px-3 py-2 font-mono tabular-nums text-sm rounded-lg border border-[#D8D4CA] bg-[#FAF9F6] focus:outline-none focus:border-[#141413]"
                  />
                </div>
                <textarea
                  rows={2}
                  placeholder="Propose a pickup spot or ask about condition..."
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#D8D4CA] bg-[#FAF9F6] focus:outline-none focus:border-[#141413]"
                />
                <button
                  type="submit"
                  className="w-full py-3 px-5 rounded-lg bg-[#141413] text-[#FAF9F6] text-sm font-semibold hover:bg-[#C84B31] transition-colors cursor-pointer"
                >
                  Send Offer to Seller
                </button>
              </form>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
