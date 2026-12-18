import React, { useEffect, useState } from 'react';
import {
  Check,
  Edit3,
  Eye,
  EyeOff,
  Minus,
  Plus,
  RotateCcw,
  Trash2,
  X,
} from 'lucide-react';
import { ProductDraft } from '../hooks/useMarketplaceStore';
import {
  CurrencyCode,
  InquiryStatus,
  ListingType,
  Order,
  OrderStatus,
  Product,
  ProductCategory,
  ProductCondition,
  SellerInquiry,
  VisualAssetKey,
} from '../types/marketplace';
import { formatPrice, formatShortDate } from '../utils/formatters';
import { ProductVisual } from './ProductVisual';

interface SellerHubViewProps {
  products: Product[];
  orders: Order[];
  inquiries: SellerInquiry[];
  currency: CurrencyCode;
  autoOpenNewType?: ListingType | null;
  onClearAutoOpen: () => void;
  onSaveProduct: (draft: ProductDraft) => void;
  onAdjustStock: (productId: string, delta: number) => void;
  onToggleActive: (productId: string) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => void;
  onUpdateInquiryStatus: (inquiryId: string, status: InquiryStatus) => void;
  onResetDemoData: () => void;
}

type SellerTab = 'inventory' | 'orders' | 'inquiries';

const VISUAL_CHOICES: { key: VisualAssetKey; label: string }[] = [
  { key: 'headphones', label: 'Headphones' },
  { key: 'laptop', label: 'Ultrabook' },
  { key: 'speaker', label: 'Speaker' },
  { key: 'camera', label: 'Camera' },
  { key: 'espresso', label: 'Espresso' },
  { key: 'kettle', label: 'Kettle' },
  { key: 'leather_tote', label: 'Leather Tote' },
  { key: 'sneakers', label: 'Sneakers' },
  { key: 'boots', label: 'Chelsea Boots' },
  { key: 'keyboard', label: 'Keyboard' },
  { key: 'smartwatch', label: 'Smartwatch' },
  { key: 'svg_lamp', label: 'Brass Lamp' },
  { key: 'svg_carafe', label: 'Pour-Over' },
  { key: 'svg_stand', label: 'Laptop Stand' },
];

const EMPTY_DRAFT: ProductDraft = {
  title: '',
  brand: '',
  category: 'Electronics',
  listingType: 'retail',
  condition: 'Brand New',
  priceNgn: 85000,
  stock: 5,
  city: 'Lagos',
  sellerName: 'Kora Direct',
  visualKey: 'headphones',
  description: '',
  variantsText: 'Standard',
};

