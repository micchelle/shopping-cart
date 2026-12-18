import { useEffect, useState } from 'react';
import {
  INITIAL_INQUIRIES,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
} from '../data/seedCatalog';
import {
  CartItem,
  CurrencyCode,
  InquiryStatus,
  Order,
  OrderStatus,
  PaymentMethod,
  Product,
  SellerInquiry,
} from '../types/marketplace';
import { generateOrderId, generateSku } from '../utils/formatters';

const STORAGE_KEYS = {
  products: 'koramarket_products_v1',
  seededIds: 'koramarket_seeded_ids_v1',
  cart: 'koramarket_cart_v1',
  orders: 'koramarket_orders_v1',
  inquiries: 'koramarket_inquiries_v1',
  currency: 'koramarket_currency_v1',
} as const;

export const FREE_SHIPPING_THRESHOLD_NGN = 150000;
export const FLAT_SHIPPING_FEE_NGN = 4500;

function readStorage<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function loadSyncedProducts(): Product[] {
  const stored = readStorage<Product[] | null>(STORAGE_KEYS.products, null);
  if (!stored) {
    try {
      window.localStorage.setItem(
        STORAGE_KEYS.seededIds,
        JSON.stringify(INITIAL_PRODUCTS.map((p) => p.id))
      );
    } catch {
      // Ignore storage quota errors
    }
    return INITIAL_PRODUCTS;
  }

  const seededIds = new Set(
    readStorage<string[]>(
      STORAGE_KEYS.seededIds,
      stored.map((p) => p.id)
    )
  );
  const existingIds = new Set(stored.map((p) => p.id));
  const newlyAddedSeeds = INITIAL_PRODUCTS.filter(
    (p) => !seededIds.has(p.id) && !existingIds.has(p.id)
  );

  if (newlyAddedSeeds.length === 0) {
    return stored;
  }

  const updatedSeededIds = [
    ...Array.from(seededIds),
    ...newlyAddedSeeds.map((p) => p.id),
  ];
  try {
    window.localStorage.setItem(
      STORAGE_KEYS.seededIds,
      JSON.stringify(updatedSeededIds)
    );
  } catch {
    // Ignore storage quota errors
  }

  return [...stored, ...newlyAddedSeeds];
}

export interface CheckoutInput {
  customerName: string;
  customerPhone: string;
  deliveryAddress: string;
  city: string;
  deliveryNote?: string;
  paymentMethod: PaymentMethod;
}

export interface ProductDraft {
  id?: string;
  title: string;
  brand: string;
  category: Product['category'];
  listingType: Product['listingType'];
  condition: Product['condition'];
  priceNgn: number;
  stock: number;
  city: string;
  sellerName: string;
  visualKey: Product['visualKey'];
  description: string;
  variantsText: string;
}

