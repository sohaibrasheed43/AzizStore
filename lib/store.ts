'use client';

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import * as seed from './seed';
import { USE_SUPABASE, api, supabase } from './api';
import type { CartLine, Category, Coupon, Deal, Order, OrderStatus, Product, Review, Settings } from './types';

/*
  The local browser store remains available for an unconfigured development demo.
  Configured deployments use Supabase as the source of truth.
*/

type CheckoutForm = { name: string; phone: string; email?: string; city: string; address: string; landmark?: string; notes?: string };

type State = {
  products: Product[];
  categories: Category[];
  reviews: Review[];
  orders: Order[];
  coupons: Coupon[];
  deals: Deal[];
  settings: Settings;
  cart: CartLine[];
  couponCode: string | null;
  cartOpen: boolean;
  cartBump: number;
  admin: { email: string; token?: string } | null;
  ready: boolean; // catalogue loaded (always true in demo mode)

  // storefront
  setCartOpen: (open: boolean) => void;
  addToCart: (line: Omit<CartLine, 'key' | 'qty'>, qty?: number) => void;
  setQty: (key: string, qty: number) => void;
  removeLine: (key: string) => void;
  applyCoupon: (code: string) => Promise<{ ok: boolean; message: string }>;
  clearCoupon: () => void;
  placeOrder: (form: CheckoutForm) => Promise<{ ok: true; number: string } | { ok: false; message: string }>;
  loadCatalog: () => Promise<void>;
  loadAdmin: () => Promise<void>;
  addReview: (r: Omit<Review, 'id' | 'approved' | 'createdAt'>) => void;

  // admin
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => void;
  setOrderStatus: (id: string, status: OrderStatus) => void;
  upsertProduct: (p: Product) => void;
  duplicateProduct: (id: string) => string;
  upsertCategory: (c: Category) => void;
  moveCategory: (id: string, dir: -1 | 1) => void;
  upsertCoupon: (c: Coupon) => void;
  deleteCoupon: (id: string) => void;
  setReview: (id: string, patch: Partial<Review>) => void;
  deleteReview: (id: string) => void;
  updateSettings: (s: Partial<Settings>) => void;
  resetDemo: () => void;
};

const initial = () => ({
  products: USE_SUPABASE ? [] : seed.products,
  categories: USE_SUPABASE ? [] : seed.categories,
  reviews: USE_SUPABASE ? [] : seed.reviews,
  orders: USE_SUPABASE ? [] : seed.orders,
  coupons: USE_SUPABASE ? [] : seed.coupons,
  deals: USE_SUPABASE ? [] : seed.deals,
  settings: seed.settings,
  cart: [] as CartLine[],
  couponCode: null as string | null,
  cartOpen: false,
  cartBump: 0,
  admin: null as { email: string; token?: string } | null,
  ready: !USE_SUPABASE,
});

