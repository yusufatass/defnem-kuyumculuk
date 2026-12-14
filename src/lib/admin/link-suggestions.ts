import "server-only";
import type { AdminSupabase } from "./reorder";

/** Banner link alanı için öneriler: tüm kategori ve koleksiyon sayfaları */
export async function loadLinkSuggestions(supabase: AdminSupabase) {
  const [{ data: categories }, { data: collections }] = await Promise.all([
    supabase.from("categories").select("id, name, slug, parent_id").order("sort_order"),
    supabase.from("collections").select("name, slug").order("sort_order"),
  ]);

  const byId = new Map((categories ?? []).map((c) => [c.id, c]));
  return [
    ...(categories ?? []).map((c) => {
      const parent = c.parent_id ? byId.get(c.parent_id) : null;
      return { url: `/kategori/${c.slug}`, label: parent ? `${parent.name} › ${c.name}` : c.name };
    }),
    ...(collections ?? []).map((c) => ({ url: `/koleksiyonlar/${c.slug}`, label: `Koleksiyon: ${c.name}` })),
  ];
}
