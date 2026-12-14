-- =====================================================================
-- Defnem Kuyumculuk — ilk şema
-- Supabase Dashboard > SQL Editor'e yapıştırıp çalıştır.
-- =====================================================================

-- ---------- Yardımcılar ----------------------------------------------

create extension if not exists "pgcrypto";

-- updated_at alanını otomatik güncelle
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end $$;

-- ---------- Enum'lar --------------------------------------------------

create type public.metal_type   as enum ('altin', 'gumus', 'platin');
create type public.metal_color  as enum ('sari', 'beyaz', 'rose', 'karisik');
create type public.stock_status as enum ('stokta', 'siparise_ozel', 'tukendi');

-- ---------- Admin yetkisi ---------------------------------------------
-- Supabase Auth'ta oluşturulan kullanıcıyı buraya ekleyince admin olur.

create table public.admins (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

-- ---------- Kategoriler (Altın > Yüzük gibi iki seviye) ---------------

create table public.categories (
  id          uuid primary key default gen_random_uuid(),
  parent_id   uuid references public.categories(id) on delete cascade,
  name        text not null,
  slug        text not null unique,
  description text,
  image_url   text,
  sort_order  int  not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create index on public.categories(parent_id);
create trigger categories_updated before update on public.categories
  for each row execute function public.set_updated_at();

-- ---------- Koleksiyonlar --------------------------------------------

create table public.collections (
  id          uuid primary key default gen_random_uuid(),
  name        text not null,
  slug        text not null unique,
  description text,
  cover_url   text,
  sort_order  int  not null default 0,
  is_active   boolean not null default true,
  created_at  timestamptz not null default now(),
  updated_at  timestamptz not null default now()
);
create trigger collections_updated before update on public.collections
  for each row execute function public.set_updated_at();

-- ---------- Ürünler ---------------------------------------------------

create table public.products (
  id           uuid primary key default gen_random_uuid(),
  category_id  uuid references public.categories(id) on delete set null,
  name         text not null,
  slug         text not null unique,
  sku          text unique,                      -- ürün kodu
  description  text,

  metal        public.metal_type  not null default 'altin',
  ayar         smallint check (ayar in (8, 14, 18, 22, 24)),
  color        public.metal_color,
  gram         numeric(8,2) check (gram >= 0),

  -- Fiyat (TL). show_price=false ise sitede "Fiyat için sorunuz" görünür.
  price        numeric(12,2) check (price >= 0),
  sale_price   numeric(12,2) check (sale_price >= 0),
  show_price   boolean not null default true,

  sizes        text[],                            -- örn. {'12','13','14'}
  stock_status public.stock_status not null default 'stokta',
  is_new       boolean not null default false,
  is_featured  boolean not null default false,
  is_active    boolean not null default true,

  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),

  constraint sale_lt_price check (sale_price is null or price is null or sale_price <= price)
);
create index on public.products(category_id);
create index on public.products(is_active, is_featured);
create trigger products_updated before update on public.products
  for each row execute function public.set_updated_at();

create table public.product_images (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  url        text not null,
  alt        text,
  sort_order int  not null default 0,
  is_cover   boolean not null default false
);
create index on public.product_images(product_id);

create table public.product_stones (
  id         uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  stone_type text not null,          -- Pırlanta, Zümrüt, Safir, Zirkon...
  count      int,
  carat      numeric(6,3),
  color      text,                   -- F/G
  clarity    text,                   -- SI, VS
  shape      text                    -- Yuvarlak, Oval, Baget
);
create index on public.product_stones(product_id);

create table public.product_collections (
  product_id    uuid references public.products(id)    on delete cascade,
  collection_id uuid references public.collections(id) on delete cascade,
  primary key (product_id, collection_id)
);

-- ---------- Anasayfa banner'ları -------------------------------------

create table public.banners (
  id         uuid primary key default gen_random_uuid(),
  title      text,
  subtitle   text,
  image_url  text not null,
  link_url   text,
  sort_order int not null default 0,
  is_active  boolean not null default true,
  created_at timestamptz not null default now()
);

-- ---------- İçerikler (blog / rehber) --------------------------------

create table public.posts (
  id           uuid primary key default gen_random_uuid(),
  title        text not null,
  slug         text not null unique,
  excerpt      text,
  cover_url    text,
  content      text,                 -- markdown
  is_published boolean not null default false,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now()
);
create trigger posts_updated before update on public.posts
  for each row execute function public.set_updated_at();

-- ---------- Site ayarları (tek satır) --------------------------------

create table public.settings (
  id            int primary key default 1 check (id = 1),
  whatsapp      text,                -- 905xxxxxxxxx
  phone         text,
  email         text,
  address       text,
  map_url       text,
  instagram_url text,
  working_hours text,
  updated_at    timestamptz not null default now()
);
insert into public.settings (id) values (1);

-- =====================================================================
-- RLS: herkes aktif kayıtları okur, sadece admin yazar
-- =====================================================================

alter table public.admins              enable row level security;
alter table public.categories          enable row level security;
alter table public.collections         enable row level security;
alter table public.products            enable row level security;
alter table public.product_images      enable row level security;
alter table public.product_stones      enable row level security;
alter table public.product_collections enable row level security;
alter table public.banners             enable row level security;
alter table public.posts               enable row level security;
alter table public.settings            enable row level security;

-- admins: kullanıcı yalnızca kendi kaydını görebilir
create policy "admins self read" on public.admins
  for select using (user_id = auth.uid());

-- Okuma politikaları
create policy "public read" on public.categories  for select using (is_active or public.is_admin());
create policy "public read" on public.collections for select using (is_active or public.is_admin());
create policy "public read" on public.products    for select using (is_active or public.is_admin());
create policy "public read" on public.banners     for select using (is_active or public.is_admin());
create policy "public read" on public.posts       for select using (is_published or public.is_admin());
create policy "public read" on public.settings    for select using (true);

create policy "public read" on public.product_images for select using (
  exists (select 1 from public.products p where p.id = product_id and (p.is_active or public.is_admin()))
);
create policy "public read" on public.product_stones for select using (
  exists (select 1 from public.products p where p.id = product_id and (p.is_active or public.is_admin()))
);
create policy "public read" on public.product_collections for select using (true);

-- Yazma politikaları (insert/update/delete) — sadece admin
do $$
declare t text;
begin
  foreach t in array array['categories','collections','products','product_images',
                           'product_stones','product_collections','banners','posts','settings']
  loop
    execute format('create policy "admin write" on public.%I for all
                    using (public.is_admin()) with check (public.is_admin())', t);
  end loop;
end $$;

-- =====================================================================
-- Storage: görseller için public bucket
-- =====================================================================

insert into storage.buckets (id, name, public)
values ('media', 'media', true)
on conflict (id) do nothing;

create policy "media public read" on storage.objects
  for select using (bucket_id = 'media');
create policy "media admin insert" on storage.objects
  for insert with check (bucket_id = 'media' and public.is_admin());
create policy "media admin update" on storage.objects
  for update using (bucket_id = 'media' and public.is_admin());
create policy "media admin delete" on storage.objects
  for delete using (bucket_id = 'media' and public.is_admin());

-- =====================================================================
-- Başlangıç kategorileri
-- =====================================================================

with roots as (
  insert into public.categories (name, slug, sort_order) values
    ('Altın',    'altin',    1),
    ('Pırlanta', 'pirlanta', 2)
  returning id, slug
)
insert into public.categories (parent_id, name, slug, sort_order)
select r.id, c.name, r.slug || '-' || c.slug, c.ord
from roots r
cross join (values
  ('Yüzük','yuzuk',1), ('Kolye','kolye',2), ('Küpe','kupe',3),
  ('Bileklik','bileklik',4), ('Bilezik','bilezik',5), ('Set','set',6)
) as c(name, slug, ord);

insert into public.categories (name, slug, sort_order) values
  ('Alyans',      'alyans',      3),
  ('Erkek',       'erkek',       4),
  ('Çocuk & Bebek','cocuk-bebek',5);