export const useStore = create<State>()(
  persist(
    (set, get) => {
      // Admin changes go to Supabase, then reload so the screen matches the database.
      const remote = async (method: string, path: string, body?: unknown) => {
        try { await api(path, { method, body, token: get().admin?.token }); }
        catch (e) { if (typeof window !== 'undefined') window.alert((e as Error).message); }
        await get().loadAdmin();
      };
      return {
      ...initial(),

      setCartOpen: (open) => set({ cartOpen: open }),

      addToCart: (line, qty = 1) => {
        const key = line.dealId ? `deal:${line.dealId}` : line.variantId!;
        const cart = [...get().cart];
        const found = cart.find((l) => l.key === key);
        if (found) found.qty += qty;
        else cart.push({ ...line, key, qty });
        set({ cart, cartBump: get().cartBump + 1 });
      },
      setQty: (key, qty) => set({ cart: get().cart.map((l) => (l.key === key ? { ...l, qty: Math.max(1, Math.min(20, qty)) } : l)) }),
      removeLine: (key) => set({ cart: get().cart.filter((l) => l.key !== key) }),

      applyCoupon: async (code) => {
        const { subtotal } = cartTotals(get());
        if (USE_SUPABASE) {
          try {
            const r = await api<{ coupon: Coupon; message: string }>('/coupons/check', { method: 'POST', body: { code, subtotal } });
            set({ couponCode: r.coupon.code, coupons: [...get().coupons.filter((x) => x.code !== r.coupon.code), r.coupon] });
            return { ok: true, message: r.message };
          } catch (e) { return { ok: false, message: (e as Error).message }; }
        }
        const c = get().coupons.find((x) => x.code.toLowerCase() === code.trim().toLowerCase());
        const problem = couponProblem(c, subtotal);
        if (problem) return { ok: false, message: problem };
        set({ couponCode: c!.code });
        return { ok: true, message: `${c!.code} applied` };
      },
      clearCoupon: () => set({ couponCode: null }),

      placeOrder: async (form) => {
        const s = get();
        const lines = resolveCart(s);
        if (!lines.length) return { ok: false, message: 'Your cart is empty.' };
        if (USE_SUPABASE) {
          try {
            const r = await api<{ order: Order }>('/orders', { method: 'POST', body: { ...form, coupon: s.couponCode, items: s.cart.map((l) => (l.dealId ? { dealId: l.dealId, qty: l.qty } : { variantId: l.variantId, qty: l.qty })) } });
            set({ orders: [r.order, ...get().orders.filter((o) => o.id !== r.order.id)], cart: [], couponCode: null, cartOpen: false });
            get().loadCatalog().catch((e) => {
              if (typeof window !== 'undefined') window.alert((e as Error).message);
            });
            return { ok: true, number: r.order.number };
          } catch (e) { return { ok: false, message: (e as Error).message }; }
        }
        // stock check, across deals and single items
        const need: Record<string, number> = {};
        for (const l of lines) for (const u of l.units) need[u.variantId] = (need[u.variantId] ?? 0) + u.qty * l.qty;
        for (const [vid, q] of Object.entries(need)) {
          const v = s.products.flatMap((p) => p.variants).find((x) => x.id === vid);
          if (!v || v.stock < q) return { ok: false, message: `Sorry, we only have ${v?.stock ?? 0} left of one item. Please lower the quantity.` };
        }
        const t = cartTotals(s, form.city);
        const nextNum = Math.max(1000, ...s.orders.map((o) => parseInt(o.number.split('-')[1]))) + 1;
        const now = new Date().toISOString();
        const order: Order = {
          id: `o${nextNum}`, number: `AZ-${nextNum}`, ...form,
          items: lines.map((l) => ({ productId: l.productId ?? null, variantId: l.variantId ?? null, dealId: l.dealId ?? null, name: l.name, weight: l.weight, price: l.price, qty: l.qty })),
          subtotal: t.subtotal, discount: t.discount, deliveryFee: t.delivery, total: t.total, coupon: t.coupon?.code ?? null,
          status: 'pending', events: [{ status: 'pending', at: now }], createdAt: now,
        };
        set({
          orders: [order, ...s.orders],
          products: s.products.map((p) => ({ ...p, variants: p.variants.map((v) => (need[v.id] ? { ...v, stock: v.stock - need[v.id] } : v)) })),
          coupons: s.coupons.map((c) => (c.code === t.coupon?.code ? { ...c, uses: c.uses + 1 } : c)),
          cart: [], couponCode: null, cartOpen: false,
        });
        return { ok: true, number: order.number };
      },

      addReview: (r) => {
        if (USE_SUPABASE) {
          api('/reviews', { method: 'POST', body: r }).catch((e) => {
            if (typeof window !== 'undefined') window.alert((e as Error).message);
          });
          return;
        }
        set({ reviews: [{ ...r, id: `r${Date.now()}`, approved: false, createdAt: new Date().toISOString() }, ...get().reviews] });
      },

      loadCatalog: async () => {
        if (!USE_SUPABASE) return;
        const d = await api<Pick<State, 'products' | 'categories' | 'deals' | 'reviews' | 'settings'>>('/catalog');
        // keep the admin's full lists if an admin is signed in; loadAdmin refreshes those
        set(get().admin ? { deals: d.deals, settings: d.settings, ready: true } : { ...d, ready: true });
      },
      loadAdmin: async () => {
        if (!USE_SUPABASE || !get().admin) return;
        try {
          const d = await api<Pick<State, 'products' | 'categories' | 'deals' | 'reviews' | 'orders' | 'coupons' | 'settings'>>('/admin/data');
          set({ ...d, ready: true });
        } catch (e) {
          if ([401, 403].includes((e as { status?: number }).status ?? 0)) set({ admin: null });
          else if (typeof window !== 'undefined') window.alert((e as Error).message);
        }
      },

      login: async (email, password) => {
        if (USE_SUPABASE) {
          try {
            const r = await api<{ token: string; email: string }>('/admin/login', { method: 'POST', body: { email, password } });
            set({ admin: { email: r.email, token: r.token } });
            await get().loadAdmin();
            return true;
          } catch (e) {
            if ((e as { status?: number }).status !== 401 && typeof window !== 'undefined') {
              window.alert((e as Error).message);
            }
            return false;
          }
        }
        // Demo only. Supabase email + password auth replaces this (only emails in the admins table).
        if (email.trim() && password === 'admin123') { set({ admin: { email } }); return true; }
        return false;
      },
      logout: () => {
        set({ admin: null });
        if (USE_SUPABASE) {
          void supabase?.auth.signOut().then(({ error }) => {
            if (error && typeof window !== 'undefined') window.alert(error.message);
            get().loadCatalog();
          });
        }
      },

      setOrderStatus: (id, status) => {
        if (USE_SUPABASE) return void remote('PATCH', `/admin/orders/${id}/status`, { status });
        const s = get();
        const o = s.orders.find((x) => x.id === id);
        if (!o || o.status === status) return;
        let products = s.products;
        if (status === 'cancelled' && o.status !== 'cancelled') {
          // cancelling puts stock back
          const back: Record<string, number> = {};
          for (const it of o.items) {
            if (it.variantId) back[it.variantId] = (back[it.variantId] ?? 0) + it.qty;
            if (it.dealId) {
              const d = s.deals.find((x) => x.id === it.dealId);
              d?.items.forEach((u) => (back[u.variantId] = (back[u.variantId] ?? 0) + u.qty * it.qty));
            }
          }
          products = products.map((p) => ({ ...p, variants: p.variants.map((v) => (back[v.id] ? { ...v, stock: v.stock + back[v.id] } : v)) }));
        }
        set({
          products,
          orders: s.orders.map((x) => (x.id === id ? { ...x, status, events: [...x.events, { status, at: new Date().toISOString() }] } : x)),
        });
      },
      upsertProduct: (p) => {
        if (USE_SUPABASE) remote('PUT', `/admin/products/${p.id}`, p);
        const exists = get().products.some((x) => x.id === p.id);
        set({ products: exists ? get().products.map((x) => (x.id === p.id ? p : x)) : [p, ...get().products] });
      },
      duplicateProduct: (id) => {
        const p = get().products.find((x) => x.id === id)!;
        const nid = `p-${Date.now()}`;
        const slug = `${p.slug}-copy`;
        get().upsertProduct({ ...p, id: nid, slug, name: `${p.name} (copy)`, visible: false, heapKind: null, variants: p.variants.map((v) => ({ ...v, id: `${slug}-${v.label}` })) });
        return nid;
      },
      upsertCategory: (c) => {
        if (USE_SUPABASE) remote('PUT', `/admin/categories/${c.id}`, c);
        const exists = get().categories.some((x) => x.id === c.id);
        set({ categories: exists ? get().categories.map((x) => (x.id === c.id ? c : x)) : [...get().categories, c] });
      },
      moveCategory: (id, dir) => {
        const list = [...get().categories].sort((a, b) => a.sort - b.sort);
        const i = list.findIndex((c) => c.id === id);
        const j = i + dir;
        if (j < 0 || j >= list.length) return;
        [list[i], list[j]] = [list[j], list[i]];
        set({ categories: list.map((c, k) => ({ ...c, sort: k + 1 })) });
        if (USE_SUPABASE) remote('POST', '/admin/categories/order', { ids: list.map((c) => c.id) });
      },
      upsertCoupon: (c) => {
        if (USE_SUPABASE) remote('PUT', `/admin/coupons/${c.id}`, c);
        const exists = get().coupons.some((x) => x.id === c.id);
        set({ coupons: exists ? get().coupons.map((x) => (x.id === c.id ? c : x)) : [c, ...get().coupons] });
      },
      deleteCoupon: (id) => { set({ coupons: get().coupons.filter((c) => c.id !== id) }); if (USE_SUPABASE) remote('DELETE', `/admin/coupons/${id}`); },
      setReview: (id, patch) => { set({ reviews: get().reviews.map((r) => (r.id === id ? { ...r, ...patch } : r)) }); if (USE_SUPABASE) remote('PATCH', `/admin/reviews/${id}`, { approved: patch.approved }); },
      deleteReview: (id) => { set({ reviews: get().reviews.filter((r) => r.id !== id) }); if (USE_SUPABASE) remote('DELETE', `/admin/reviews/${id}`); },
      updateSettings: (patch) => { set({ settings: { ...get().settings, ...patch } }); if (USE_SUPABASE) remote('PUT', '/admin/settings', get().settings); },
      resetDemo: () => { if (USE_SUPABASE) return; set({ ...initial(), admin: get().admin }); },
    };
    },
    {
      name: 'aziz-mart-v2',
      merge: (persisted, current) => { const p = (persisted ?? {}) as Partial<State>; return { ...current, ...p, settings: { ...current.settings, ...(p.settings ?? {}) } }; },
      storage: createJSONStorage(() => localStorage),
      skipHydration: true,
      // With Supabase, the database is the source of truth; persist only the cart and recent orders.
      partialize: (s) => (USE_SUPABASE
        ? { cart: s.cart, couponCode: s.couponCode, admin: s.admin ? { email: s.admin.email } : null, orders: s.orders.slice(0, 5) }
        : { products: s.products, categories: s.categories, reviews: s.reviews, orders: s.orders, coupons: s.coupons, settings: s.settings, cart: s.cart, couponCode: s.couponCode, admin: s.admin }) as Partial<State>,
    },
  ),
);

