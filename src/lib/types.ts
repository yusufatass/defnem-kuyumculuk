export type MetalType = "altin" | "gumus" | "platin";
export type MetalColor = "sari" | "beyaz" | "rose" | "karisik";
export type StockStatus = "stokta" | "siparise_ozel" | "tukendi";

export interface Category {
  id: string;
  parent_id: string | null;
  name: string;
  slug: string;
  description: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface CategoryWithChildren extends Category {
  children: Category[];
}

export interface Collection {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  cover_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  cover_url: string | null;
  content: string | null;   // markdown
  is_published: boolean;
  published_at: string | null;
  updated_at?: string;
}

export interface Banner {
  id: string;
  title: string | null;
  subtitle: string | null;
  image_url: string;
  link_url: string | null;
  sort_order: number;
  is_active: boolean;
}

export interface ProductImage {
  id: string;
  url: string;
  alt: string | null;
  sort_order: number;
  is_cover: boolean;
}

export interface ProductStone {
  id: string;
  stone_type: string;
  count: number | null;
  carat: number | null;
  color: string | null;
  clarity: string | null;
  shape: string | null;
}

export interface Product {
  id: string;
  category_id: string | null;
  name: string;
  slug: string;
  sku: string | null;
  description: string | null;
  metal: MetalType;
  ayar: number | null;
  color: MetalColor | null;
  gram: number | null;
  price: number | null;
  sale_price: number | null;
  show_price: boolean;
  sizes: string[] | null;
  stock_status: StockStatus;
  is_new: boolean;
  is_featured: boolean;
  is_active: boolean;
  created_at?: string;
  product_images?: ProductImage[];
  product_stones?: ProductStone[];
}

export interface SiteSettings {
  whatsapp: string | null;
  phone: string | null;
  email: string | null;
  address: string | null;
  map_url: string | null;
  instagram_url: string | null;
  working_hours: string | null;
}
