import { useMemo, useState } from 'react';
import { MapPin, Plus, Search } from 'lucide-react';
import { CurrencyCode, Product, ProductCondition } from '../types/marketplace';
import { ProductCard } from './ProductCard';

interface ClassifiedsViewProps {
  products: Product[];
  currency: CurrencyCode;
  onInspectProduct: (product: Product) => void;
  onPostClassified: () => void;
}

const CITIES = ['All Cities', 'Lagos', 'Abuja', 'Port Harcourt', 'Ibadan'];
const CONDITIONS: ('All Conditions' | ProductCondition)[] = [
  'All Conditions',
  'Brand New',
  'Used — Like New',
  'Refurbished',
];

export function ClassifiedsView({
  products,
  currency,
  onInspectProduct,
  onPostClassified,
}: ClassifiedsViewProps) {
  const [city, setCity] = useState('All Cities');
  const [condition, setCondition] = useState<'All Conditions' | ProductCondition>(
    'All Conditions'
  );
  const [query, setQuery] = useState('');

  const listings = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      if (!p.active || p.listingType !== 'classified') return false;
      if (city !== 'All Cities' && p.city !== city) return false;
      if (condition !== 'All Conditions' && p.condition !== condition)
        return false;
      if (q) {
        const hay =
          `${p.title} ${p.brand} ${p.city} ${p.sellerName} ${p.description}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [products, city, condition, query]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[#E6E3DC]">
        <div className="space-y-1.5">
          <p className="text-xs font-medium uppercase tracking-widest text-[#666560]">
            Peer-to-Peer &amp; Local Meetups
          </p>
          <h1 className="font-display text-3xl font-bold text-[#141413]">
            Direct Classifieds
          </h1>
          <p className="text-sm text-[#4A4945] max-w-xl">
            Inspect verified pre-owned and local merchant items by city, then submit a direct offer or arrange an in-person inspection.
          </p>
        </div>

        <button
          type="button"
          onClick={onPostClassified}
          className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-lg bg-[#C84B31] text-white text-sm font-semibold hover:bg-[#B03E26] transition-colors whitespace-nowrap shrink-0 self-start sm:self-auto cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Post Classified Listing</span>
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-2">
          {CITIES.map((c) => {
            const active = city === c;
            return (
              <button
                key={c}
                type="button"
                onClick={() => setCity(c)}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#141413] text-[#FAF9F6]'
                    : 'bg-white border border-[#E6E3DC] text-[#4A4945] hover:border-[#141413]'
                }`}
              >
                {c !== 'All Cities' && <MapPin className="w-3 h-3" />}
                <span>{c}</span>
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="relative flex-1 sm:w-56 sm:flex-initial">
            <Search className="w-4 h-4 text-[#666560] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search local listings..."
              aria-label="Search classified listings"
              className="w-full pl-9 pr-3 py-2 min-h-[40px] text-sm rounded-lg border border-[#D8D4CA] bg-white focus:outline-none focus:border-[#141413]"
            />
          </div>

          <select
            aria-label="Filter by condition"
            value={condition}
            onChange={(e) =>
              setCondition(
                e.target.value as 'All Conditions' | ProductCondition
              )
            }
            className="px-3 py-2 min-h-[40px] text-sm rounded-lg border border-[#D8D4CA] bg-white text-[#141413] focus:outline-none focus:border-[#141413] cursor-pointer"
          >
            {CONDITIONS.map((cond) => (
              <option key={cond} value={cond}>
                {cond}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results Grid */}
      {listings.length === 0 ? (
        <div className="bg-white border border-[#E6E3DC] rounded-xl p-12 text-center space-y-3">
          <p className="font-display text-lg font-semibold text-[#141413]">
            No classified listings match these filters
          </p>
          <p className="text-sm text-[#666560]">
            Widen your city selection or post a new direct listing via Seller Hub.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {listings.map((item) => (
            <ProductCard
              key={item.id}
              product={item}
              currency={currency}
              onInspect={onInspectProduct}
              onQuickAdd={onInspectProduct}
            />
          ))}
        </div>
      )}
    </div>
  );
}
