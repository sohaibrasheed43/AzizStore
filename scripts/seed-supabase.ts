import { createClient } from '@supabase/supabase-js';
import * as seed from '../lib/seed';

const url = process.env.SUPABASE_URL;
const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!url || !serviceRoleKey) {
  throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY before running the seed script.');
}

const db = createClient(url, serviceRoleKey, { auth: { persistSession: false } });

async function save<T>(query: PromiseLike<{ error: { message: string } | null; data: T }>) {
  const { error } = await query;
  if (error) throw new Error(error.message);
}

async function main() {
  await save(db.from('categories').upsert(seed.categories.map((category) => ({
    id: category.id, slug: category.slug, name: category.name, blurb: category.blurb, image: category.image, sort: category.sort,
  }))));

  for (const product of seed.products) {
    await save(db.from('products').upsert({
      id: product.id, slug: product.slug, name: product.name, local_name: product.local, urdu_name: product.urdu,
      category_id: product.categoryId, description: product.description, origin: product.origin, taste: product.taste,
      uses: product.uses, nutrition: product.nutrition, storage: product.storage, heap_kind: product.heapKind,
      badge: product.badge, visible: product.visible, popularity: product.popularity, created_at: product.createdAt,
    }));
    await save(db.from('product_variants').upsert(product.variants.map((variant) => ({
      id: variant.id, product_id: product.id, label: variant.label, grams: variant.grams, price: variant.price,
      compare_at: variant.compareAt ?? null, stock: variant.stock, sku: variant.sku || null,
    }))));
    await save(db.from('product_images').delete().eq('product_id', product.id));
    if (product.images.length) {
      await save(db.from('product_images').insert(product.images.map((image, sort) => ({
        product_id: product.id, src: image.src, alt: image.alt, sort,
      }))));
    }
  }

  for (const deal of seed.deals) {
    await save(db.from('deals').upsert({
      id: deal.id, tab: deal.tab, title: deal.title, blurb: deal.blurb, image: deal.image,
      price: deal.price, pack_label: deal.packLabel, ends: deal.ends, tint: deal.tint, active: true,
    }));
    await save(db.from('deal_items').delete().eq('deal_id', deal.id));
    await save(db.from('deal_items').insert(deal.items.map((item) => ({
      deal_id: deal.id, product_id: item.productId, variant_id: item.variantId, qty: item.qty,
    }))));
  }

  await save(db.from('coupons').upsert(seed.coupons.map((coupon) => ({
    id: coupon.id, code: coupon.code, type: coupon.type, value: coupon.value, min_order: coupon.minOrder,
    expires: coupon.expires, uses: coupon.uses, use_limit: coupon.limit, active: coupon.active,
  }))));
  await save(db.from('reviews').upsert(seed.reviews.map((review) => ({
    id: review.id, product_id: review.productId, name: review.name, city: review.city, stars: review.stars,
    text: review.text, approved: review.approved, created_at: review.createdAt,
  }))));
  await save(db.from('settings').upsert({
    id: 1, store_name: seed.settings.storeName, whatsapp: seed.settings.whatsapp, seller_name: seed.settings.sellerName,
    bulk_from_grams: seed.settings.bulkFromGrams, phone: seed.settings.phone, address: seed.settings.address,
    top_bar: seed.settings.topBar, free_delivery_amount: seed.settings.freeDeliveryAmount,
    delivery_fees: seed.settings.deliveryFees,
  }));
  console.log('Supabase catalogue, deals, settings, coupons, and sample reviews are seeded. No sample orders were created.');
}

main().catch((error: unknown) => {
  console.error('Supabase seed failed:', error);
  process.exitCode = 1;
});
