import "server-only";
import type { requireAdmin } from "./auth";

export type AdminSupabase = Awaited<ReturnType<typeof requireAdmin>>["supabase"];

/**
 * Sıralı listede bir kaydı bir yukarı/aşağı taşır ve sort_order'ı 1..n olarak yeniden yazar
 * (yinelenen ya da boşluklu sıra numaraları da böylece düzelir). Yalnızca değişen satırlar güncellenir.
 *
 * @param rows Aynı seviyedeki kayıtlar, mevcut sıralarıyla
 * @returns Hata mesajı ya da null
 */
export async function reorderRows(
  supabase: AdminSupabase,
  table: "categories" | "collections" | "banners",
  rows: { id: string; sort_order: number }[],
  id: string,
  direction: "up" | "down",
): Promise<string | null> {
  const list = [...rows];
  const from = list.findIndex((r) => r.id === id);
  const to = direction === "up" ? from - 1 : from + 1;
  if (from === -1 || to < 0 || to >= list.length) return null;

  [list[from], list[to]] = [list[to], list[from]];

  const results = await Promise.all(
    list
      .map((r, i) => ({ id: r.id, sort_order: i + 1, changed: r.sort_order !== i + 1 }))
      .filter((r) => r.changed)
      .map((r) => supabase.from(table).update({ sort_order: r.sort_order }).eq("id", r.id)),
  );
  return results.find((r) => r.error)?.error?.message ?? null;
}