export function useMarketplaceStore() {
  const [products, setProducts] = useState<Product[]>(loadSyncedProducts);
  const [cart, setCart] = useState<CartItem[]>(() =>
    readStorage(STORAGE_KEYS.cart, [])
  );
  const [orders, setOrders] = useState<Order[]>(() =>
    readStorage(STORAGE_KEYS.orders, INITIAL_ORDERS)
  );
  const [inquiries, setInquiries] = useState<SellerInquiry[]>(() =>
    readStorage(STORAGE_KEYS.inquiries, INITIAL_INQUIRIES)
  );
  const [currency, setCurrency] = useState<CurrencyCode>(() =>
    readStorage(STORAGE_KEYS.currency, 'NGN')
  );

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.products, JSON.stringify(products));
    } catch {
      // Ignore storage quota errors
    }
  }, [products]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.cart, JSON.stringify(cart));
    } catch {
      // Ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.orders, JSON.stringify(orders));
    } catch {
      // Ignore storage quota errors
    }
  }, [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.inquiries, JSON.stringify(inquiries));
    } catch {
      // Ignore storage quota errors
    }
  }, [inquiries]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEYS.currency, JSON.stringify(currency));
    } catch {
      // Ignore storage quota errors
    }
  }, [currency]);

  const addToCart = (productId: string, variant: string, quantity = 1) => {
    const product = products.find((p) => p.id === productId);
    if (!product || product.stock <= 0) return;

    setCart((prev) => {
      const existingIndex = prev.findIndex(
        (item) => item.productId === productId && item.variant === variant
      );
      if (existingIndex > -1) {
        const next = [...prev];
        const currentQty = next[existingIndex].quantity;
        next[existingIndex] = {
          ...next[existingIndex],
          quantity: Math.min(product.stock, currentQty + quantity),
        };
        return next;
      }
      return [
        ...prev,
        {
          productId,
          variant: variant || product.variants[0] || 'Standard',
          quantity: Math.min(product.stock, Math.max(1, quantity)),
        },
      ];
    });
  };

  const updateCartQuantity = (
    productId: string,
    variant: string,
    delta: number
  ) => {
    const product = products.find((p) => p.id === productId);
    const maxStock = product?.stock ?? 99;

    setCart((prev) =>
      prev
        .map((item) => {
          if (item.productId === productId && item.variant === variant) {
            const nextQty = item.quantity + delta;
            if (nextQty <= 0) return null;
            return { ...item, quantity: Math.min(maxStock, nextQty) };
          }
          return item;
        })
        .filter((item): item is CartItem => item !== null)
    );
  };

  const removeFromCart = (productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter(
        (item) => !(item.productId === productId && item.variant === variant)
      )
    );
  };

  const placeOrder = (input: CheckoutInput): Order | null => {
    if (cart.length === 0) return null;

    const orderItems = cart
      .map((item) => {
        const product = products.find((p) => p.id === item.productId);
        if (!product) return null;
        return {
          productId: product.id,
          sku: product.sku,
          title: product.title,
          variant: item.variant,
          quantity: Math.min(item.quantity, Math.max(1, product.stock)),
          unitPriceNgn: product.priceNgn,
          visualKey: product.visualKey,
        };
      })
      .filter((x): x is NonNullable<typeof x> => x !== null);

    if (orderItems.length === 0) return null;

    const subtotalNgn = orderItems.reduce(
      (sum, item) => sum + item.unitPriceNgn * item.quantity,
      0
    );
    const shippingNgn =
      subtotalNgn >= FREE_SHIPPING_THRESHOLD_NGN ? 0 : FLAT_SHIPPING_FEE_NGN;

    const newOrder: Order = {
      id: generateOrderId(),
      createdAt: new Date().toISOString(),
      status: 'Placed',
      paymentMethod: input.paymentMethod,
      customerName: input.customerName.trim(),
      customerPhone: input.customerPhone.trim(),
      deliveryAddress: input.deliveryAddress.trim(),
      city: input.city.trim(),
      deliveryNote: input.deliveryNote?.trim() || undefined,
      subtotalNgn,
      shippingNgn,
      totalNgn: subtotalNgn + shippingNgn,
      items: orderItems,
    };

    // Decrement product stock cleanly
    setProducts((prev) =>
      prev.map((prod) => {
        const orderedQty = orderItems
          .filter((oi) => oi.productId === prod.id)
          .reduce((acc, oi) => acc + oi.quantity, 0);
        if (orderedQty === 0) return prod;
        return {
          ...prod,
          stock: Math.max(0, prod.stock - orderedQty),
        };
      })
    );

    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    return newOrder;
  };

  const updateOrderStatus = (orderId: string, status: OrderStatus) => {
    setOrders((prev) =>
      prev.map((order) => (order.id === orderId ? { ...order, status } : order))
    );
  };

  const submitInquiry = (
    product: Product,
    buyerName: string,
    buyerPhone: string,
    offerPriceNgn: number,
    message: string
  ): SellerInquiry => {
    const inquiry: SellerInquiry = {
      id: `INQ-${Math.floor(100 + Math.random() * 900)}`,
      productId: product.id,
      productTitle: product.title,
      buyerName: buyerName.trim(),
      buyerPhone: buyerPhone.trim(),
      offerPriceNgn,
      message: message.trim(),
      status: 'Pending',
      createdAt: new Date().toISOString(),
    };
    setInquiries((prev) => [inquiry, ...prev]);
    return inquiry;
  };

  const updateInquiryStatus = (inquiryId: string, status: InquiryStatus) => {
    setInquiries((prev) =>
      prev.map((inq) => (inq.id === inquiryId ? { ...inq, status } : inq))
    );
  };

  const saveProduct = (draft: ProductDraft): Product => {
    const variants = draft.variantsText
      .split(',')
      .map((v) => v.trim())
      .filter(Boolean);

    if (draft.id) {
      let updatedItem: Product | null = null;
      setProducts((prev) =>
        prev.map((p) => {
          if (p.id !== draft.id) return p;
          updatedItem = {
            ...p,
            title: draft.title.trim(),
            brand: draft.brand.trim() || 'Independent Seller',
            category: draft.category,
            listingType: draft.listingType,
            condition: draft.condition,
            priceNgn: Math.max(500, Math.round(draft.priceNgn)),
            stock: Math.max(0, Math.round(draft.stock)),
            city: draft.city.trim() || 'Lagos',
            sellerName: draft.sellerName.trim() || 'Kora Seller',
            visualKey: draft.visualKey,
            description: draft.description.trim(),
            variants: variants.length > 0 ? variants : ['Standard'],
          };
          return updatedItem;
        })
      );
      return updatedItem!;
    }

    const created: Product = {
      id: `prod-${Date.now().toString(36)}`,
      sku: generateSku(draft.category),
      title: draft.title.trim(),
      brand: draft.brand.trim() || 'Independent Seller',
      category: draft.category,
      listingType: draft.listingType,
      condition: draft.condition,
      priceNgn: Math.max(500, Math.round(draft.priceNgn)),
      stock: Math.max(0, Math.round(draft.stock)),
      city: draft.city.trim() || 'Lagos',
      sellerName: draft.sellerName.trim() || 'Kora Seller',
      sellerVerified: true,
      visualKey: draft.visualKey,
      description: draft.description.trim(),
      specs: [
        { label: 'Condition', value: draft.condition },
        { label: 'Location', value: draft.city.trim() || 'Lagos' },
        {
          label: 'Listing Type',
          value: draft.listingType === 'retail' ? 'Verified Retail' : 'Direct Classified',
        },
      ],
      variants: variants.length > 0 ? variants : ['Standard'],
      active: true,
      createdAt: new Date().toISOString(),
    };

    setProducts((prev) => [created, ...prev]);
    return created;
  };

  const adjustProductStock = (productId: string, delta: number) => {
    setProducts((prev) =>
      prev.map((p) =>
        p.id === productId ? { ...p, stock: Math.max(0, p.stock + delta) } : p
      )
    );
  };

  const toggleProductActive = (productId: string) => {
    setProducts((prev) =>
      prev.map((p) => (p.id === productId ? { ...p, active: !p.active } : p))
    );
  };

  const deleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    setCart((prev) => prev.filter((c) => c.productId !== productId));
  };

  const resetDemoData = () => {
    setProducts(INITIAL_PRODUCTS);
    setOrders(INITIAL_ORDERS);
    setInquiries(INITIAL_INQUIRIES);
    setCart([]);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return {
    products,
    cart,
    cartCount,
    orders,
    inquiries,
    currency,
    setCurrency,
    addToCart,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
    updateOrderStatus,
    submitInquiry,
    updateInquiryStatus,
    saveProduct,
    adjustProductStock,
    toggleProductActive,
    deleteProduct,
    resetDemoData,
  };
}
