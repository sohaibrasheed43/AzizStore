-- Run once in the Supabase SQL editor for a new project.
create extension if not exists "pgcrypto";

create table categories (
  id text primary key default gen_random_uuid()::text,
  slug text unique not null,
  name text not null,
  blurb text not null default '',
  image text not null default '',
  sort int not null default 0
);

create table products (
  id text primary key default gen_random_uuid()::text,
  slug text unique not null,
  name text not null,
  local_name text not null default '',
  urdu_name text not null default '',
  category_id text references categories(id) on delete set null,
  description text not null default '',
  origin text not null default '',
  taste text not null default '',
  uses text not null default '',
  nutrition jsonb not null default '[]'::jsonb,
  storage text not null default '',
  heap_kind text check (heap_kind in ('almond','cashew','pistachio','walnut','raisin','date','apricot','fig')),
  badge text check (badge in ('Best seller','New','Sale')),
  visible boolean not null default false,
  popularity int not null default 50,
  created_at timestamptz not null default now()
);
create unique index products_heap_kind_unique on products(heap_kind) where heap_kind is not null;

create table product_variants (
  id text primary key default gen_random_uuid()::text,
  product_id text not null references products(id) on delete cascade,
  label text not null,
  grams int not null check (grams > 0),
  price int not null check (price > 0),
  compare_at int,
  stock int not null default 0 check (stock >= 0),
  sku text unique
);

create table product_images (
  id text primary key default gen_random_uuid()::text,
  product_id text not null references products(id) on delete cascade,
  src text not null,
  alt text not null default '',
  sort int not null default 0
);

create table deals (
  id text primary key default gen_random_uuid()::text,
  tab text not null,
  title text not null,
  blurb text not null default '',
  image text not null default '',
  price int not null check (price > 0),
  pack_label text not null,
  ends text not null default '',
  tint text not null check (tint in ('oat','sage','mist')),
  active boolean not null default true
);

create table deal_items (
  id text primary key default gen_random_uuid()::text,
  deal_id text not null references deals(id) on delete cascade,
  product_id text not null references products(id) on delete restrict,
  variant_id text not null references product_variants(id) on delete restrict,
  qty int not null check (qty between 1 and 20)
);

create table coupons (
  id text primary key default gen_random_uuid()::text,
  code text unique not null,
  type text not null check (type in ('percent','fixed')),
  value int not null check (value > 0),
  min_order int not null default 0,
  expires date,
  uses int not null default 0,
  use_limit int,
  active boolean not null default true
);

create table orders (
  id text primary key default gen_random_uuid()::text,
  number text unique not null,
  name text not null,
  phone text not null check (phone ~ '^03[0-9]{9}$'),
  email text,
  city text not null,
  address text not null,
  landmark text,
  notes text,
  subtotal int not null,
  discount int not null default 0,
  delivery_fee int not null default 0,
  total int not null,
  coupon text,
  status text not null default 'pending' check (status in ('pending','confirmed','shipped','delivered','cancelled')),
  created_at timestamptz not null default now()
);
create index orders_phone_idx on orders(phone);

create table order_items (
  id text primary key default gen_random_uuid()::text,
  order_id text not null references orders(id) on delete cascade,
  product_id text references products(id) on delete set null,
  variant_id text references product_variants(id) on delete set null,
  deal_id text references deals(id) on delete set null,
  name text not null,
  weight text not null,
  price int not null,
  qty int not null check (qty between 1 and 20)
);

create table order_status_events (
  id bigint generated always as identity primary key,
  order_id text not null references orders(id) on delete cascade,
  status text not null check (status in ('pending','confirmed','shipped','delivered','cancelled')),
  at timestamptz not null default now()
);

create table reviews (
  id text primary key default gen_random_uuid()::text,
  product_id text not null references products(id) on delete cascade,
  name text not null check (length(name) between 2 and 40),
  city text not null check (length(city) between 2 and 40),
  stars int not null check (stars between 1 and 5),
  text text not null check (length(text) between 10 and 1000),
  approved boolean not null default false,
  created_at timestamptz not null default now()
);

create table admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  email text not null
);

create table settings (
  id int primary key default 1 check (id = 1),
  store_name text not null default 'Aziz Mart',
  whatsapp text not null default '',
  seller_name text not null default '',
  bulk_from_grams int not null default 1000,
  phone text not null default '',
  address text not null default '',
  top_bar text not null default '',
  free_delivery_amount int not null default 5000,
  delivery_fees jsonb not null default '{"Lahore":200,"Other":400}'::jsonb
);
insert into settings (id) values (1) on conflict do nothing;
create sequence order_number_seq start 1001;

create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from admins where user_id = auth.uid());
$$;

create or replace function check_coupon(p_code text, p_subtotal int)
returns jsonb language plpgsql stable security definer set search_path = public as $$
declare
  c coupons%rowtype;
  message text;
