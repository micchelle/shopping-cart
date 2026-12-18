export type MarketplaceView = 'shop' | 'classifieds' | 'orders' | 'seller';

export type ListingType = 'retail' | 'classified';

export type ProductCondition = 'Brand New' | 'Used — Like New' | 'Refurbished';

export type ProductCategory =
  | 'Electronics'
  | 'Computing'
  | 'Home & Living'
  | 'Fashion'
  | 'Audio';

export type CurrencyCode = 'NGN' | 'USD';

export type VisualAssetKey =
  | 'hero'
  | 'headphones'
  | 'espresso'
  | 'leather_tote'
  | 'keyboard'
  | 'smartwatch'
  | 'laptop'
  | 'speaker'
  | 'sneakers'
  | 'camera'
  | 'kettle'
  | 'boots'
  | 'svg_lamp'
  | 'svg_carafe'
  | 'svg_stand';

export interface Product {
  id: string;
  sku: string;
  title: string;
  brand: string;
  category: ProductCategory;
  listingType: ListingType;
  condition: ProductCondition;
  priceNgn: number;
  stock: number;
  city: string;
  sellerName: string;
  sellerVerified: boolean;
  visualKey: VisualAssetKey;
  description: string;
  specs: { label: string; value: string }[];
  variants: string[];
  active: boolean;
  createdAt: string;
}

export interface CartItem {
  productId: string;
  variant: string;
  quantity: number;
}

export type OrderStatus =
  | 'Placed'
  | 'Confirmed'
  | 'Dispatched'
  | 'Delivered'
  | 'Cancelled';

export type PaymentMethod = 'Pay on Delivery' | 'Card / Bank Transfer';

export interface OrderItemSnapshot {
  productId: string;
  sku: string;
  title: string;
  variant: string;
  quantity: number;
  unitPriceNgn: number;
  visualKey: VisualAssetKey;
}

export interface Order {
  id: string;
  createdAt: string;
  status: OrderStatus;
  paymentMethod: PaymentMethod;
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  deliveryNote?: string;
  subtotalNgn: number;
  shippingNgn: number;
  totalNgn: number;
  items: OrderItemSnapshot[];
}

export type InquiryStatus = 'Pending' | 'Accepted' | 'Declined';

export interface SellerInquiry {
  id: string;
  productId: string;
  productTitle: string;
  buyerName: string;
  buyerPhone: string;
  offerPriceNgn: number;
  message: string;
  status: InquiryStatus;
  createdAt: string;
}
