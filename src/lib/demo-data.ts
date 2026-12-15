import type { Category, Collection, Post, Product, SiteSettings } from "./types";

/** Supabase bağlanana kadar arayüzü beslemek için örnek veri. */

const cat = (id: string, name: string, slug: string, parent_id: string | null, sort_order: number): Category => ({
  id, name, slug, parent_id, sort_order, description: null, image_url: null, is_active: true,
});

const sub = ["Yüzük", "Kolye", "Küpe", "Bileklik", "Bilezik", "Set"];
const slugs = ["yuzuk", "kolye", "kupe", "bileklik", "bilezik", "set"];

export const demoCategories: Category[] = [
  cat("altin", "Altın", "altin", null, 1),
  cat("pirlanta", "Pırlanta", "pirlanta", null, 2),
  cat("alyans", "Alyans", "alyans", null, 3),
  cat("erkek", "Erkek", "erkek", null, 4),
  cat("cocuk", "Çocuk & Bebek", "cocuk-bebek", null, 5),
  cat("tesbih", "Tesbih", "tesbih", null, 6),
  ...sub.map((n, i) => cat(`altin-${slugs[i]}`, n, `altin-${slugs[i]}`, "altin", i + 1)),
  ...sub.map((n, i) => cat(`pirlanta-${slugs[i]}`, n, `pirlanta-${slugs[i]}`, "pirlanta", i + 1)),
];

const base = {
  category_id: null, description: null, sizes: null, product_images: [],
  stock_status: "stokta" as const, is_active: true, show_price: true, sale_price: null,
  is_new: false, is_featured: true,
};

export const demoProducts: Product[] = [
  { ...base, id: "1", category_id: "pirlanta-yuzuk", name: "0,30 Karat Tektaş Pırlanta Yüzük", slug: "030-karat-tektas-pirlanta-yuzuk", sku: "DF-PY-001", metal: "altin", ayar: 14, color: "beyaz", gram: 1.5, price: 31490, sale_price: 28990, sizes: ["11", "12", "13", "14", "15"],
    product_stones: [{ id: "s1", stone_type: "Pırlanta", count: 1, carat: 0.3, color: "G", clarity: "VS1", shape: "Yuvarlak" }] },
  { ...base, id: "2", category_id: "altin-kolye", name: "Sarı Altın Halat Zincir Kolye", slug: "sari-altin-halat-zincir-kolye", sku: "DF-AK-014", metal: "altin", ayar: 14, color: "sari", gram: 3.2, price: 19630, is_new: true },
  { ...base, id: "3", category_id: "pirlanta-yuzuk", name: "Baget Pırlanta Tamtur Yüzük", slug: "baget-pirlanta-tamtur-yuzuk", sku: "DF-PY-022", metal: "altin", ayar: 18, color: "beyaz", gram: 2.4, price: 64200, show_price: false,
    product_stones: [{ id: "s2", stone_type: "Pırlanta", count: 14, carat: 0.42, color: "F", clarity: "VS2", shape: "Baget" }, { id: "s3", stone_type: "Pırlanta", count: 2, carat: 0.06, color: "G", clarity: "SI1", shape: "Yuvarlak" }] },
  { ...base, id: "4", category_id: "altin-bilezik", name: "22 Ayar Burma Bilezik", slug: "22-ayar-burma-bilezik", sku: "DF-AB-003", metal: "altin", ayar: 22, color: "sari", gram: 10.0, price: 68900 },
  { ...base, id: "5", category_id: "pirlanta-kupe", name: "Damla Pırlanta Küpe", slug: "damla-pirlanta-kupe", sku: "DF-PK-007", metal: "altin", ayar: 14, color: "rose", gram: 1.9, price: 42990, sale_price: 38690, is_new: true },
  { ...base, id: "6", category_id: "altin-bileklik", name: "Rose Altın Sonsuzluk Bileklik", slug: "rose-altin-sonsuzluk-bileklik", sku: "DF-ABK-011", metal: "altin", ayar: 14, color: "rose", gram: 2.1, price: 16450 },
  { ...base, id: "7", category_id: "pirlanta-kolye", name: "Zümrüt Pırlanta Kolye", slug: "zumrut-pirlanta-kolye", sku: "DF-PKL-004", metal: "altin", ayar: 18, color: "sari", gram: 2.8, price: 95790,
    product_stones: [{ id: "s4", stone_type: "Zümrüt", count: 1, carat: 0.55, color: null, clarity: null, shape: "Oval" }, { id: "s5", stone_type: "Pırlanta", count: 18, carat: 0.18, color: "G", clarity: "VS2", shape: "Yuvarlak" }] },
  { ...base, id: "8", category_id: "alyans", name: "Düz Klasik Alyans", slug: "duz-klasik-alyans", sku: "DF-AL-001", metal: "altin", ayar: 14, color: "sari", gram: 4.0, price: 27800, stock_status: "siparise_ozel" },
];