begin
  select * into c from coupons where upper(code) = upper(trim(p_code));
  if not found then message := 'That code doesn’t exist. Check the spelling?';
  elsif not c.active then message := 'That code is paused right now.';
  elsif c.expires is not null and c.expires < current_date then message := 'That code has expired.';
  elsif c.use_limit is not null and c.uses >= c.use_limit then message := 'That code has been used up.';
  elsif p_subtotal < c.min_order then message := 'Add Rs ' || (c.min_order - p_subtotal)::text || ' more to use this code.';
  else return jsonb_build_object('ok', true, 'message', c.code || ' applied', 'coupon', to_jsonb(c));
  end if;
  return jsonb_build_object('ok', false, 'message', message);
end;
$$;
grant execute on function check_coupon(text, int) to anon, authenticated;

-- Prices, discounts, delivery, stock and order creation are checked atomically here.
create or replace function place_order(
  p_name text, p_phone text, p_email text, p_city text, p_address text, p_landmark text, p_notes text,
  p_items jsonb, p_coupon text default null
) returns table (order_number text)
language plpgsql security definer set search_path = public as $$
declare
  v_order_id text;
  v_number text;
  v_subtotal int := 0;
  v_discount int := 0;
  v_fee int;
  v_free int;
  v_coupon coupons%rowtype;
  v_deal deals%rowtype;
  v_variant product_variants%rowtype;
  item jsonb;
  deal_item record;
  quantity int;
begin
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) = 0 then
    raise exception 'Cart is empty';
  end if;
  if length(trim(p_name)) < 3 or p_phone !~ '^03[0-9]{9}$' or length(trim(p_address)) < 10 then
    raise exception 'Please check the name, phone number and delivery address.';
  end if;

  for item in select * from jsonb_array_elements(p_items) loop
    quantity := (item->>'qty')::int;
    if quantity < 1 or quantity > 20 then raise exception 'Invalid item quantity'; end if;
    if item ? 'variant_id' and item->>'variant_id' is not null then
      update product_variants pv set stock = pv.stock - quantity
      from products p where pv.id = item->>'variant_id' and p.id = pv.product_id and p.visible and pv.stock >= quantity
      returning pv.* into v_variant;
      if not found then raise exception 'An item is unavailable or does not have enough stock.'; end if;
      v_subtotal := v_subtotal + v_variant.price * quantity;
    elsif item ? 'deal_id' and item->>'deal_id' is not null then
      select * into v_deal from deals where id = item->>'deal_id' and active;
      if not found then raise exception 'A deal in your cart is no longer available.'; end if;
      if not exists (select 1 from deal_items where deal_id = v_deal.id) then raise exception 'A deal in your cart has no items.'; end if;
      for deal_item in select * from deal_items where deal_id = v_deal.id loop
        update product_variants pv set stock = pv.stock - (deal_item.qty * quantity)
        from products p where pv.id = deal_item.variant_id and p.id = pv.product_id and p.visible and pv.stock >= (deal_item.qty * quantity)
        returning pv.* into v_variant;
        if not found then raise exception 'A deal item is unavailable or does not have enough stock.'; end if;
      end loop;
      v_subtotal := v_subtotal + v_deal.price * quantity;
    else
      raise exception 'Invalid item in cart';
    end if;
  end loop;

  if p_coupon is not null and trim(p_coupon) <> '' then
    select * into v_coupon from coupons where upper(code) = upper(trim(p_coupon)) for update;
    if found and v_coupon.active and (v_coupon.expires is null or v_coupon.expires >= current_date)
       and (v_coupon.use_limit is null or v_coupon.uses < v_coupon.use_limit) and v_subtotal >= v_coupon.min_order then
      v_discount := case when v_coupon.type = 'percent'
        then round(v_subtotal * v_coupon.value / 100.0)
        else least(v_coupon.value, v_subtotal) end;
      update coupons set uses = uses + 1 where id = v_coupon.id;
    else
      p_coupon := null;
    end if;
  end if;

  select free_delivery_amount, coalesce((delivery_fees->>p_city)::int, (delivery_fees->>'Other')::int, 400)
    into v_free, v_fee from settings where id = 1;
  if v_subtotal - v_discount >= v_free then v_fee := 0; end if;
  v_number := 'AZ-' || nextval('order_number_seq');
  insert into orders (number, name, phone, email, city, address, landmark, notes, subtotal, discount, delivery_fee, total, coupon)
  values (v_number, trim(p_name), p_phone, nullif(trim(coalesce(p_email, '')), ''), trim(p_city), trim(p_address),
    nullif(trim(coalesce(p_landmark, '')), ''), nullif(trim(coalesce(p_notes, '')), ''),
    v_subtotal, v_discount, v_fee, v_subtotal - v_discount + v_fee, p_coupon)
  returning id into v_order_id;

  for item in select * from jsonb_array_elements(p_items) loop
    quantity := (item->>'qty')::int;
    if item ? 'variant_id' and item->>'variant_id' is not null then
      select pv.* into v_variant from product_variants pv where pv.id = item->>'variant_id';
      insert into order_items (order_id, product_id, variant_id, name, weight, price, qty)
      values (v_order_id, v_variant.product_id, v_variant.id, (select name from products where id = v_variant.product_id),
        v_variant.label, v_variant.price, quantity);
    else
      select * into v_deal from deals where id = item->>'deal_id';
      insert into order_items (order_id, deal_id, name, weight, price, qty)
      values (v_order_id, v_deal.id, v_deal.title, v_deal.pack_label, v_deal.price, quantity);
    end if;
  end loop;

  insert into order_status_events (order_id, status) values (v_order_id, 'pending');
  return query select v_number;
