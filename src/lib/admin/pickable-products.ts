import "server-only";
import { sortImages } from "@/lib/format";
import type { PickableProduct } from "./collection-input";
import type { AdminSupabase } from "./reorder";
import type { ProductImage } from "@/lib/types";

/** Koleksiyon formundaki ürün seçici için tüm ürünler (yayında olmayanlar dahil), kapak görseliyle */
export async function loadPickableProducts(supabase: AdminSupabase): Promise<PickableProduct[]> {
  const { data } = await supabase
    .from("products")
    .select("id, name, sku, is_active, product_images(id, url, alt, sort_order, is_cover)")
    .order("created_at", { ascending: false });

  return (data ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    sku: p.sku,
    is_active: p.is_active,
    cover: sortImages(p.product_images as ProductImage[])[0]?.url ?? null,
  }));
}
