/** Koleksiyon formunun server action'a gönderdiği veri */
export interface CollectionInput {
  id?: string;
  name: string;
  slug: string;
  description: string;
  cover_url: string | null;
  is_active: boolean;
  product_ids: string[];
}

/** Koleksiyon formundaki ürün seçicinin listelediği ürün */
export interface PickableProduct {
  id: string;
  name: string;
  sku: string | null;
  is_active: boolean;
  cover: string | null;
}
