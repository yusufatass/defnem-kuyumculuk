/** Kategori formunun server action'a gönderdiği veri */
export interface CategoryInput {
  id?: string;
  name: string;
  slug: string;
  parent_id: string;       // "" = üst kategori
  description: string;
  image_url: string | null;
  is_active: boolean;
}
