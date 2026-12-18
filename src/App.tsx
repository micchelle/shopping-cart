import { useState } from 'react';
import { CartDrawer } from './components/CartDrawer';
import { ClassifiedsView } from './components/ClassifiedsView';
import { OrdersView } from './components/OrdersView';
import { ProductDetailModal } from './components/ProductDetailModal';
import { SellerHubView } from './components/SellerHubView';
import { ShopView } from './components/ShopView';
import { TopBar } from './components/TopBar';
import { useMarketplaceStore } from './hooks/useMarketplaceStore';
import {
  ListingType,
  MarketplaceView,
  Order,
  Product,
} from './types/marketplace';

export function App() {
  const store = useMarketplaceStore();
  const [activeView, setActiveView] = useState<MarketplaceView>('shop');
  const [inspectedProductId, setInspectedProductId] = useState<string | null>(
    null
  );
  const [cartOpen, setCartOpen] = useState(false);
  const [recentlyAddedId, setRecentlyAddedId] = useState<string | null>(null);
  const [highlightedOrderId, setHighlightedOrderId] = useState<string | null>(
    null
  );
  const [autoOpenSellerType, setAutoOpenSellerType] =
    useState<ListingType | null>(null);

  const inspectedProduct =
    store.products.find((p) => p.id === inspectedProductId) ?? null;

  const handleQuickAdd = (product: Product) => {
    store.addToCart(product.id, product.variants[0] || 'Standard', 1);
    setRecentlyAddedId(product.id);
    window.setTimeout(() => {
      setRecentlyAddedId((prev) => (prev === product.id ? null : prev));
    }, 1400);
  };

  const handleOrderSuccess = (order: Order) => {
    setCartOpen(false);
    setHighlightedOrderId(order.id);
    setActiveView('orders');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handlePostClassified = () => {
    setAutoOpenSellerType('classified');
    setActiveView('seller');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF9F6] text-[#141413]">
      <TopBar
        activeView={activeView}
        onNavigate={(view) => {
          setActiveView(view);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        cartCount={store.cartCount}
        onOpenCart={() => setCartOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'shop' && (
          <ShopView
            products={store.products}
            currency={store.currency}
            onChangeCurrency={store.setCurrency}
            recentlyAddedId={recentlyAddedId}
            onInspectProduct={(p) => setInspectedProductId(p.id)}
            onQuickAdd={handleQuickAdd}
            onNavigate={(view) => {
              setActiveView(view);
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
          />
        )}

        {activeView === 'classifieds' && (
          <ClassifiedsView
            products={store.products}
            currency={store.currency}
            onInspectProduct={(p) => setInspectedProductId(p.id)}
            onPostClassified={handlePostClassified}
          />
        )}

        {activeView === 'orders' && (
          <OrdersView
            orders={store.orders}
            currency={store.currency}
            highlightedOrderId={highlightedOrderId}
            onContinueShopping={() => setActiveView('shop')}
          />
        )}

        {activeView === 'seller' && (
          <SellerHubView
            products={store.products}
            orders={store.orders}
            inquiries={store.inquiries}
            currency={store.currency}
            autoOpenNewType={autoOpenSellerType}
            onClearAutoOpen={() => setAutoOpenSellerType(null)}
            onSaveProduct={store.saveProduct}
            onAdjustStock={store.adjustProductStock}
            onToggleActive={store.toggleProductActive}
            onDeleteProduct={store.deleteProduct}
            onUpdateOrderStatus={store.updateOrderStatus}
            onUpdateInquiryStatus={store.updateInquiryStatus}
            onResetDemoData={store.resetDemoData}
          />
        )}
      </main>

      <footer className="border-t border-[#E6E3DC] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#666560]">
          <p>
            <strong className="font-display text-[#141413]">KoraMarket</strong> · Retail Storefront &amp; Direct Classifieds Platform
          </p>
          <div className="flex flex-wrap items-center gap-5">
            <button
              type="button"
              onClick={() => setActiveView('shop')}
              className="hover:text-[#141413] cursor-pointer"
            >
              Shop Catalog
            </button>
            <button
              type="button"
              onClick={() => setActiveView('classifieds')}
              className="hover:text-[#141413] cursor-pointer"
            >
              Classifieds
            </button>
            <button
              type="button"
              onClick={() => setActiveView('orders')}
              className="hover:text-[#141413] cursor-pointer"
            >
              Order Tracking
            </button>
            <button
              type="button"
              onClick={() => setActiveView('seller')}
              className="hover:text-[#141413] cursor-pointer"
            >
              Seller Hub
            </button>
          </div>
        </div>
      </footer>

      <ProductDetailModal
        product={inspectedProduct}
        currency={store.currency}
        onClose={() => setInspectedProductId(null)}
        onAddToCart={store.addToCart}
        onSubmitInquiry={store.submitInquiry}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={store.cart}
        products={store.products}
        currency={store.currency}
        onUpdateQuantity={store.updateCartQuantity}
        onRemoveItem={store.removeFromCart}
        onPlaceOrder={store.placeOrder}
        onOrderSuccess={handleOrderSuccess}
      />
    </div>
  );
}

export default App;