const col = (id: string, name: string, slug: string, description: string, sort_order: number): Collection => ({
  id, name, slug, description, sort_order, cover_url: null, is_active: true,
});

export const demoCollections: Collection[] = [
  col("c1", "Tektaş Seçkisi", "tektas-seckisi", "Hayatınızın en özel sorusu için zamansız tektaş modelleri.", 1),
  col("c2", "Günlük Zarafet", "gunluk-zarafet", "Her gün takabileceğiniz ince ve zarif parçalar.", 2),
];

/** Koleksiyon id → ürün id'leri */
export const demoCollectionProducts: Record<string, string[]> = {
  c1: ["1", "3"],
  c2: ["2", "5", "6"],
};

export const demoPosts: Post[] = [
  {
    id: "p1",
    title: "Pırlanta Seçerken Bilmeniz Gereken 4C",
    slug: "pirlanta-secerken-4c",
    excerpt: "Kesim, renk, berraklık ve karat: doğru pırlantayı seçmenin dört temel ölçütü.",
    cover_url: null,
    is_published: true,
    published_at: "2026-11-20T10:00:00.000Z",
    content: `Bir pırlantanın değerini ve ışıltısını dört ölçüt belirler. Uluslararası literatürde bunlara **4C** denir.

## Kesim (Cut)

Pırlantanın ışığı ne kadar iyi yansıttığını belirler. Aynı karattaki iki taştan iyi kesilmiş olanı belirgin şekilde daha parlak görünür.

## Renk (Color)

Renk skalası **D**'den (renksiz) **Z**'ye (açık sarımsı) kadar uzanır. D–F arası renksiz, G–J arası renksize yakın kabul edilir.

## Berraklık (Clarity)

Taşın içindeki doğal izlerin miktarıdır:

- **IF**: içten kusursuz
- **VVS1 – VVS2**: çok çok küçük izler
- **VS1 – VS2**: çok küçük izler
- **SI1 – SI2**: küçük izler

> Çıplak gözle iz görülmeyen bir taş, günlük kullanımda en iyi fiyat/performansı sunar.

## Karat (Carat)

Ağırlık birimidir: 1 karat 0,2 gramdır. Karat arttıkça fiyat orantılı değil, katlanarak artar.

Size en uygun taşı birlikte seçmek için [pırlanta modellerimize](/kategori/pirlanta) göz atabilir ya da mağazamıza uğrayabilirsiniz.`,
  },
  {
    id: "p2",
    title: "Altın Ayarları Ne Anlama Gelir?",
    slug: "altin-ayarlari-ne-anlama-gelir",
    excerpt: "8, 14, 18 ve 22 ayar arasındaki fark: saflık, renk ve dayanıklılık.",
    cover_url: null,
    is_published: true,
    published_at: "2026-11-05T10:00:00.000Z",
    content: `Ayar, bir altın alaşımının içinde ne kadar saf altın bulunduğunu gösterir. Saf altın 24 ayardır ve takı için fazla yumuşaktır; bu yüzden başka metallerle karıştırılır.

## Ayarlara göre saflık

1. **22 ayar**: binde 916 saflık. Bilezik ve yatırım amaçlı takılarda tercih edilir.
2. **18 ayar**: binde 750 saflık. Pırlanta montürlerinde sık kullanılır.
3. **14 ayar**: binde 585 saflık. Günlük kullanıma dayanıklıdır.
4. **8 ayar**: binde 333 saflık. En ekonomik seçenektir.

## Hangisini seçmeli?

Her gün takacağınız bir yüzük için **14 ayar** dayanıklılığı ile öne çıkar. Değer saklamak istiyorsanız **22 ayar** daha uygundur.

[22 ayar bilezik modellerimizi](/kategori/altin-bilezik) inceleyebilirsiniz.`,
  },
];

export const demoSettings: SiteSettings = {
  whatsapp: "905535340429",
  phone: "+90 553 534 04 29",
  email: null,
  address: "Molla Fenari, Kılıççılar Sok. No: 47, 34130 Fatih/İstanbul",
  map_url:
    "https://www.google.com/maps/place/Molla+Fenari,+K%C4%B1l%C4%B1%C3%A7%C3%A7%C4%B1lar+Sok.+No:47,+34130+Fatih%2F%C4%B0stanbul/@41.010847,28.9682321,17z/data=!3m1!4b1!4m6!3m5!1s0x14cab99405be9c5b:0x75fb2b87d8c6a287!8m2!3d41.010847!4d28.970807!16s%2Fg%2F11vyrqf4g2",
  instagram_url: "https://www.instagram.com/dfnkuyumculuk",
  working_hours: "Pzt – Cmt · 10:00 – 20:00",
};
