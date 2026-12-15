import type { MetalColor, MetalType, Product, ProductImage, StockStatus } from "./types";

const tl = new Intl.NumberFormat("tr-TR", {
  style: "currency",
  currency: "TRY",
  maximumFractionDigits: 0,
});

export const formatTL = (value: number) => tl.format(value);

export function discountPercent(p: Pick<Product, "price" | "sale_price">) {
  if (!p.price || !p.sale_price || p.sale_price >= p.price) return null;
  return Math.round((1 - p.sale_price / p.price) * 100);
}

const metalLabels: Record<MetalType, string> = { altin: "Altın", gumus: "Gümüş", platin: "Platin" };
const colorLabels: Record<MetalColor, string> = {
  sari: "Sarı",
  beyaz: "Beyaz",
  rose: "Rose",
  karisik: "Karışık",
};

/** "14 Ayar Beyaz Altın · 1,80 gr" */
export function metalSummary(p: Pick<Product, "metal" | "ayar" | "color" | "gram">) {
  const parts = [
    p.ayar ? `${p.ayar} Ayar` : null,
    p.color ? colorLabels[p.color] : null,
    metalLabels[p.metal],
  ].filter(Boolean);
  const gram = p.gram ? ` · ${p.gram.toLocaleString("tr-TR")} gr` : "";
  return parts.join(" ") + gram;
}

/** Ürün kodu ve adıyla hazır WhatsApp mesaj linki */
export function whatsappLink(phone: string | null, product?: Pick<Product, "name" | "sku">) {
  const number = (phone ?? "").replace(/\D/g, "");
  const text = product
    ? `Merhaba, ${product.name}${product.sku ? ` (Kod: ${product.sku})` : ""} hakkında bilgi almak istiyorum.`
    : "Merhaba, bilgi almak istiyorum.";
  return `https://wa.me/${number}?text=${encodeURIComponent(text)}`;
}

export const metalLabel = (m: MetalType) => metalLabels[m];
export const colorLabel = (c: MetalColor) => colorLabels[c];

export const stockLabels: Record<StockStatus, string> = {
  stokta: "Stokta",
  siparise_ozel: "Siparişe Özel",
  tukendi: "Tükendi",
};

/** Kapak görseli önce, sonra sort_order sırası */
export function sortImages(images: ProductImage[] | undefined) {
  return [...(images ?? [])].sort(
    (a, b) => Number(b.is_cover) - Number(a.is_cover) || a.sort_order - b.sort_order,
  );
}

const dateLong = new Intl.DateTimeFormat("tr-TR", { day: "numeric", month: "long", year: "numeric" });

/** "20 Kasım 2026" */
export const formatDate = (iso: string) => dateLong.format(new Date(iso));

/** Dakika cinsinden okuma süresi (dakikada ~200 kelime), en az 1 */
export const readingMinutes = (text: string) => Math.max(1, Math.round(text.split(/\s+/).filter(Boolean).length / 200));
