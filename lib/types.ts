// App models map to the tables in supabase/schema.sql.

export type HeapKind = 'almond' | 'cashew' | 'pistachio' | 'walnut' | 'raisin' | 'date' | 'apricot' | 'fig';

export type Category = {
  id: string;
  slug: string;
  name: string;
  blurb: string;
  image: string;
  sort: number;
};

export type Variant = {
  id: string;
  label: string; // "250g", "500g", "1kg"
  grams: number;
  price: number;
  compareAt?: number | null;
  stock: number;
  sku: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string; // English, e.g. "Almonds"
  local: string; // Roman Urdu, e.g. "Badam"
  urdu: string; // Nastaliq, e.g. "بادام"
  categoryId: string;
  description: string;
  origin: string;
  taste: string;
  uses: string;
  nutrition: { label: string; value: string }[];
  storage: string;
  images: { src: string; alt: string }[];
  variants: Variant[];
  heapKind?: HeapKind | null;
  badge?: 'Best seller' | 'New' | 'Sale' | null;
  visible: boolean;
  popularity: number;
  createdAt: string;
};

export type Review = {
  id: string;
  productId: string;
  name: string;
  city: string;
  stars: number;
  text: string;
  approved: boolean;
  createdAt: string;
};

export type OrderStatus = 'pending' | 'confirmed' | 'shipped' | 'delivered' | 'cancelled';

export type OrderItem = {
  productId: string | null;
  variantId: string | null;
  dealId?: string | null;
  name: string;
  weight: string;
  price: number;
  qty: number;
};

export type Order = {
  id: string;
  number: string;
  name: string;
  phone: string;
  email?: string;
  city: string;
  address: string;
  landmark?: string;
  notes?: string;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  deliveryFee: number;
  total: number;
  coupon?: string | null;
  status: OrderStatus;
  events: { status: OrderStatus; at: string }[];
  createdAt: string;
};

export type Coupon = {
  id: string;
  code: string;
  type: 'percent' | 'fixed';
  value: number;
  minOrder: number;
  expires: string | null;
  uses: number;
  limit: number | null;
  active: boolean;
};

export type Deal = {
  id: string;
  tab: string; // the little label on the card tab, e.g. "YUM!"
  title: string;
  blurb: string;
  image: string;
  items: { productId: string; variantId: string; qty: number }[];
  price: number;
  packLabel: string; // e.g. "1kg in total"
  ends: string; // e.g. "Till Sunday"
  tint: 'oat' | 'sage' | 'mist';
};

export type Settings = {
  storeName: string;
  whatsapp: string;
  sellerName: string;
  bulkFromGrams: number; // above this, per product, offer a WhatsApp chat for bulk price / custom order
  phone: string;
  address: string;
  topBar: string;
  freeDeliveryAmount: number;
  deliveryFees: Record<string, number>;
};

export type CartLine = {
  key: string; // variantId or deal:<id>
  productId?: string;
  variantId?: string;
  dealId?: string;
  qty: number;
};
