import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  PackageCheck,
  Search,
  Truck,
  XCircle,
} from 'lucide-react';
import { CurrencyCode, Order, OrderStatus } from '../types/marketplace';
import { formatPrice, formatShortDate } from '../utils/formatters';
import { ProductVisual } from './ProductVisual';

interface OrdersViewProps {
  orders: Order[];
  currency: CurrencyCode;
  highlightedOrderId?: string | null;
  onContinueShopping: () => void;
}

const PROGRESS_STAGES: OrderStatus[] = [
  'Placed',
  'Confirmed',
  'Dispatched',
  'Delivered',
];

function StatusLabel({ status }: { status: OrderStatus }) {
  if (status === 'Delivered') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#15803D]">
        <CheckCircle2 className="w-4 h-4" />
        <span>Delivered</span>
      </span>
    );
  }
  if (status === 'Dispatched') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B45309]">
        <Truck className="w-4 h-4" />
        <span>Dispatched</span>
      </span>
    );
  }
  if (status === 'Confirmed') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#1D4ED8]">
        <PackageCheck className="w-4 h-4" />
        <span>Confirmed</span>
      </span>
    );
  }
  if (status === 'Cancelled') {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#B91C1C]">
        <XCircle className="w-4 h-4" />
        <span>Cancelled</span>
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#4A4945]">
      <Clock className="w-4 h-4" />
      <span>Order Placed</span>
    </span>
  );
}

export function OrdersView({
  orders,
  currency,
  highlightedOrderId,
  onContinueShopping,
}: OrdersViewProps) {
  const [search, setSearch] = useState('');

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return orders;
    return orders.filter(
      (o) =>
        o.id.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.city.toLowerCase().includes(q)
    );
  }, [orders, search]);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E6E3DC]">
        <div className="space-y-1">
          <p className="text-xs font-medium uppercase tracking-widest text-[#666560]">
            Fulfillment &amp; Receipts
          </p>
          <h1 className="font-display text-3xl font-bold text-[#141413]">
            Order Tracking
          </h1>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-[#666560] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Track by Order ID or city..."
            aria-label="Search orders"
            className="w-full pl-9 pr-3 py-2 min-h-[40px] text-sm rounded-lg border border-[#D8D4CA] bg-white focus:outline-none focus:border-[#141413]"
          />
        </div>
      </div>

      {filteredOrders.length === 0 ? (
        <div className="bg-white border border-[#E6E3DC] rounded-xl p-12 text-center space-y-4">
          <p className="font-display text-lg font-semibold text-[#141413]">
            No orders found
          </p>
          <p className="text-sm text-[#666560]">
            Place an order from the storefront to inspect live fulfillment steps and receipts here.
          </p>
          <button
            type="button"
            onClick={onContinueShopping}
            className="px-4 py-2.5 rounded-lg bg-[#141413] text-[#FAF9F6] text-xs font-medium cursor-pointer"
          >
            Go to Shop
          </button>
        </div>
      ) : (
        <div className="space-y-6">
          {filteredOrders.map((order) => {
            const stageIdx = PROGRESS_STAGES.indexOf(order.status);
            const isRecent = highlightedOrderId === order.id;

            return (
              <article
                key={order.id}
                className={`bg-white border rounded-xl overflow-hidden ${
                  isRecent ? 'border-[#C84B31]' : 'border-[#E6E3DC]'
                }`}
              >
                {/* Header */}
                <div className="px-6 py-4 bg-[#FAF9F6] border-b border-[#E6E3DC] flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3 text-sm">
                    <span className="font-mono tabular-nums font-bold text-[#141413]">
                      {order.id}
                    </span>
                    <span aria-hidden="true" className="text-[#9E9B93]">
                      ·
                    </span>
                    <span className="text-[#666560]">
                      {formatShortDate(order.createdAt)}
                    </span>
                    <span aria-hidden="true" className="text-[#9E9B93]">
                      ·
                    </span>
                    <span className="text-[#4A4945]">{order.paymentMethod}</span>
                  </div>

                  <StatusLabel status={order.status} />
                </div>

                {/* Progress Timeline (for non-cancelled orders) */}
                {order.status !== 'Cancelled' && (
                  <div className="px-6 py-4 border-b border-[#F0EDE6] grid grid-cols-4 gap-2">
                    {PROGRESS_STAGES.map((stage, idx) => {
                      const reached = stageIdx >= idx;
                      return (
                        <div key={stage} className="space-y-1.5">
                          <div
                            className={`h-1.5 rounded-full transition-colors ${
                              reached ? 'bg-[#141413]' : 'bg-[#EAE7DF]'
                            }`}
                          />
                          <p
                            className={`text-xs font-medium ${
                              reached ? 'text-[#141413]' : 'text-[#8C8982]'
                            }`}
                          >
                            {stage}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Items & Delivery */}
                <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6">
                  <ul className="lg:col-span-7 divide-y divide-[#F0EDE6]">
                    {order.items.map((item) => (
                      <li
                        key={`${order.id}-${item.productId}-${item.variant}`}
                        className="py-3 first:pt-0 last:pb-0 flex items-center gap-4"
                      >
                        <div className="w-16 h-12 rounded-md overflow-hidden bg-[#F2EFE9] border border-[#E6E3DC] shrink-0">
                          <ProductVisual
                            visualKey={item.visualKey}
                            alt={item.title}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-display text-sm font-semibold text-[#141413] truncate">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#666560]">
                            {item.variant} · Qty {item.quantity} · {item.sku}
                          </p>
                        </div>
                        <p className="font-mono tabular-nums text-sm font-medium text-[#141413] shrink-0">
                          {formatPrice(
                            item.unitPriceNgn * item.quantity,
                            currency
                          )}
                        </p>
                      </li>
                    ))}
                  </ul>

                  <div className="lg:col-span-5 lg:pl-6 lg:border-l border-[#F0EDE6] flex flex-col justify-between gap-4 text-sm">
                    <div className="space-y-1">
                      <p className="text-xs font-medium uppercase tracking-wider text-[#666560]">
                        Recipient &amp; Destination
                      </p>
                      <p className="font-medium text-[#141413]">
                        {order.customerName} · {order.customerPhone}
                      </p>
                      <p className="text-[#4A4945]">
                        {order.deliveryAddress}, {order.city}
                      </p>
                      {order.deliveryNote && (
                        <p className="text-xs text-[#666560] pt-1">
                          Note: {order.deliveryNote}
                        </p>
                      )}
                    </div>

                    <div className="pt-3 border-t border-[#F0EDE6] flex items-center justify-between">
                      <span className="text-[#666560]">Order Total</span>
                      <span className="font-mono tabular-nums text-base font-bold text-[#141413]">
                        {formatPrice(order.totalNgn, currency)}
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
