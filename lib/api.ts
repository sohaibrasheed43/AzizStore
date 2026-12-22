import { createClient } from '@supabase/supabase-js';
import type { Category, Coupon, Deal, Order, Product, Review, Settings } from './types';

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export const USE_SUPABASE = Boolean(supabaseUrl && supabaseAnonKey) || process.env.NODE_ENV === 'production';
export const supabase = supabaseUrl && supabaseAnonKey ? createClient(supabaseUrl, supabaseAnonKey) : null;

export class ApiError extends Error {
  constructor(message: string, public status = 400) {
    super(message);
  }
}

function client() {
  if (!supabase) throw new ApiError('Supabase is not configured. Add the project URL and anon key to .env.local.', 503);
  return supabase;
}

function check<T>(result: { data: T; error: { message: string } | null }): T {
  if (result.error) throw new ApiError(result.error.message);
  return result.data;
}

const categoryFromRow = (row: any): Category => ({
  id: row.id, slug: row.slug, name: row.name, blurb: row.blurb ?? '', image: row.image ?? '', sort: row.sort,
});

const productFromRow = (row: any): Product => ({
  id: row.id, slug: row.slug, name: row.name, local: row.local_name ?? '', urdu: row.urdu_name ?? '',
  categoryId: row.category_id, description: row.description ?? '', origin: row.origin ?? '',
  taste: row.taste ?? '', uses: row.uses ?? '', nutrition: row.nutrition ?? [], storage: row.storage ?? '',
  images: (row.product_images ?? []).sort((a: any, b: any) => a.sort - b.sort).map((image: any) => ({ src: image.src, alt: image.alt })),
  variants: (row.product_variants ?? []).map((variant: any) => ({
    id: variant.id, label: variant.label, grams: variant.grams, price: variant.price,
    compareAt: variant.compare_at, stock: variant.stock, sku: variant.sku ?? '',
  })),
  heapKind: row.heap_kind, badge: row.badge, visible: row.visible, popularity: row.popularity,
  createdAt: row.created_at,
});

const dealFromRow = (row: any): Deal => ({
  id: row.id, tab: row.tab, title: row.title, blurb: row.blurb, image: row.image,
  items: (row.deal_items ?? []).map((item: any) => ({ productId: item.product_id, variantId: item.variant_id, qty: item.qty })),
  price: row.price, packLabel: row.pack_label, ends: row.ends, tint: row.tint,
});

const reviewFromRow = (row: any): Review => ({
  id: row.id, productId: row.product_id, name: row.name, city: row.city, stars: row.stars,
  text: row.text, approved: row.approved, createdAt: row.created_at,
});

const couponFromRow = (row: any): Coupon => ({
  id: row.id, code: row.code, type: row.type, value: row.value, minOrder: row.min_order,
  expires: row.expires, uses: row.uses, limit: row.use_limit, active: row.active,
});

const settingsFromRow = (row: any): Settings => ({
  storeName: row.store_name, whatsapp: row.whatsapp ?? '', sellerName: row.seller_name ?? '',
  bulkFromGrams: row.bulk_from_grams ?? 1000, phone: row.phone ?? '', address: row.address ?? '',
  topBar: row.top_bar ?? '', freeDeliveryAmount: row.free_delivery_amount, deliveryFees: row.delivery_fees,
});

const orderFromRow = (row: any): Order => ({
  id: row.id, number: row.number, name: row.name, phone: row.phone, email: row.email ?? undefined,
  city: row.city, address: row.address, landmark: row.landmark ?? undefined, notes: row.notes ?? undefined,
  items: (row.order_items ?? []).map((item: any) => ({
    productId: item.product_id, variantId: item.variant_id, dealId: item.deal_id,
    name: item.name, weight: item.weight, price: item.price, qty: item.qty,
  })),
  subtotal: row.subtotal, discount: row.discount, deliveryFee: row.delivery_fee, total: row.total,
  coupon: row.coupon, status: row.status,
  events: (row.order_status_events ?? []).map((event: any) => ({ status: event.status, at: event.at })),
  createdAt: row.created_at,
});

