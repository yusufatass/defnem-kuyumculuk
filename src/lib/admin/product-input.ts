import type { MetalColor, MetalType, StockStatus } from "@/lib/types";

/** Ürün formunun server action'a gönderdiği veri */
export interface ProductInput {
  id?: string;
  name: string;
  slug: string;
  sku: string;
  category_id: string;
  description: string;
  metal: MetalType;
  ayar: number | null;
  color: MetalColor | null;
  gram: number | null;
  price: number | null;
  sale_price: number | null;
  show_price: boolean;
  sizes: string;               // "12, 13, 14"
  stock_status: StockStatus;
  is_new: boolean;
  is_featured: boolean;
  is_active: boolean;
  images: { url: string; alt: string }[];   // ilk görsel = kapak
  stones: StoneInput[];
}

export interface StoneInput {
  stone_type: string;
  count: number | null;
  carat: number | null;
  color: string;
  clarity: string;
  shape: string;
}

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

export const MEDIA_BUCKET = "media";

/** Public URL → bucket içindeki dosya yolu */
export function storagePathFromUrl(url: string) {
  const marker = `/storage/v1/object/public/${MEDIA_BUCKET}/`;
  const i = url.indexOf(marker);
  return i === -1 ? null : decodeURIComponent(url.slice(i + marker.length));
}