end;
$$;
grant execute on function place_order(text, text, text, text, text, text, text, jsonb, text) to anon, authenticated;

create or replace function track_order_details(p_number text, p_phone text)
returns jsonb language sql stable security definer set search_path = public as $$
  select to_jsonb(o) ||
    jsonb_build_object(
      'order_items', coalesce((select jsonb_agg(to_jsonb(oi) order by oi.id) from order_items oi where oi.order_id = o.id), '[]'::jsonb),
      'order_status_events', coalesce((select jsonb_agg(to_jsonb(e) order by e.at) from order_status_events e where e.order_id = o.id), '[]'::jsonb)
    )
  from orders o
  where o.number = upper(trim(p_number)) and o.phone = regexp_replace(p_phone, '[\s-]', '', 'g')
  limit 1;
$$;
grant execute on function track_order_details(text, text) to anon, authenticated;

create or replace function restock_on_cancel() returns trigger
language plpgsql security definer set search_path = public as $$
begin
  if new.status = 'cancelled' and old.status <> 'cancelled' then
    update product_variants pv set stock = pv.stock + oi.qty
    from order_items oi where oi.order_id = new.id and oi.variant_id = pv.id;
    update product_variants pv set stock = pv.stock + (di.qty * oi.qty)
    from order_items oi join deal_items di on di.deal_id = oi.deal_id
    where oi.order_id = new.id and oi.deal_id is not null and pv.id = di.variant_id;
  end if;
  if new.status <> old.status then
    insert into order_status_events (order_id, status) values (new.id, new.status);
  end if;
  return new;
end;
$$;
create trigger orders_status_change after update of status on orders for each row execute function restock_on_cancel();

alter table categories enable row level security;
alter table products enable row level security;
alter table product_variants enable row level security;
alter table product_images enable row level security;
alter table deals enable row level security;
alter table deal_items enable row level security;
alter table coupons enable row level security;
alter table orders enable row level security;
alter table order_items enable row level security;
alter table order_status_events enable row level security;
alter table reviews enable row level security;
alter table admins enable row level security;
alter table settings enable row level security;

create policy "read categories" on categories for select using (true);
create policy "read visible products" on products for select using (visible or is_admin());
create policy "read variants" on product_variants for select using (exists (select 1 from products p where p.id = product_id and (p.visible or is_admin())));
create policy "read images" on product_images for select using (true);
create policy "read active deals" on deals for select using (active or is_admin());
create policy "read deal items" on deal_items for select using (exists (select 1 from deals d where d.id = deal_id and (d.active or is_admin())));
create policy "read settings" on settings for select using (true);
create policy "read approved reviews" on reviews for select using (approved or is_admin());
create policy "add review" on reviews for insert with check (approved = false);

create policy "admin categories" on categories for all using (is_admin()) with check (is_admin());
create policy "admin products" on products for all using (is_admin()) with check (is_admin());
create policy "admin variants" on product_variants for all using (is_admin()) with check (is_admin());
create policy "admin images" on product_images for all using (is_admin()) with check (is_admin());
create policy "admin deals" on deals for all using (is_admin()) with check (is_admin());
create policy "admin deal items" on deal_items for all using (is_admin()) with check (is_admin());
create policy "admin coupons" on coupons for all using (is_admin()) with check (is_admin());
create policy "admin orders" on orders for all using (is_admin()) with check (is_admin());
create policy "admin order items" on order_items for all using (is_admin()) with check (is_admin());
create policy "admin events" on order_status_events for all using (is_admin()) with check (is_admin());
create policy "admin reviews" on reviews for update using (is_admin());
create policy "admin reviews delete" on reviews for delete using (is_admin());
create policy "admin settings" on settings for all using (is_admin()) with check (is_admin());
create policy "admins read self" on admins for select using (user_id = auth.uid());

grant usage on schema public to anon, authenticated;
grant select on categories, products, product_variants, product_images, deals, deal_items, reviews, settings to anon, authenticated;
grant insert on reviews to anon, authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

insert into storage.buckets (id, name, public) values ('product-images', 'product-images', true) on conflict do nothing;
create policy "public read product images" on storage.objects for select using (bucket_id = 'product-images');
create policy "admin upload product images" on storage.objects for insert with check (bucket_id = 'product-images' and is_admin());
create policy "admin change product images" on storage.objects for update using (bucket_id = 'product-images' and is_admin());
create policy "admin delete product images" on storage.objects for delete using (bucket_id = 'product-images' and is_admin());
