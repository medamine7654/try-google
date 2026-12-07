import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  INITIAL_BAG,
  INITIAL_DEALS,
  INITIAL_EVENTS,
  INITIAL_ORDERS,
  INITIAL_PRODUCTS,
} from '../data/initialData';
import {
  AppView,
  BackofficePanel,
  BagItem,
  DealCampaign,
  OrderRecord,
  Product,
  ProductCategory,
  StoreEvent,
  StorefrontTab,
} from '../types/store';

interface PersistedState {
  products: Product[];
  bag: BagItem[];
  deals: DealCampaign[];
  events: StoreEvent[];
  orders: OrderRecord[];
  userPoints: number;
  baseArticleCountOffset: number;
  baseDealCountOffset: number;
  leafMembersCount: number;
  redeemPoints: boolean;
}

const STORAGE_KEY = 'verdant_apothecary_state_v1';

const DEFAULT_PERSISTED: PersistedState = {
  products: INITIAL_PRODUCTS,
  bag: INITIAL_BAG,
  deals: INITIAL_DEALS,
  events: INITIAL_EVENTS,
  orders: INITIAL_ORDERS,
  userPoints: 1240,
  // Stitch Backoffice KPI displays 148 articles (with 6 featured) and 14 deals
  baseArticleCountOffset: 142,
  baseDealCountOffset: 12,
  leafMembersCount: 2840,
  redeemPoints: false,
};

function loadInitialState(): PersistedState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_PERSISTED;
    const parsed = JSON.parse(raw) as Partial<PersistedState>;
    return {
      ...DEFAULT_PERSISTED,
      ...parsed,
      products: Array.isArray(parsed.products) && parsed.products.length > 0 ? parsed.products : INITIAL_PRODUCTS,
      bag: Array.isArray(parsed.bag) ? parsed.bag : INITIAL_BAG,
      deals: Array.isArray(parsed.deals) ? parsed.deals : INITIAL_DEALS,
      events: Array.isArray(parsed.events) ? parsed.events : INITIAL_EVENTS,
      orders: Array.isArray(parsed.orders) ? parsed.orders : INITIAL_ORDERS,
    };
  } catch {
    return DEFAULT_PERSISTED;
  }
}

interface StoreContextValue {
  view: AppView;
  setView: (view: AppView) => void;
  storefrontTab: StorefrontTab;
  setStorefrontTab: (tab: StorefrontTab) => void;
  backofficePanel: BackofficePanel;
  setBackofficePanel: (panel: BackofficePanel) => void;
  selectedProductId: string;
  openProductDetail: (productId: string) => void;
  isBagOpen: boolean;
  setIsBagOpen: (open: boolean) => void;

  products: Product[];
  bag: BagItem[];
  deals: DealCampaign[];
  events: StoreEvent[];
  orders: OrderRecord[];
  userPoints: number;
  redeemPoints: boolean;
  setRedeemPoints: (redeem: boolean) => void;
  totalBagCount: number;
  bagSubtotal: number;
  bagEarnedPts: number;
  activeArticleCount: number;
  activeDealCount: number;
  leafMembersCount: number;

  addToBag: (product: Product, sizeLabel?: string, qty?: number) => void;
  updateBagQty: (productId: string, sizeLabel: string, delta: number) => void;
  removeFromBag: (productId: string, sizeLabel: string) => void;
  toggleEventReservation: (eventId: string) => void;
  placeOrder: (fulfillment: 'pickup' | 'delivery') => OrderRecord;

