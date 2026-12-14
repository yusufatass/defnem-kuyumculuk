import type { MetalColor, Product } from "./types";

/**
 * Kategori sayfasının filtre ve sıralama mantığı. Saf fonksiyonlar: hem sunucu
 * (liste hesaplama) hem istemci (URL üretme) tarafında kullanılır.
 *
 * URL biçimi: ?ayar=14,18&renk=beyaz,rose&min=10000&max=50000&sirala=fiyat-artan
 */

export const AYARLAR = [8, 14, 18, 22, 24] as const;
export const RENKLER: MetalColor[] = ["sari", "beyaz", "rose", "karisik"];

export const SORTS = {
  onerilen: "Önerilen",
  yeni: "En Yeni",
  "fiyat-artan": "Fiyat (Artan)",
  "fiyat-azalan": "Fiyat (Azalan)",
} as const;
export type SortKey = keyof typeof SORTS;

export interface Filters {
  ayar: number[];
  renk: MetalColor[];
  min: number | null;
  max: number | null;
  sort: SortKey;
}

export const emptyFilters: Filters = { ayar: [], renk: [], min: null, max: null, sort: "onerilen" };

type RawParams = Record<string, string | string[] | undefined>;

const first = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v) ?? "";
const list = (v: string | string[] | undefined) =>
  first(v).split(",").map((s) => s.trim()).filter(Boolean);
const positive = (v: string | string[] | undefined) => {
  const n = Number(first(v));
  return first(v) !== "" && Number.isFinite(n) && n >= 0 ? n : null;
};

/** URL parametrelerini okur; geçersiz değerleri yok sayar. */
export function parseFilters(params: RawParams): Filters {
  const sort = first(params.sirala);
  return {
    ayar: list(params.ayar).map(Number).filter((n) => (AYARLAR as readonly number[]).includes(n)),
    renk: list(params.renk).filter((r): r is MetalColor => (RENKLER as string[]).includes(r)),
    min: positive(params.min),
    max: positive(params.max),
    sort: sort in SORTS ? (sort as SortKey) : "onerilen",
  };
}

/** Filtreleri query string'e çevirir ("" ya da "?ayar=14..."). Varsayılan değerler yazılmaz. */
export function filtersToQuery(f: Filters) {
  const q = new URLSearchParams();
  if (f.ayar.length) q.set("ayar", [...f.ayar].sort((a, b) => a - b).join(","));
  if (f.renk.length) q.set("renk", f.renk.join(","));
  if (f.min != null) q.set("min", String(f.min));
  if (f.max != null) q.set("max", String(f.max));
  if (f.sort !== "onerilen") q.set("sirala", f.sort);
  const s = q.toString().replace(/%2C/g, ",");
  return s ? `?${s}` : "";
}

export const hasActiveFilters = (f: Filters) =>
  f.ayar.length > 0 || f.renk.length > 0 || f.min != null || f.max != null;

/** Sitede görünen fiyat; fiyat gizliyse ya da girilmemişse null */
export function effectivePrice(p: Product): number | null {
  if (!p.show_price || p.price == null) return null;
  return p.sale_price != null && p.sale_price < p.price ? p.sale_price : p.price;
}

export function applyFilters(products: Product[], f: Filters): Product[] {
  const priceActive = f.min != null || f.max != null;
  return products.filter((p) => {
    if (f.ayar.length && (p.ayar == null || !f.ayar.includes(p.ayar))) return false;
    if (f.renk.length && (p.color == null || !f.renk.includes(p.color))) return false;
    if (priceActive) {
      // Fiyatı gizli ürünler fiyat filtresine giremez
      const price = effectivePrice(p);
      if (price == null) return false;
      if (f.min != null && price < f.min) return false;
      if (f.max != null && price > f.max) return false;
    }
    return true;
  });
}

const time = (p: Product) => (p.created_at ? Date.parse(p.created_at) : 0);

export function sortProducts(products: Product[], sort: SortKey): Product[] {
  const list = [...products];
  // Fiyatı gizli ürünler fiyat sıralamasında her zaman en sona
  const byPrice = (dir: 1 | -1) => (a: Product, b: Product) => {
    const pa = effectivePrice(a);
    const pb = effectivePrice(b);
    if (pa == null || pb == null) return pa == null ? (pb == null ? 0 : 1) : -1;
    return (pa - pb) * dir;
  };

  switch (sort) {
    case "yeni":
      return list.sort((a, b) => time(b) - time(a));
    case "fiyat-artan":
      return list.sort(byPrice(1));
    case "fiyat-azalan":
      return list.sort(byPrice(-1));
    default:
      return list.sort(
        (a, b) =>
          Number(b.is_featured) - Number(a.is_featured) ||
          Number(b.is_new) - Number(a.is_new) ||
          time(b) - time(a),
      );
  }
}

/** Kategoride gerçekten bulunan ayar ve renk seçenekleri, adetleriyle */
export function facetCounts(products: Product[]) {
  const ayar = new Map<number, number>();
  const renk = new Map<MetalColor, number>();
  for (const p of products) {
    if (p.ayar != null) ayar.set(p.ayar, (ayar.get(p.ayar) ?? 0) + 1);
    if (p.color != null) renk.set(p.color, (renk.get(p.color) ?? 0) + 1);
  }
  return {
    ayar: AYARLAR.filter((a) => ayar.has(a)).map((value) => ({ value, count: ayar.get(value)! })),
    renk: RENKLER.filter((r) => renk.has(r)).map((value) => ({ value, count: renk.get(value)! })),
  };
}