/* ---------- derived helpers ---------- */

/** wa.me link from any Pakistani number format: 0330..., +92 330..., 92330... */
export const waLink = (phone: string, text?: string) => {
  let d = phone.replace(/\D/g, '');
  if (d.startsWith('00')) d = d.slice(2);
  if (d.startsWith('0')) d = '92' + d.slice(1);
  return `https://wa.me/${d}${text ? `?text=${encodeURIComponent(text)}` : ''}`;
};

export const rs = (n: number) => `Rs ${Math.round(n).toLocaleString('en-PK')}`;

export function couponProblem(c: Coupon | undefined, subtotal: number): string | null {
  if (!c) return 'That code doesn’t exist. Check the spelling?';
  if (!c.active) return 'That code is paused right now.';
  if (c.expires && new Date(c.expires + 'T23:59:59') < new Date()) return 'That code has expired.';
  if (c.limit !== null && c.uses >= c.limit) return 'That code has been used up.';
  if (subtotal < c.minOrder) return `Add ${rs(c.minOrder - subtotal)} more to use this code.`;
  return null;
}

export type ResolvedLine = {
  key: string; productId?: string; variantId?: string; dealId?: string;
  name: string; local?: string; weight: string; price: number; compareAt?: number | null; qty: number; image: string; slug?: string; heapKind?: string | null;
  units: { variantId: string; qty: number }[];
};