  createArticle: (input: {
    name: string;
    brand: string;
    category: ProductCategory;
    price: number;
    pts: number;
    stock: number;
    isSold?: boolean;
    promoBadge?: string;
    pharmacistNote?: string;
  }) => void;
  updateArticle: (productId: string, patch: Partial<Product>) => void;
  createDeal: (input: {
    title: string;
    type: 'Seasonal Sold' | 'Bundle Deal';
    discountLabel: string;
    bonusPts: number;
    schedule: string;
    description: string;
  }) => void;
  updateDeal: (dealId: string, patch: Partial<DealCampaign>) => void;
  createEvent: (input: {
    title: string;
    badge: 'Store Event' | 'Workshop' | 'Consultation';
    dateTime: string;
    seatsTotal: number;
    pts: number;
  }) => void;
  updateEvent: (eventId: string, patch: Partial<StoreEvent>) => void;
  resetDemoData: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [state, setState] = useState<PersistedState>(loadInitialState);
  const [view, setView] = useState<AppView>('storefront');
  const [storefrontTab, setStorefrontTab] = useState<StorefrontTab>('catalog');
  const [backofficePanel, setBackofficePanel] = useState<BackofficePanel>('articles');
  const [selectedProductId, setSelectedProductId] = useState<string>(INITIAL_PRODUCTS[0].id);
  const [isBagOpen, setIsBagOpen] = useState<boolean>(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Ignore storage quota errors
    }
  }, [state]);

  const openProductDetail = (productId: string) => {
    setSelectedProductId(productId);
    setView('product-detail');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const setRedeemPoints = (redeem: boolean) => {
    setState((prev) => ({
      ...prev,
      redeemPoints: prev.userPoints >= 500 ? redeem : false,
    }));
  };

  const addToBag = (product: Product, sizeLabel?: string, qty = 1) => {
    const chosenSize =
      product.sizes.find((s) => s.label === sizeLabel) ??
      product.sizes.find((s) => s.label === product.defaultSizeLabel) ??
      product.sizes[0];
    const resolvedSize = chosenSize ? chosenSize.label : product.defaultSizeLabel;
    const unitPrice = chosenSize ? chosenSize.price : product.price;
    const unitPts = chosenSize ? chosenSize.pts : product.pts;

    setState((prev) => {
      const existingIdx = prev.bag.findIndex(
        (item) => item.productId === product.id && item.sizeLabel === resolvedSize
      );
      let nextBag: BagItem[];
      if (existingIdx >= 0) {
        nextBag = prev.bag.map((item, idx) =>
          idx === existingIdx ? { ...item, qty: item.qty + qty } : item
        );
      } else {
        nextBag = [
          ...prev.bag,
          {
            productId: product.id,
            name: product.name,
            brand: product.brand,
            sizeLabel: resolvedSize,
            price: unitPrice,
            pts: unitPts,
            qty,
            image: product.image,
            promoBadge: product.promoBadge,
          },
        ];
      }
      return { ...prev, bag: nextBag };
    });
  };

  const updateBagQty = (productId: string, sizeLabel: string, delta: number) => {
    setState((prev) => {
      const nextBag = prev.bag
        .map((item) =>
          item.productId === productId && item.sizeLabel === sizeLabel
            ? { ...item, qty: item.qty + delta }
            : item
        )
        .filter((item) => item.qty > 0);
      return { ...prev, bag: nextBag };
    });
  };

  const removeFromBag = (productId: string, sizeLabel: string) => {
    setState((prev) => ({
      ...prev,
      bag: prev.bag.filter(
        (item) => !(item.productId === productId && item.sizeLabel === sizeLabel)
      ),
    }));
  };

  const toggleEventReservation = (eventId: string) => {
    setState((prev) => {
      let ptsDelta = 0;
      const nextEvents = prev.events.map((evt) => {
        if (evt.id !== eventId) return evt;
        if (evt.reserved) {
          ptsDelta = -evt.pts;
          return {
            ...evt,
            reserved: false,
            seatsBooked: Math.max(0, evt.seatsBooked - 1),
          };
        }
        if (evt.seatsBooked >= evt.seatsTotal) return evt;
        ptsDelta = evt.pts;
        return {
          ...evt,
          reserved: true,
          seatsBooked: evt.seatsBooked + 1,
        };
      });
      return {
        ...prev,
        events: nextEvents,
        userPoints: Math.max(0, prev.userPoints + ptsDelta),
      };
    });
  };

  const placeOrder = (fulfillment: 'pickup' | 'delivery'): OrderRecord => {
    const subtotal = state.bag.reduce((sum, item) => sum + item.price * item.qty, 0);
    const ptsEarned = state.bag.reduce((sum, item) => sum + item.pts * item.qty, 0);
    const canRedeem = state.redeemPoints && state.userPoints >= 500;
    const ptsRedeemed = canRedeem ? 500 : 0;
    const discount = canRedeem ? 5.0 : 0;
    const shippingFee = fulfillment === 'delivery' ? 3.9 : 0;
    const total = Math.max(0, subtotal + shippingFee - discount);
    const orderNum = 4092 + state.orders.length - 1;

    const record: OrderRecord = {
      id: `VA-${orderNum}`,
      createdAt: 'Just now',
      items: state.bag.map((i) => ({ ...i })),
      fulfillment,
      subtotal,
      shippingFee,
      discount,
      total,
      ptsEarned,
      ptsRedeemed,
    };

    setState((prev) => {
      const updatedProducts = prev.products.map((prod) => {
        const boughtQty = prev.bag
          .filter((b) => b.productId === prod.id)
          .reduce((acc, b) => acc + b.qty, 0);
        if (boughtQty === 0) return prod;
        return { ...prod, stock: Math.max(0, prod.stock - boughtQty) };
      });
      return {
        ...prev,
        products: updatedProducts,
        bag: [],
        redeemPoints: false,
        userPoints: Math.max(0, prev.userPoints - ptsRedeemed + ptsEarned),
        orders: [record, ...prev.orders],
      };
    });

    return record;
  };

  const createArticle: StoreContextValue['createArticle'] = (input) => {
    const id = `prod-${Date.now()}`;
    const skuPrefix =
      input.category === 'Supplements' ? 'SUP' : input.category === 'Suncare' ? 'SUN' : 'SKN';
    const skuNum = String(Math.floor(100 + Math.random() * 899));
    const newProd: Product = {
      id,
      sku: `SKU-${skuPrefix}-${skuNum}`,
      brand: input.brand.trim() || 'Verdant Lab',
      name: input.name.trim(),
      fullName: input.name.trim(),
      category: input.category,
      isSold: Boolean(input.isSold),
      promoBadge: input.promoBadge?.trim() || undefined,
      promoStyle: 'primary',
      price: input.price,
      pts: input.pts,
      stock: input.stock,
      image: '',
      defaultSizeLabel: 'Standard',
      sizes: [{ label: 'Standard', price: input.price, pts: input.pts }],
      pharmacistNote:
        input.pharmacistNote?.trim() ||
        'Pharmacist-selected dermo-cosmetic formulation curated for daily barrier care.',
      actives: [
        { code: 'Clinical', label: 'Dermatologist' },
        { code: 'Pure', label: 'Fragrance-free' },
        { code: 'Verified', label: 'Lab batch' },
      ],
    };
    setState((prev) => ({
      ...prev,
      products: [newProd, ...prev.products],
    }));
  };

  const updateArticle = (productId: string, patch: Partial<Product>) => {
    setState((prev) => ({
      ...prev,
      products: prev.products.map((p) => (p.id === productId ? { ...p, ...patch } : p)),
    }));
  };

  const createDeal: StoreContextValue['createDeal'] = (input) => {
    const newDeal: DealCampaign = {
      id: `deal-${Date.now()}`,
      type: input.type,
      title: input.title.trim(),
      schedule: input.schedule.trim() || 'Just created',
      description:
        input.description.trim() || `Awards +${input.bonusPts} bonus Leaf Points per purchase.`,
      discountLabel: input.discountLabel.trim() || '-20%',
      bonusPts: input.bonusPts,
      active: true,
    };
    setState((prev) => ({
      ...prev,
      deals: [newDeal, ...prev.deals],
    }));
  };

  const updateDeal = (dealId: string, patch: Partial<DealCampaign>) => {
    setState((prev) => ({
      ...prev,
      deals: prev.deals.map((d) => (d.id === dealId ? { ...d, ...patch } : d)),
    }));
  };

  const createEvent: StoreContextValue['createEvent'] = (input) => {
    const newEvent: StoreEvent = {
      id: `evt-${Date.now()}`,
      badge: input.badge,
      title: input.title.trim(),
      dateTime: input.dateTime.trim() || 'Sat, Dec 26 · 10:30 AM',
      location: 'In-store',
      seatsBooked: 0,
      seatsTotal: input.seatsTotal,
      pts: input.pts,
      reserved: false,
    };
    setState((prev) => ({
      ...prev,
      events: [newEvent, ...prev.events],
    }));
  };

  const updateEvent = (eventId: string, patch: Partial<StoreEvent>) => {
    setState((prev) => ({
      ...prev,
      events: prev.events.map((e) => (e.id === eventId ? { ...e, ...patch } : e)),
    }));
  };

  const resetDemoData = () => {
    setState(DEFAULT_PERSISTED);
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // Ignore
    }
  };

  const totalBagCount = useMemo(
    () => state.bag.reduce((sum, item) => sum + item.qty, 0),
    [state.bag]
  );

  const bagSubtotal = useMemo(
    () => state.bag.reduce((sum, item) => sum + item.price * item.qty, 0),
    [state.bag]
  );

  const bagEarnedPts = useMemo(
    () => state.bag.reduce((sum, item) => sum + item.pts * item.qty, 0),
    [state.bag]
  );

  const value: StoreContextValue = {
    view,
    setView,
    storefrontTab,
    setStorefrontTab,
    backofficePanel,
    setBackofficePanel,
    selectedProductId,
    openProductDetail,
    isBagOpen,
    setIsBagOpen,

    products: state.products,
    bag: state.bag,
    deals: state.deals,
    events: state.events,
    orders: state.orders,
    userPoints: state.userPoints,
    redeemPoints: state.redeemPoints,
    setRedeemPoints,
    totalBagCount,
    bagSubtotal,
    bagEarnedPts,
    activeArticleCount: state.baseArticleCountOffset + state.products.length,
    activeDealCount:
      state.baseDealCountOffset + state.deals.filter((d) => d.active).length,
    leafMembersCount: state.leafMembersCount,

    addToBag,
    updateBagQty,
    removeFromBag,
    toggleEventReservation,
    placeOrder,

    createArticle,
    updateArticle,
    createDeal,
    updateDeal,
    createEvent,
    updateEvent,
    resetDemoData,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
