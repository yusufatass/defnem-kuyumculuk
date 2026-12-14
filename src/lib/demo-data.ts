import type { Category, Product, SiteSettings } from "./types";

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
  ...sub.map((n, i) => cat(`altin-${slugs[i]}`, n, `altin-${slugs[i]}`, "altin", i + 1)),
  ...sub.map((n, i) => cat(`pirlanta-${slugs[i]}`, n, `pirlanta-${slugs[i]}`, "pirlanta", i + 1)),
];

const base = {
  category_id: null, description: null, sizes: null, product_images: [],
  stock_status: "stokta" as const, is_active: true, show_price: true, sale_price: null,
  is_new: false, is_featured: true,
};

export const demoProducts: Product[] = [
  { ...base, id: "1", name: "0,30 Karat Tektaş Pırlanta Yüzük", slug: "030-karat-tektas-pirlanta-yuzuk", sku: "DF-PY-001", metal: "altin", ayar: 14, color: "beyaz", gram: 1.5, price: 31490, sale_price: 28990 },
  { ...base, id: "2", name: "Sarı Altın Halat Zincir Kolye", slug: "sari-altin-halat-zincir-kolye", sku: "DF-AK-014", metal: "altin", ayar: 14, color: "sari", gram: 3.2, price: 19630, is_new: true },
  { ...base, id: "3", name: "Baget Pırlanta Tamtur Yüzük", slug: "baget-pirlanta-tamtur-yuzuk", sku: "DF-PY-022", metal: "altin", ayar: 18, color: "beyaz", gram: 2.4, price: 64200, show_price: false },
  { ...base, id: "4", name: "22 Ayar Burma Bilezik", slug: "22-ayar-burma-bilezik", sku: "DF-AB-003", metal: "altin", ayar: 22, color: "sari", gram: 10.0, price: 68900 },
  { ...base, id: "5", name: "Damla Pırlanta Küpe", slug: "damla-pirlanta-kupe", sku: "DF-PK-007", metal: "altin", ayar: 14, color: "rose", gram: 1.9, price: 42990, sale_price: 38690, is_new: true },
  { ...base, id: "6", name: "Rose Altın Sonsuzluk Bileklik", slug: "rose-altin-sonsuzluk-bileklik", sku: "DF-ABK-011", metal: "altin", ayar: 14, color: "rose", gram: 2.1, price: 16450 },
  { ...base, id: "7", name: "Zümrüt Pırlanta Kolye", slug: "zumrut-pirlanta-kolye", sku: "DF-PKL-004", metal: "altin", ayar: 18, color: "sari", gram: 2.8, price: 95790 },
  { ...base, id: "8", name: "Düz Klasik Alyans", slug: "duz-klasik-alyans", sku: "DF-AL-001", metal: "altin", ayar: 14, color: "sari", gram: 4.0, price: 27800, stock_status: "siparise_ozel" },
];

export const demoSettings: SiteSettings = {
  whatsapp: "905000000000",
  phone: "0 (212) 000 00 00",
  email: "info@defnemkuyumculuk.com",
  address: "Örnek Mah. Kuyumcular Sk. No: 1, İstanbul",
  map_url: null,
  instagram_url: "https://instagram.com/",
  working_hours: "Pzt – Cmt · 10:00 – 20:00",
};