export function resolveCart(s: Pick<State, 'cart' | 'products' | 'deals'>): ResolvedLine[] {
  const out: ResolvedLine[] = [];
  for (const l of s.cart) {
    if (l.dealId) {
      const d = s.deals.find((x) => x.id === l.dealId);
      if (!d) continue;
      const compare = d.items.reduce((sum, it) => sum + (s.products.find((p) => p.id === it.productId)?.variants.find((v) => v.id === it.variantId)?.price ?? 0) * it.qty, 0);
      out.push({ key: l.key, dealId: d.id, name: d.title, weight: d.packLabel, price: d.price, compareAt: compare, qty: l.qty, image: d.image, units: d.items.map((i) => ({ variantId: i.variantId, qty: i.qty })) });
    } else {
      const p = s.products.find((x) => x.id === l.productId);
      const v = p?.variants.find((x) => x.id === l.variantId);
      if (!p || !v) continue;
      out.push({ key: l.key, productId: p.id, variantId: v.id, name: p.name, local: p.local, weight: v.label, price: v.price, compareAt: v.compareAt, qty: l.qty, image: p.images[0]?.src, slug: p.slug, heapKind: p.heapKind, units: [{ variantId: v.id, qty: 1 }] });
    }
  }
  return out;
}

export function cartTotals(s: Pick<State, 'cart' | 'products' | 'deals' | 'coupons' | 'couponCode' | 'settings'>, city?: string) {
  const lines = resolveCart(s);
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0);
  const coupon = s.couponCode ? s.coupons.find((c) => c.code === s.couponCode) : undefined;
  const valid = coupon && !couponProblem(coupon, subtotal) ? coupon : undefined;
  const discount = valid ? (valid.type === 'percent' ? Math.round((subtotal * valid.value) / 100) : Math.min(valid.value, subtotal)) : 0;
  const after = subtotal - discount;
  const free = after >= s.settings.freeDeliveryAmount;
  const baseFee = city ? s.settings.deliveryFees[city] ?? s.settings.deliveryFees.Other ?? 400 : s.settings.deliveryFees.Lahore ?? 200;
  const delivery = lines.length === 0 || free ? 0 : baseFee;
  return { lines, subtotal, discount, delivery, total: after + delivery, coupon: valid, count: lines.reduce((n, l) => n + l.qty, 0), toFree: Math.max(0, s.settings.freeDeliveryAmount - after) };
}

export const lowestVariant = (p: Product) => [...p.variants].sort((a, b) => a.price - b.price)[0];
export const inStock = (p: Product) => p.variants.some((v) => v.stock > 0);
export const avgRating = (reviews: Review[], productId: string) => {
  const r = reviews.filter((x) => x.productId === productId && x.approved);
  return { avg: r.length ? r.reduce((s, x) => s + x.stars, 0) / r.length : 0, count: r.length };
};