async function catalog() {
  const db = client();
  const [categories, products, deals, reviews, settings] = await Promise.all([
    db.from('categories').select('*').order('sort'),
    db.from('products').select('*, product_variants(*), product_images(*)').order('popularity', { ascending: false }),
    db.from('deals').select('*, deal_items(*)').eq('active', true),
    db.from('reviews').select('*').order('created_at', { ascending: false }),
    db.from('settings').select('*').eq('id', 1).single(),
  ]);
  return {
    categories: check(categories)!.map(categoryFromRow),
    products: check(products)!.map(productFromRow),
    deals: check(deals)!.map(dealFromRow),
    reviews: check(reviews)!.map(reviewFromRow),
    settings: settingsFromRow(check(settings)!),
  };
}

async function adminData() {
  const db = client();
  const { data: userResult, error: userError } = await db.auth.getUser();
  if (userError || !userResult.user) throw new ApiError('Your admin session has expired. Please sign in again.', 401);
  const admin = check(await db.from('admins').select('user_id').eq('user_id', userResult.user.id).maybeSingle());
  if (!admin) throw new ApiError('This account is not authorized to access the store admin.', 403);
  const [data, orders, coupons] = await Promise.all([
    catalog(),
    db.from('orders').select('*, order_items(*), order_status_events(*)').order('created_at', { ascending: false }),
    db.from('coupons').select('*').order('code'),
  ]);
  return { ...data, orders: check(orders)!.map(orderFromRow), coupons: check(coupons)!.map(couponFromRow) };
}

async function saveProduct(product: Product) {
  const db = client();
  const row = check(await db.from('products').upsert({
    id: product.id, slug: product.slug, name: product.name, local_name: product.local, urdu_name: product.urdu,
    category_id: product.categoryId || null, description: product.description, origin: product.origin,
    taste: product.taste, uses: product.uses, nutrition: product.nutrition, storage: product.storage,
    heap_kind: product.heapKind, badge: product.badge, visible: product.visible, popularity: product.popularity,
    created_at: product.createdAt,
  }).select('id').single())!;

  const variants = product.variants.map((variant) => ({
    id: variant.id, product_id: row.id, label: variant.label, grams: variant.grams,
    price: variant.price, compare_at: variant.compareAt ?? null, stock: variant.stock, sku: variant.sku || null,
  }));
  check(await db.from('product_variants').upsert(variants));
  const existingVariants = check(await db.from('product_variants').select('id').eq('product_id', row.id))!;
  const variantIds = new Set(variants.map((variant) => variant.id));
  const removedVariantIds = existingVariants.filter((variant) => !variantIds.has(variant.id)).map((variant) => variant.id);
  if (removedVariantIds.length) {
    check(await db.from('product_variants').delete().in('id', removedVariantIds));
  }

  check(await db.from('product_images').delete().eq('product_id', row.id));
  const images = await Promise.all(product.images.map(async (image, sort) => {
    let src = image.src;
    if (src.startsWith('data:')) {
      const response = await fetch(src);
      const blob = await response.blob();
      const extension = blob.type.split('/')[1] || 'png';
      const path = `${row.id}/${crypto.randomUUID()}.${extension}`;
      check(await db.storage.from('product-images').upload(path, blob, { contentType: blob.type, upsert: false }));
      src = db.storage.from('product-images').getPublicUrl(path).data.publicUrl;
    }
    return { product_id: row.id, src, alt: image.alt, sort };
  }));
  if (images.length) check(await db.from('product_images').insert(images));
}

async function saveCoupon(coupon: Coupon) {
  const db = client();
  check(await db.from('coupons').upsert({
    id: coupon.id, code: coupon.code, type: coupon.type, value: coupon.value,
    min_order: coupon.minOrder, expires: coupon.expires, uses: coupon.uses,
    use_limit: coupon.limit, active: coupon.active,
  }));
}

