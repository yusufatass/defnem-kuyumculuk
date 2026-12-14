# Defnem Kuyumculuk

Altın & pırlanta mücevher vitrin sitesi + satıcı admin paneli.

**Stack:** Next.js 16 (App Router, Cache Components) · TypeScript · Tailwind CSS v4 · Supabase (Postgres, Auth, Storage)

## Kurulum

```bash
npm install
cp .env.example .env.local   # Supabase bilgilerini doldur (opsiyonel, aşağıya bak)
npm run dev                  # http://localhost:3000
```

`.env.local` yoksa site **demo veriyle** çalışır; arayüzü DB kurmadan geliştirebilirsin.

## Supabase'i bağlama

1. [supabase.com](https://supabase.com) → yeni proje oluştur (bölge: Frankfurt).
2. **SQL Editor** → `supabase/migrations/0001_init.sql` içeriğini yapıştır → Run.
   Tablolar, RLS kuralları, `media` görsel bucket'ı ve başlangıç kategorileri oluşur.
3. **Project Settings → API** → URL ve `anon` key'i `.env.local`'e yaz.
4. **Authentication → Users → Add user** ile satıcı hesabını oluştur, sonra SQL Editor'de:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'satici@ornek.com';
   ```
5. `npm run dev` → site artık gerçek veriyi okur.

## Klasör yapısı

```
src/
  app/
    (site)/            # vitrin: header + footer layout'u
      page.tsx         # anasayfa
    layout.tsx         # kök layout, fontlar, metadata
    globals.css        # tasarım sistemi (renk/font token'ları)
  components/
    layout/            # Header (mega menü + mobil menü), Footer
    home/              # Hero, CategoryShowcase, FeaturedProducts, BrandStory
    product/           # ProductCard
    ui/                # Logo, WhatsAppButton
  lib/
    data.ts            # tüm vitrin okumaları ("use cache" + cacheTag)
    demo-data.ts       # Supabase yokken kullanılan örnek veri
    format.ts          # TL formatı, indirim %, WhatsApp linki
    types.ts           # DB tipleri
    supabase/
      public.ts        # anonim, önbelleklenebilir okuma client'ı
      server.ts        # oturumlu client (admin)
      client.ts        # tarayıcı client'ı (admin görsel yükleme)
  proxy.ts             # /admin rotalarını korur (Next 16'da middleware → proxy)
supabase/migrations/   # SQL şeması
```

## Admin paneli

`/admin` → giriş yap (Supabase'te oluşturduğun ve `admins` tablosuna eklediğin hesap).

- **Ürünler:** listele, ara, yayında/vitrin anahtarlarını tek tıkla değiştir, ekle/düzenle/sil
- **Ürün formu:** temel bilgiler, kategori, görseller (sürükle-bırak, sıralama, kapak seçimi;
  yüklemeden önce otomatik küçültülüp WebP'ye çevrilir), maden/ayar/renk/gram, taş tablosu,
  TL fiyat + indirimli fiyat + "fiyatı gizle", ölçüler, stok durumu
- **Site ayarları:** WhatsApp, telefon, adres, harita, Instagram, çalışma saatleri

Kaydedilen her değişiklik vitrinin önbelleğini temizler; site anında güncellenir.

## Önbellek mantığı

Vitrin verisi `"use cache"` ile önbelleklenir (`lib/data.ts`). Admin panelinde kayıt yapan
Server Action'lar `updateTag(TAGS.products)` gibi çağrılarla ilgili önbelleği temizler,
böylece site anında güncellenir.

## Tasarım

Tüm renkler `src/app/globals.css` → `@theme` bloğunda. Hazır sınıflar:
`.eyebrow`, `.heading`, `.gold-rule`, `.btn-gold`, `.btn-ghost`, `.container-luxe`.

## Yol haritası

- [x] Kurulum, tasarım sistemi, DB şeması, layout, anasayfa
- [ ] Kategori sayfası + filtreler (ayar, renk, fiyat aralığı) + sıralama
- [ ] Ürün detay sayfası (galeri, metal/gram, taş tablosu, WhatsApp'tan sor)
- [x] Admin: giriş, ürün CRUD + çoklu görsel + taşlar, site ayarları
- [ ] Admin: kategori/koleksiyon/banner yönetimi
- [ ] İçerik/rehber sayfaları, SEO (sitemap, JSON-LD)
- [ ] Vercel'e deploy + domain
