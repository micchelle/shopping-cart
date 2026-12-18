import { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { HERO_IMAGE_PATH } from '../data/seedCatalog';
import {
  CurrencyCode,
  ListingType,
  MarketplaceView,
  Product,
  ProductCategory,
} from '../types/marketplace';
import { ProductCard } from './ProductCard';

interface ShopViewProps {
  products: Product[];
  currency: CurrencyCode;
  onChangeCurrency: (currency: CurrencyCode) => void;
  recentlyAddedId: string | null;
  onInspectProduct: (product: Product) => void;
  onQuickAdd: (product: Product) => void;
  onNavigate: (view: MarketplaceView) => void;
}

const CATEGORIES: ('All' | ProductCategory)[] = [
  'All',
  'Audio',
  'Computing',
  'Electronics',
  'Fashion',
  'Home & Living',
];

type SortOption = 'featured' | 'price_asc' | 'price_desc';

export function ShopView({
  products,
  currency,
  onChangeCurrency,
  recentlyAddedId,
  onInspectProduct,
  onQuickAdd,
  onNavigate,
}: ShopViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | ProductCategory
  >('All');
  const [listingFilter, setListingFilter] = useState<'all' | ListingType>(
    'all'
  );
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const activeProducts = useMemo(() => {
    const queryLower = searchQuery.trim().toLowerCase();
    const filtered = products.filter((p) => {
      if (!p.active) return false;
      if (selectedCategory !== 'All' && p.category !== selectedCategory) {
        return false;
      }
      if (listingFilter !== 'all' && p.listingType !== listingFilter) {
        return false;
      }
      if (queryLower) {
        const haystack =
          `${p.title} ${p.brand} ${p.category} ${p.city} ${p.sku} ${p.sellerName}`.toLowerCase();
        if (!haystack.includes(queryLower)) return false;
      }
      return true;
    });

    if (sortBy === 'price_asc') {
      return [...filtered].sort((a, b) => a.priceNgn - b.priceNgn);
    }
    if (sortBy === 'price_desc') {
      return [...filtered].sort((a, b) => b.priceNgn - a.priceNgn);
    }
    return filtered;
  }, [products, searchQuery, selectedCategory, listingFilter, sortBy]);

  return (
    <div className="space-y-14 pb-16">
      {/* Section 1: Storefront Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 sm:pt-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch bg-white border border-[#E6E3DC] rounded-2xl overflow-hidden">
          <div className="lg:col-span-6 p-7 sm:p-10 lg:p-12 flex flex-col justify-between gap-8">
            <div className="space-y-4">
              <p className="text-xs font-medium uppercase tracking-widest text-[#666560]">
                Direct Retail &amp; Verified Classifieds
              </p>
              <h1
                className="font-display font-bold tracking-tight text-[#141413] leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.15rem, 3.6vw, 3.25rem)',
                  textWrap: 'balance',
                }}
              >
                Everyday commerce built for fast local delivery.
              </h1>
              <p className="text-[15px] sm:text-base text-[#4A4945] leading-relaxed max-w-xl">
                Shop brand-new essentials with doorstep dispatch and pay-on-delivery, or negotiate directly with verified local sellers across Lagos, Abuja, Port Harcourt, and Ibadan.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#catalog"
                className="inline-flex items-center gap-2 px-5 py-3 min-h-[44px] rounded-lg bg-[#C84B31] text-white text-sm font-semibold hover:bg-[#B03E26] transition-colors whitespace-nowrap shrink-0"
              >
                <span>Browse Collection</span>
                <ArrowRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={() => onNavigate('seller')}
                className="inline-flex items-center gap-1.5 px-4 py-3 min-h-[44px] rounded-lg border border-[#D8D4CA] text-sm font-medium text-[#141413] hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Manage Storefront
              </button>
            </div>
          </div>

          <div className="lg:col-span-6 min-h-[260px] lg:min-h-[380px] bg-[#EFECE4]">
            <img
              src={HERO_IMAGE_PATH}
              alt="Curated wireless headphones, brass lamp, titanium watch, and leather portfolio on travertine"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
          </div>
        </div>

        {/* Full-Width 4-Column Fulfillment KPI Strip */}
        <div className="mt-6 grid grid-cols-2 lg:grid-cols-4 bg-white border border-[#E6E3DC] rounded-xl divide-y lg:divide-y-0 lg:divide-x divide-[#E6E3DC]">
          <div className="px-5 py-4">
            <p className="font-mono tabular-nums text-lg font-semibold text-[#141413]">
              24–48 hrs
            </p>
            <p className="text-xs text-[#666560] mt-0.5">
              Same-state metro dispatch
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="font-mono tabular-nums text-lg font-semibold text-[#141413]">
              Pay on Delivery
            </p>
            <p className="text-xs text-[#666560] mt-0.5">
              Cash, POS, or instant transfer
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="font-mono tabular-nums text-lg font-semibold text-[#141413]">
              ₦150,000+
            </p>
            <p className="text-xs text-[#666560] mt-0.5">
              Free doorstep courier shipping
            </p>
          </div>
          <div className="px-5 py-4">
            <p className="font-mono tabular-nums text-lg font-semibold text-[#141413]">
              7-Day Return
            </p>
            <p className="text-xs text-[#666560] mt-0.5">
              Verified merchant guarantee
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Search, Category Filters & Product Catalog Grid */}
      <section
        id="catalog"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-7 scroll-mt-20"
      >
        {/* Toolbar */}
        <div className="space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-bold text-[#141413]">
                Marketplace Catalog
              </h2>
              <p className="text-sm text-[#666560] mt-0.5">
                Showing{' '}
                <span className="font-mono tabular-nums font-medium text-[#141413]">
                  {activeProducts.length}
                </span>{' '}
                active listings across retail and peer sellers
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              {/* Search Input */}
              <div className="relative flex-1 sm:w-64 sm:flex-initial">
                <Search className="w-4 h-4 text-[#666560] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search items, city, SKU..."
                  aria-label="Search marketplace catalog"
                  className="w-full pl-9 pr-3 py-2 min-h-[40px] text-sm rounded-lg border border-[#D8D4CA] bg-white focus:outline-none focus:border-[#141413]"
                />
              </div>

              {/* Sort Select */}
              <select
                aria-label="Sort products"
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value as SortOption)}
                className="px-3 py-2 min-h-[40px] text-sm rounded-lg border border-[#D8D4CA] bg-white text-[#141413] focus:outline-none focus:border-[#141413] cursor-pointer"
              >
                <option value="featured">Sort: Featured</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>

              {/* Currency Toggle */}
              <div
                role="group"
                aria-label="Display currency"
                className="inline-flex items-center p-1 bg-[#EFECE4] rounded-lg"
              >
                {(['NGN', 'USD'] as CurrencyCode[]).map((code) => {
                  const active = currency === code;
                  return (
                    <button
                      key={code}
                      type="button"
                      onClick={() => onChangeCurrency(code)}
                      className={`px-2.5 py-1 text-xs font-mono font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        active
                          ? 'bg-white text-[#141413] shadow-xs'
                          : 'text-[#666560] hover:text-[#141413]'
                      }`}
                    >
                      {code}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Segmented Filters Row */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-2 border-t border-[#E6E3DC]">
            <div className="flex items-center gap-1.5 overflow-x-auto pb-1 md:pb-0">
              {CATEGORIES.map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                      active
                        ? 'bg-[#141413] text-[#FAF9F6]'
                        : 'bg-white border border-[#E6E3DC] text-[#4A4945] hover:border-[#141413] hover:text-[#141413]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>

            <div className="inline-flex items-center p-1 bg-[#EFECE4] rounded-lg self-start">
              {(
                [
                  { id: 'all', label: 'All Listings' },
                  { id: 'retail', label: 'Retail Store' },
                  { id: 'classified', label: 'Classifieds' },
                ] as const
              ).map((tab) => {
                const active = listingFilter === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setListingFilter(tab.id)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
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
          </div>
        </div>

        {/* 3-Column Uniform Product Grid */}
        {activeProducts.length === 0 ? (
          <div className="bg-white border border-[#E6E3DC] rounded-xl p-12 text-center space-y-3">
            <p className="font-display text-lg font-semibold text-[#141413]">
              No matching products found
            </p>
            <p className="text-sm text-[#666560] max-w-md mx-auto">
              Try clearing your search query or switching back to all categories and listing modes.
            </p>
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setSelectedCategory('All');
                setListingFilter('all');
              }}
              className="px-4 py-2 rounded-lg bg-[#141413] text-[#FAF9F6] text-xs font-medium cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
            {activeProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                currency={currency}
                justAdded={recentlyAddedId === product.id}
                onInspect={onInspectProduct}
                onQuickAdd={onQuickAdd}
              />
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Secondary Operational Overview */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="bg-white border border-[#E6E3DC] rounded-2xl p-8 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-7 space-y-3">
            <p className="text-xs font-medium uppercase tracking-widest text-[#666560]">
              Unified Storefront &amp; Classifieds Engine
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#141413] leading-tight">
              Run your own retail catalog or list local items in seconds.
            </h2>
            <p className="text-sm sm:text-base text-[#4A4945] leading-relaxed max-w-2xl">
              Use Seller Hub to add new inventory, adjust live stock counts, review buyer offers on classified listings, and dispatch customer orders with real-time receipt tracking.
            </p>
          </div>
          <div className="lg:col-span-5 flex flex-wrap lg:justify-end gap-3">
            <button
              type="button"
              onClick={() => onNavigate('classifieds')}
              className="px-4 py-2.5 min-h-[44px] rounded-lg border border-[#D8D4CA] text-sm font-medium text-[#141413] hover:bg-[#F2EFE9] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Browse Classifieds
            </button>
            <button
              type="button"
              onClick={() => onNavigate('seller')}
              className="px-5 py-2.5 min-h-[44px] rounded-lg bg-[#141413] text-[#FAF9F6] text-sm font-semibold hover:bg-[#C84B31] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
            >
              Open Seller Hub
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