export function SellerHubView({
  products,
  orders,
  inquiries,
  currency,
  autoOpenNewType,
  onClearAutoOpen,
  onSaveProduct,
  onAdjustStock,
  onToggleActive,
  onDeleteProduct,
  onUpdateOrderStatus,
  onUpdateInquiryStatus,
  onResetDemoData,
}: SellerHubViewProps) {
  const [activeTab, setActiveTab] = useState<SellerTab>('inventory');
  const [editorOpen, setEditorOpen] = useState(false);
  const [draft, setDraft] = useState<ProductDraft>(EMPTY_DRAFT);
  const [formError, setFormError] = useState('');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  useEffect(() => {
    if (autoOpenNewType) {
      setActiveTab('inventory');
      setDraft({
        ...EMPTY_DRAFT,
        listingType: autoOpenNewType,
        condition:
          autoOpenNewType === 'classified' ? 'Used — Like New' : 'Brand New',
        stock: autoOpenNewType === 'classified' ? 1 : 5,
        sellerName:
          autoOpenNewType === 'classified' ? 'Direct Seller' : 'Kora Direct',
      });
      setFormError('');
      setEditorOpen(true);
      onClearAutoOpen();
    }
  }, [autoOpenNewType, onClearAutoOpen]);

  const activeListingsCount = products.filter((p) => p.active).length;
  const grossSalesNgn = orders
    .filter((o) => o.status !== 'Cancelled')
    .reduce((sum, o) => sum + o.totalNgn, 0);
  const pendingOrdersCount = orders.filter(
    (o) => o.status === 'Placed' || o.status === 'Confirmed'
  ).length;
  const openInquiriesCount = inquiries.filter(
    (i) => i.status === 'Pending'
  ).length;

  const openCreateModal = () => {
    setDraft(EMPTY_DRAFT);
    setFormError('');
    setEditorOpen(true);
  };

  const openEditModal = (product: Product) => {
    setDraft({
      id: product.id,
      title: product.title,
      brand: product.brand,
      category: product.category,
      listingType: product.listingType,
      condition: product.condition,
      priceNgn: product.priceNgn,
      stock: product.stock,
      city: product.city,
      sellerName: product.sellerName,
      visualKey: product.visualKey,
      description: product.description,
      variantsText: product.variants.join(', '),
    });
    setFormError('');
    setEditorOpen(true);
  };

  const handleSaveSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.title.trim() || !draft.description.trim()) {
      setFormError('Product title and description are required.');
      return;
    }
    if (draft.priceNgn < 500) {
      setFormError('Price must be at least ₦500.');
      return;
    }
    onSaveProduct(draft);
    setEditorOpen(false);
    setFormError('');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E6E3DC]">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-widest text-[#666560]">
            Operations &amp; Catalog Management
          </p>
          <h1 className="font-display text-3xl font-bold text-[#141413]">
            Seller Hub
          </h1>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {confirmReset ? (
            <div className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-white border border-[#D8D4CA] text-xs">
              <span className="text-[#4A4945]">Restore sample catalog?</span>
              <button
                type="button"
                onClick={() => {
                  onResetDemoData();
                  setConfirmReset(false);
                }}
                className="font-semibold text-[#C84B31] hover:underline cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-[#666560] hover:text-[#141413] cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2.5 min-h-[40px] rounded-lg border border-[#D8D4CA] bg-white text-xs font-medium text-[#4A4945] hover:text-[#141413] hover:border-[#141413] transition-colors cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>Reset Sample Data</span>
            </button>
          )}

          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[40px] rounded-lg bg-[#C84B31] text-white text-sm font-semibold hover:bg-[#B03E26] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Add Listing</span>
          </button>
        </div>
      </div>

      {/* 4-Column Operational KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#E6E3DC] rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-[#E6E3DC]">
        <div className="px-5 py-4">
          <p className="text-xs text-[#666560]">Active Listings</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#141413] mt-1">
            {activeListingsCount}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-[#666560]">Gross Order Volume</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#141413] mt-1">
            {formatPrice(grossSalesNgn, currency)}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-[#666560]">Orders to Fulfill</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#141413] mt-1">
            {pendingOrdersCount}
          </p>
        </div>
        <div className="px-5 py-4">
          <p className="text-xs text-[#666560]">Open Buyer Offers</p>
          <p className="font-mono tabular-nums text-2xl font-bold text-[#141413] mt-1">
            {openInquiriesCount}
          </p>
        </div>
      </div>

      {/* Segmented Navigation Tabs */}
      <div className="inline-flex items-center p-1 bg-[#EFECE4] rounded-lg">
        {(
          [
            { id: 'inventory', label: `Inventory (${products.length})` },
            { id: 'orders', label: `Order Fulfillment (${orders.length})` },
            { id: 'inquiries', label: `Buyer Offers (${inquiries.length})` },
          ] as const
        ).map((tab) => {
          const active = activeTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                active
                  ? 'bg-white text-[#141413] shadow-xs'
                  : 'text-[#666560] hover:text-[#141413]'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* TAB 1: Inventory Table */}
      {activeTab === 'inventory' && (
        <div className="bg-white border border-[#E6E3DC] rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[#E6E3DC] bg-[#FAF9F6] text-xs font-medium uppercase tracking-wider text-[#666560]">
                  <th className="py-3.5 px-5">Product</th>
                  <th className="py-3.5 px-4">Type &amp; City</th>
                  <th className="py-3.5 px-4">Price</th>
                  <th className="py-3.5 px-4">Stock</th>
                  <th className="py-3.5 px-4">Visibility</th>
                  <th className="py-3.5 px-5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#F0EDE6] text-sm">
                {products.map((product) => (
                  <tr key={product.id} className="hover:bg-[#FAF9F6]/60">
                    <td className="py-3.5 px-5">
                      <div className="flex items-center gap-3.5">
                        <div className="w-14 h-11 rounded-md overflow-hidden bg-[#F2EFE9] border border-[#E6E3DC] shrink-0">
                          <ProductVisual
                            visualKey={product.visualKey}
                            alt={product.title}
                          />
                        </div>
                        <div className="min-w-0">
                          <p className="font-display font-semibold text-[#141413] truncate max-w-[260px]">
                            {product.title}
                          </p>
                          <p className="text-xs text-[#666560] font-mono">
                            {product.sku} · {product.category}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap text-xs text-[#4A4945]">
                      {product.listingType === 'retail'
                        ? 'Retail Store'
                        : 'Classified'}{' '}
                      · {product.city}
                    </td>
                    <td className="py-3.5 px-4 font-mono tabular-nums font-medium text-[#141413] whitespace-nowrap">
                      {formatPrice(product.priceNgn, currency)}
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <div className="inline-flex items-center border border-[#D8D4CA] rounded-md bg-[#FAF9F6]">
                        <button
                          type="button"
                          aria-label={`Decrease stock for ${product.title}`}
                          onClick={() => onAdjustStock(product.id, -1)}
                          className="w-7 h-7 flex items-center justify-center text-[#141413] hover:bg-[#EFECE4] cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="w-8 text-center font-mono tabular-nums text-xs font-semibold">
                          {product.stock}
                        </span>
                        <button
                          type="button"
                          aria-label={`Increase stock for ${product.title}`}
                          onClick={() => onAdjustStock(product.id, 1)}
                          className="w-7 h-7 flex items-center justify-center text-[#141413] hover:bg-[#EFECE4] cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => onToggleActive(product.id)}
                        className={`inline-flex items-center gap-1.5 text-xs font-medium cursor-pointer ${
                          product.active
                            ? 'text-[#15803D]'
                            : 'text-[#666560]'
                        }`}
                      >
                        {product.active ? (
                          <>
                            <Eye className="w-3.5 h-3.5" />
                            <span>Active</span>
                          </>
                        ) : (
                          <>
                            <EyeOff className="w-3.5 h-3.5" />
                            <span>Paused</span>
                          </>
                        )}
                      </button>
                    </td>
                    <td className="py-3.5 px-5 text-right whitespace-nowrap">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => openEditModal(product)}
                          aria-label={`Edit ${product.title}`}
                          className="p-2 rounded-md border border-[#E6E3DC] text-[#141413] hover:bg-[#F2EFE9] cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                        </button>

                        {confirmDeleteId === product.id ? (
                          <div className="inline-flex items-center gap-1.5 text-xs">
                            <button
                              type="button"
                              onClick={() => {
                                onDeleteProduct(product.id);
                                setConfirmDeleteId(null);
                              }}
                              className="px-2 py-1 rounded bg-[#B91C1C] text-white font-medium cursor-pointer"
                            >
                              Delete
                            </button>
                            <button
                              type="button"
                              onClick={() => setConfirmDeleteId(null)}
                              className="px-2 py-1 rounded border border-[#D8D4CA] text-[#4A4945] cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setConfirmDeleteId(product.id)}
                            aria-label={`Delete ${product.title}`}
                            className="p-2 rounded-md border border-[#E6E3DC] text-[#666560] hover:text-[#B91C1C] hover:border-[#FCA5A5] cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: Order Fulfillment Queue */}
      {activeTab === 'orders' && (
        <div className="space-y-4">
          {orders.map((order) => (
            <div
              key={order.id}
              className="bg-white border border-[#E6E3DC] rounded-xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
            >
              <div className="space-y-1.5">
                <div className="flex flex-wrap items-center gap-2.5 text-sm">
                  <span className="font-mono tabular-nums font-bold text-[#141413]">
                    {order.id}
                  </span>
                  <span aria-hidden="true" className="text-[#9E9B93]">
                    ·
                  </span>
                  <span className="font-medium text-[#141413]">
                    {order.customerName}
                  </span>
                  <span aria-hidden="true" className="text-[#9E9B93]">
                    ·
                  </span>
                  <span className="text-[#666560]">
                    {order.city} ({order.paymentMethod})
                  </span>
                  <span aria-hidden="true" className="text-[#9E9B93]">
                    ·
                  </span>
                  <span className="font-mono tabular-nums font-semibold text-[#141413]">
                    {formatPrice(order.totalNgn, currency)}
                  </span>
                </div>
                <p className="text-xs text-[#666560]">
                  {order.items
                    .map((i) => `${i.quantity}× ${i.title} (${i.variant})`)
                    .join(' · ')}
                </p>
                <p className="text-xs text-[#4A4945]">
                  Ship to: {order.deliveryAddress} · {order.customerPhone}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {(
                  [
                    'Placed',
                    'Confirmed',
                    'Dispatched',
                    'Delivered',
                    'Cancelled',
                  ] as OrderStatus[]
                ).map((st) => {
                  const active = order.status === st;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => onUpdateOrderStatus(order.id, st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? st === 'Cancelled'
                            ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                            : 'bg-[#141413] text-[#FAF9F6] border-[#141413]'
                          : 'bg-[#FAF9F6] text-[#4A4945] border-[#D8D4CA] hover:border-[#141413]'
                      }`}
                    >
                      {st}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* TAB 3: Buyer Inquiries & Offers */}
      {activeTab === 'inquiries' && (
        <div className="space-y-4">
          {inquiries.length === 0 ? (
            <div className="bg-white border border-[#E6E3DC] rounded-xl p-10 text-center text-sm text-[#666560]">
              No classified offers or buyer inquiries yet.
            </div>
          ) : (
            inquiries.map((inq) => (
              <div
                key={inq.id}
                className="bg-white border border-[#E6E3DC] rounded-xl p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-[#666560]">
                    <span className="font-mono font-semibold text-[#141413]">
                      {inq.id}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatShortDate(inq.createdAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span
                      className={`font-semibold ${
                        inq.status === 'Accepted'
                          ? 'text-[#15803D]'
                          : inq.status === 'Declined'
                            ? 'text-[#B91C1C]'
                            : 'text-[#B45309]'
                      }`}
                    >
                      {inq.status}
                    </span>
                  </div>
                  <h3 className="font-display text-base font-semibold text-[#141413]">
                    {inq.productTitle}
                  </h3>
                  <p className="text-sm text-[#4A4945]">"{inq.message}"</p>
                  <p className="text-xs text-[#666560]">
                    From <strong className="text-[#141413]">{inq.buyerName}</strong> ({inq.buyerPhone}) · Offer:{' '}
                    <strong className="font-mono tabular-nums text-[#141413]">
                      {formatPrice(inq.offerPriceNgn, currency)}
                    </strong>
                  </p>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => onUpdateInquiryStatus(inq.id, 'Accepted')}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      inq.status === 'Accepted'
                        ? 'bg-[#15803D] text-white border-[#15803D]'
                        : 'bg-white text-[#141413] border-[#D8D4CA] hover:border-[#15803D]'
                    }`}
                  >
                    <Check className="w-3.5 h-3.5" />
                    <span>Accept Offer</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onUpdateInquiryStatus(inq.id, 'Declined')}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium border transition-colors cursor-pointer ${
                      inq.status === 'Declined'
                        ? 'bg-[#B91C1C] text-white border-[#B91C1C]'
                        : 'bg-white text-[#4A4945] border-[#D8D4CA] hover:border-[#B91C1C]'
                    }`}
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Add / Edit Listing Modal */}
      {editorOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="editor-title"
          className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-[2px]"
        >
          <div className="w-full max-w-2xl max-h-[92vh] overflow-y-auto bg-[#FAF9F6] border border-[#E6E3DC] rounded-2xl shadow-2xl">
            <div className="sticky top-0 z-10 px-6 py-4 bg-white border-b border-[#E6E3DC] flex items-center justify-between">
              <h2
                id="editor-title"
                className="font-display text-lg font-bold text-[#141413]"
              >
                {draft.id ? 'Edit Listing' : 'Create New Listing'}
              </h2>
              <button
                type="button"
                aria-label="Close listing editor"
                onClick={() => setEditorOpen(false)}
                className="w-9 h-9 rounded-lg border border-[#E6E3DC] flex items-center justify-center text-[#141413] hover:bg-[#F2EFE9] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveSubmit} className="p-6 space-y-5">
              {formError && (
                <p className="text-xs font-medium text-[#B91C1C]">
                  {formError}
                </p>
              )}

              {/* Listing Type Toggle */}
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#666560] mb-2">
                  Marketplace Channel
                </p>
                <div className="grid grid-cols-2 gap-2.5">
                  {(
                    [
                      {
                        id: 'retail',
                        title: 'Retail Store Item',
                        sub: 'Fixed price · Add to Bag & Checkout',
                      },
                      {
                        id: 'classified',
                        title: 'Direct Classified',
                        sub: 'Local pickup · Accept Buyer Offers',
                      },
                    ] as const
                  ).map((mode) => {
                    const active = draft.listingType === mode.id;
                    return (
                      <button
                        key={mode.id}
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({ ...d, listingType: mode.id }))
                        }
                        className={`p-3 rounded-xl border text-left transition-colors cursor-pointer ${
                          active
                            ? 'bg-white border-[#141413] ring-1 ring-[#141413]'
                            : 'bg-white border-[#E6E3DC] hover:border-[#B5B0A6]'
                        }`}
                      >
                        <p className="text-sm font-semibold text-[#141413]">
                          {mode.title}
                        </p>
                        <p className="text-xs text-[#666560] mt-0.5">
                          {mode.sub}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#666560] mb-1">
                    Product Title
                  </label>
                  <input
                    type="text"
                    value={draft.title}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, title: e.target.value }))
                    }
                    placeholder="e.g. Minimalist Titanium Watch"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D8D4CA] bg-white focus:outline-none focus:border-[#141413]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#666560] mb-1">
                    Brand / Maker
                  </label>
                  <input
                    type="text"
                    value={draft.brand}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, brand: e.target.value }))
                    }
                    placeholder="e.g. Meridian Time"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D8D4CA] bg-white focus:outline-none focus:border-[#141413]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#666560] mb-1">
                    Seller Name
                  </label>
                  <input
                    type="text"
                    value={draft.sellerName}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, sellerName: e.target.value }))
                    }
                    placeholder="Store or seller name"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D8D4CA] bg-white focus:outline-none focus:border-[#141413]"
                  />
                </div>

                <div>
                  <label className="block text-xs text-[#666560] mb-1">
                    Category
                  </label>
                  <select
                    value={draft.category}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        category: e.target.value as ProductCategory,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D8D4CA] bg-white focus:outline-none focus:border-[#141413]"
                  >
                    <option value="Electronics">Electronics</option>
                    <option value="Computing">Computing</option>
                    <option value="Audio">Audio</option>
                    <option value="Fashion">Fashion</option>
                    <option value="Home & Living">Home &amp; Living</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[#666560] mb-1">
                    Condition
                  </label>
                  <select
                    value={draft.condition}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        condition: e.target.value as ProductCondition,
                      }))
                    }
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D8D4CA] bg-white focus:outline-none focus:border-[#141413]"
                  >
                    <option value="Brand New">Brand New</option>
                    <option value="Used — Like New">Used — Like New</option>
                    <option value="Refurbished">Refurbished</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs text-[#666560] mb-1">
                    Price (NGN ₦)
                  </label>
                  <input
                    type="number"
                    min={500}
                    step={500}
                    value={draft.priceNgn}
                    onChange={(e) =>
                      setDraft((d) => ({
                        ...d,
                        priceNgn: Number(e.target.value) || 0,
                      }))
                    }
                    className="w-full px-3 py-2 font-mono tabular-nums text-sm rounded-lg border border-[#D8D4CA] bg-white focus:outline-none focus:border-[#141413]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-[#666560] mb-1">
                      Stock Qty
                    </label>
                    <input
                      type="number"
                      min={0}
                      value={draft.stock}
                      onChange={(e) =>
                        setDraft((d) => ({
                          ...d,
                          stock: Number(e.target.value) || 0,
                        }))
                      }
                      className="w-full px-3 py-2 font-mono tabular-nums text-sm rounded-lg border border-[#D8D4CA] bg-white focus:outline-none focus:border-[#141413]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-[#666560] mb-1">
                      City
                    </label>
                    <select
                      value={draft.city}
                      onChange={(e) =>
                        setDraft((d) => ({ ...d, city: e.target.value }))
                      }
                      className="w-full px-3 py-2 text-sm rounded-lg border border-[#D8D4CA] bg-white focus:outline-none focus:border-[#141413]"
                    >
                      <option value="Lagos">Lagos</option>
                      <option value="Abuja">Abuja</option>
                      <option value="Port Harcourt">Port Harcourt</option>
                      <option value="Ibadan">Ibadan</option>
                    </select>
                  </div>
                </div>

                <div className="sm:col-span-2">
                  <label className="block text-xs text-[#666560] mb-1">
                    Variants (comma-separated)
                  </label>
                  <input
                    type="text"
                    value={draft.variantsText}
                    onChange={(e) =>
                      setDraft((d) => ({ ...d, variantsText: e.target.value }))
                    }
                    placeholder="e.g. Obsidian Black, Brushed Silver"
                    className="w-full px-3 py-2 text-sm rounded-lg border border-[#D8D4CA] bg-white focus:outline-none focus:border-[#141413]"
                  />
                </div>
              </div>

              {/* Visual Picker */}
              <div>
                <p className="text-xs font-medium uppercase tracking-wider text-[#666560] mb-2">
                  Studio Visual
                </p>
                <div className="grid grid-cols-4 gap-2.5">
                  {VISUAL_CHOICES.map((choice) => {
                    const active = draft.visualKey === choice.key;
                    return (
                      <button
                        key={choice.key}
                        type="button"
                        onClick={() =>
                          setDraft((d) => ({ ...d, visualKey: choice.key }))
                        }
                        className={`rounded-lg overflow-hidden border text-left transition-all cursor-pointer ${
                          active
                            ? 'border-[#C84B31] ring-2 ring-[#C84B31]/40'
                            : 'border-[#E6E3DC] hover:border-[#141413]'
                        }`}
                      >
                        <div className="aspect-[4/3] bg-[#F2EFE9]">
                          <ProductVisual
                            visualKey={choice.key}
                            alt={choice.label}
                          />
                        </div>
                        <p className="px-2 py-1 text-[11px] font-medium text-[#141413] truncate bg-white">
                          {choice.label}
                        </p>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <label className="block text-xs text-[#666560] mb-1">
                  Description
                </label>
                <textarea
                  rows={3}
                  value={draft.description}
                  onChange={(e) =>
                    setDraft((d) => ({ ...d, description: e.target.value }))
                  }
                  placeholder="Describe specs, condition, warranty, or meetup terms..."
                  className="w-full px-3 py-2 text-sm rounded-lg border border-[#D8D4CA] bg-white focus:outline-none focus:border-[#141413]"
                />
              </div>

              <div className="flex items-center justify-end gap-3 pt-2 border-t border-[#E6E3DC]">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="px-4 py-2.5 rounded-lg border border-[#D8D4CA] text-sm font-medium text-[#4A4945] hover:bg-[#F2EFE9] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-lg bg-[#C84B31] text-white text-sm font-semibold hover:bg-[#B03E26] cursor-pointer"
                >
                  {draft.id ? 'Save Changes' : 'Publish Listing'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
