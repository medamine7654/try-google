export type ProductCategory = 'Skincare' | 'Supplements' | 'Suncare';

export interface ProductSizeOption {
  label: string;
  price: number;
  oldPrice?: number;
  pts: number;
}

export interface ProductActiveIngredient {
  code: string;
  label: string;
}

export interface Product {
  id: string;
  sku: string;
  brand: string;
  name: string;
  fullName: string;
  category: ProductCategory;
  isSold: boolean;
  promoBadge?: string;
  promoStyle?: 'primary' | 'secondary-container';
  multiplierBadge?: string;
  price: number;
  oldPrice?: number;
  pts: number;
  stock: number;
  image: string;
  sizes: ProductSizeOption[];
  defaultSizeLabel: string;
  pharmacistNote: string;
  actives: ProductActiveIngredient[];
}

export interface BagItem {
  productId: string;
  name: string;
  brand: string;
  sizeLabel: string;
  price: number;
  pts: number;
  qty: number;
  image: string;
  promoBadge?: string;
}

export interface DealCampaign {
  id: string;
  type: 'Seasonal Sold' | 'Bundle Deal';
  title: string;
  schedule: string;
  description: string;
  discountLabel: string;
  bonusPts: number;
  active: boolean;
}

export interface StoreEvent {
  id: string;
  badge: 'Store Event' | 'Workshop' | 'Consultation';
  title: string;
  dateTime: string;
  location: string;
  seatsBooked: number;
  seatsTotal: number;
  pts: number;
  reserved: boolean;
}

export interface OrderRecord {
  id: string;
  createdAt: string;
  items: BagItem[];
  fulfillment: 'pickup' | 'delivery';
  subtotal: number;
  shippingFee: number;
  discount: number;
  total: number;
  ptsEarned: number;
  ptsRedeemed: number;
}

export type AppView = 'storefront' | 'product-detail' | 'checkout' | 'backoffice';
export type StorefrontTab = 'catalog' | 'deals' | 'loyalty';
export type BackofficePanel = 'articles' | 'deals' | 'events' | 'loyalty';
