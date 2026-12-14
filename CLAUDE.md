# Defnem Kuyumculuk

Bir kuyumcunun altın ve pırlanta mücevher vitrin sitesi ve satıcı admin paneli. Online satış yok. Ziyaretçi ürünü görüp WhatsApp'tan soruyor ya da mağazaya geliyor. Satın alma ileride eklenebilir.

## Stack
- Next.js 16 (App Router, `cacheComponents: true`, Turbopack), React 19, TypeScript
- Tailwind CSS v4: token'lar `src/app/globals.css` içindeki `@theme` bloğunda, ayrı bir config dosyası yok
- Supabase: Postgres, Auth, Storage (`media` bucket'ı)
- Yayın: Vercel

## Next.js 16'ya özel kurallar (eski sürümlerden farklı)
- Kod yazmadan önce `node_modules/next/dist/docs/` altındaki ilgili rehberi oku.
- Middleware dosyası artık `src/proxy.ts`, fonksiyon adı `proxy`.
- `params` ve `searchParams` Promise döner, `await` ile oku.
- Önbelleğe alınmamış veri, `cookies()` ve `Date.now()` mutlaka `<Suspense>` içinde ya da `"use cache"` ile kullanılmalı.
  Oturum kontrolü `requireAdmin()` içinde; bu fonksiyon `await connection()` çağırıyor.
- Vitrin verisi `src/lib/data.ts` içinde, `"use cache"` + `cacheTag(TAGS.x)` ile okunuyor.
  Admin'deki Server Action'lar kayıttan sonra `updateTag(TAGS.x)` çağırmalı.

## Klasör yapısı
- `src/app/(site)/`: vitrin sayfaları (header ve footer layout'u)
- `src/app/admin/(auth)/giris`: giriş sayfası
- `src/app/admin/(panel)/`: korumalı panel; her sayfa `requireAdmin()` çağırır
- `src/lib/supabase/public.ts`: anonim, önbelleğe alınabilen client (vitrin)
- `src/lib/supabase/server.ts`: cookie'li client (admin)
- `src/lib/supabase/client.ts`: tarayıcı client'ı (görsel yükleme)
- `supabase/migrations/`: SQL şeması. Şema değişikliği gerekiyorsa yeni bir migration dosyası ekle (`0002_...sql`), eskileri düzenleme.

## Veritabanı
Tablolar: `categories` (iki seviyeli, parent_id), `products`, `product_images` (sort_order, is_cover), `product_stones`, `collections`, `product_collections`, `banners`, `posts`, `settings` (tek satır, id=1), `admins`.
RLS: herkes yalnızca aktif kayıtları okuyabilir, yazma yetkisi sadece `public.is_admin()` olanlarda.
Fiyatlar TL cinsinden: `price`, `sale_price`, `show_price` (false ise sitede "Fiyat için sorunuz" yazar).

## Tasarım
Koyu ve lüks bir tema: zemin `ink`, `coal`, `graphite`; vurgu `gold`; metin `ivory` ve `mist`.
Fontlar: başlıklarda Cormorant Garamond (`font-serif`), metinde Manrope.
Hazır sınıflar: `.eyebrow`, `.heading`, `.gold-rule`, `.btn-gold`, `.btn-ghost`, `.container-luxe`.
Admin tarafı: `.admin-card`, `.admin-input`, `.admin-label`, `.admin-btn`, `.admin-btn-ghost`, `.admin-btn-danger`.
Arayüz metinleri Türkçe.

## Çalışma kuralları
- Her işi küçük adımlarla yap. Büyük bir değişiklikten önce planı göster ve onay bekle.
- Değişiklikten sonra `npm run build` çalıştır; hata ya da uyarı kalmasın.
- Yeni paket eklemeden önce sor.
- `.env.local` dosyasını okuma ve düzenleme; `service_role` key'i kullanma.

## Yol haritası
- [x] Kurulum, tasarım sistemi, DB şeması, anasayfa
- [x] Admin: giriş, ürün ekleme/düzenleme/silme + görseller + taşlar, site ayarları
- [x] Kategori sayfası (`/kategori/[slug]`): filtre (ayar, renk, fiyat) ve sıralama
- [x] Ürün detay sayfası (`/urun/[slug]`): galeri, taş tablosu, WhatsApp'tan sor
- [x] Admin: kategori, koleksiyon ve banner yönetimi
- [x] Vitrin: anasayfa hero'su bannerlardan, `/koleksiyonlar` ve `/koleksiyonlar/[slug]` sayfaları, anasayfada koleksiyon şeridi
- [ ] Rehber/blog sayfaları, SEO (sitemap, JSON-LD)
- [ ] Vercel'e deploy