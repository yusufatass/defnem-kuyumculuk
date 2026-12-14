/**
 * Supabase/Postgres hatasını admin'e gösterilecek Türkçe mesaja çevirir.
 * `unique` ile benzersizlik ihlalinde hangi alan için hangi mesaj çıkacağı verilir:
 * dbError(error, { slug: "Bu URL başka bir kategoride kullanılıyor." })
 */
export function dbError(error: { code?: string; message: string }, unique: Record<string, string> = {}) {
  if (error.code === "23505") {
    const field = Object.keys(unique).find((k) => error.message.includes(k));
    return field ? unique[field] : "Bu kayıt zaten mevcut.";
  }
  if (error.code === "42501") return "Bu işlem için yetkiniz yok.";
  console.error("[admin]", error);
  return "Kaydedilemedi: " + error.message;
}