async function runApi<T>(path: string, opts: { method?: string; body?: unknown } = {}): Promise<T> {
  const db = client();
  const method = opts.method ?? 'GET';
  const body = opts.body as any;

  if (path === '/catalog' && method === 'GET') return await catalog() as T;
  if (path === '/admin/data' && method === 'GET') return await adminData() as T;

  if (path === '/admin/login' && method === 'POST') {
    const { data: auth, error: authError } = await db.auth.signInWithPassword({ email: body.email, password: body.password });
    if (authError) throw new ApiError(authError.message, 401);
    if (!auth.user || !auth.session) throw new ApiError('Supabase did not return an authenticated session.', 401);
    const admin = check(await db.from('admins').select('email').eq('user_id', auth.user.id).maybeSingle());
    if (!admin) {
      await db.auth.signOut();
      throw new ApiError('This account is not authorized to access the store admin.', 403);
    }
    return { token: auth.session.access_token, email: admin.email } as T;
  }

  if (path === '/coupons/check' && method === 'POST') {
    const result = check(await db.rpc('check_coupon', { p_code: body.code, p_subtotal: body.subtotal })) as any;
    if (!result.ok) throw new ApiError(result.message);
    if (result.coupon) result.coupon = couponFromRow(result.coupon);
    return result as T;
  }

  if (path === '/orders' && method === 'POST') {
    const rows = check(await db.rpc('place_order', {
      p_name: body.name, p_phone: body.phone, p_email: body.email ?? null, p_city: body.city,
      p_address: body.address, p_landmark: body.landmark ?? null, p_notes: body.notes ?? null,
      p_items: body.items.map((item: any) => ({
        variant_id: item.variantId, deal_id: item.dealId, qty: item.qty,
      })),
      p_coupon: body.coupon ?? null,
    })) as { order_number: string }[];
    const result = rows[0];
    if (!result) throw new ApiError('Supabase did not return the new order number.');
    const order = check(await db.rpc('track_order_details', { p_number: result.order_number, p_phone: body.phone }));
    if (!order) throw new ApiError('The order was created but could not be loaded. Please contact the shop with your order number.');
    return { order: orderFromRow(order) } as T;
  }

  if (path.startsWith('/orders/track?') && method === 'GET') {
    const params = new URLSearchParams(path.slice(path.indexOf('?') + 1));
    const order = check(await db.rpc('track_order_details', {
      p_number: params.get('number'), p_phone: params.get('phone'),
    }));
    if (!order) throw new ApiError('We couldn’t find an order with that number and phone.', 404);
    return { order: orderFromRow(order) } as T;
  }

  if (path === '/reviews' && method === 'POST') {
    check(await db.from('reviews').insert({
      product_id: body.productId, name: body.name, city: body.city, stars: body.stars, text: body.text, approved: false,
    }));
    return {} as T;
  }

  const orderStatus = path.match(/^\/admin\/orders\/([^/]+)\/status$/);
  if (orderStatus && method === 'PATCH') {
    check(await db.from('orders').update({ status: body.status }).eq('id', orderStatus[1]));
    return {} as T;
  }

  const product = path.match(/^\/admin\/products\/([^/]+)$/);
  if (product && method === 'PUT') {
    await saveProduct(body as Product);
    return {} as T;
  }

  const category = path.match(/^\/admin\/categories\/([^/]+)$/);
  if (category && method === 'PUT') {
    check(await db.from('categories').upsert({
      id: body.id, slug: body.slug, name: body.name, blurb: body.blurb, image: body.image, sort: body.sort,
    }));
    return {} as T;
  }

  if (path === '/admin/categories/order' && method === 'POST') {
    for (const [index, id] of (body.ids as string[]).entries()) {
      check(await db.from('categories').update({ sort: index + 1 }).eq('id', id));
    }
    return {} as T;
  }

  const coupon = path.match(/^\/admin\/coupons\/([^/]+)$/);
  if (coupon && method === 'PUT') {
    await saveCoupon(body as Coupon);
    return {} as T;
  }
  if (coupon && method === 'DELETE') {
    check(await db.from('coupons').delete().eq('id', coupon[1]));
    return {} as T;
  }

  const review = path.match(/^\/admin\/reviews\/([^/]+)$/);
  if (review && method === 'PATCH') {
    check(await db.from('reviews').update({ approved: body.approved }).eq('id', review[1]));
    return {} as T;
  }
  if (review && method === 'DELETE') {
    check(await db.from('reviews').delete().eq('id', review[1]));
    return {} as T;
  }

  if (path === '/admin/settings' && method === 'PUT') {
    check(await db.from('settings').upsert({
      id: 1, store_name: body.storeName, whatsapp: body.whatsapp, seller_name: body.sellerName,
      bulk_from_grams: body.bulkFromGrams, phone: body.phone, address: body.address, top_bar: body.topBar,
      free_delivery_amount: body.freeDeliveryAmount, delivery_fees: body.deliveryFees,
    }));
    return {} as T;
  }

  throw new ApiError(`Unsupported Supabase operation: ${method} ${path}`, 404);
}

export async function api<T = unknown>(path: string, opts: { method?: string; body?: unknown; token?: string } = {}): Promise<T> {
  try {
    return await runApi<T>(path, opts);
  } catch (error) {
    if (error instanceof ApiError) throw error;
    throw new ApiError(error instanceof Error ? error.message : 'Supabase request failed.');
  }
}
