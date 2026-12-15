import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Pencil, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/page-header";
import { ActiveSwitch, DeleteButton } from "@/components/admin/row-controls";
import { deletePost, togglePostPublished } from "./actions";
import type { Post } from "@/lib/types";

export const metadata: Metadata = { title: "Rehber" };

const dateTR = new Intl.DateTimeFormat("tr-TR", { dateStyle: "medium" });

export default async function PostsPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("posts")
    .select("id, title, slug, excerpt, cover_url, is_published, published_at, updated_at")
    .order("published_at", { ascending: false, nullsFirst: true })
    .order("updated_at", { ascending: false });

  const posts = (data ?? []) as Omit<Post, "content">[];
  const publishedCount = posts.filter((p) => p.is_published).length;

  return (
    <>
      <PageHeader
        title="Rehber"
        description={`${posts.length} yazı · ${publishedCount} yayında · ${posts.length - publishedCount} taslak`}
        action={
          <Link href="/admin/rehber/yeni" className="admin-btn">
            <Plus className="h-4 w-4" /> Yeni Yazı
          </Link>
        }
      />

      {error && <p className="text-sm text-red-400">Yazılar yüklenemedi: {error.message}</p>}

      {!error && posts.length === 0 && (
        <div className="admin-card flex flex-col items-center py-16 text-center">
          <BookOpen className="h-10 w-10 text-gold/40" strokeWidth={1} />
          <p className="mt-4 text-mist">Henüz yazı yok.</p>
          <p className="mt-1 max-w-sm text-xs text-mist/80">
            Pırlanta seçimi, altın ayarları, yüzük ölçüsü gibi rehber yazıları hem müşterilere yardımcı olur hem de Google&apos;da bulunmanızı kolaylaştırır.
          </p>
          <Link href="/admin/rehber/yeni" className="admin-btn mt-6">İlk yazıyı yaz</Link>
        </div>
      )}

      {posts.length > 0 && (
        <div className="overflow-x-auto border border-line">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-coal text-left">
              <tr className="[&>th]:px-4 [&>th]:py-3 [&>th]:text-[11px] [&>th]:font-medium [&>th]:uppercase [&>th]:tracking-[0.12em] [&>th]:text-mist">
                <th className="w-24"></th>
                <th>Yazı</th>
                <th>Durum</th>
                <th className="text-center">Yayında</th>
                <th className="w-28"></th>
              </tr>
            </thead>
            <tbody>
              {posts.map((p) => (
                <tr key={p.id} className="border-t border-line transition hover:bg-coal/60 [&>td]:px-4 [&>td]:py-3">
                  <td>
                    <div className="flex aspect-[3/2] w-20 items-center justify-center overflow-hidden bg-graphite">
                      {p.cover_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={p.cover_url} alt="" className="h-full w-full object-cover" />
                      ) : (
                        <BookOpen className="h-4 w-4 text-gold/30" strokeWidth={1.2} />
                      )}
                    </div>
                  </td>
                  <td>
                    <Link href={`/admin/rehber/${p.id}`} className="font-medium text-ivory hover:text-gold">
                      {p.title}
                    </Link>
                    {p.excerpt && <p className="mt-0.5 line-clamp-1 max-w-md text-xs text-mist">{p.excerpt}</p>}
                  </td>
                  <td className="text-xs">
                    {p.is_published ? (
                      <span className="text-emerald-400">
                        Yayında{p.published_at && <span className="text-mist"> · {dateTR.format(new Date(p.published_at))}</span>}
                      </span>
                    ) : (
                      <span className="text-amber-400/90">Taslak</span>
                    )}
                  </td>
                  <td className="text-center">
                    <ActiveSwitch value={p.is_published} action={togglePostPublished.bind(null, p.id)} label="Yayında" />
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/rehber/${p.id}`} className="admin-btn-ghost px-3 py-2" aria-label="Düzenle">
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                      <DeleteButton
                        action={deletePost.bind(null, p.id)}
                        confirmText={`"${p.title}" yazısı ve görselleri kalıcı olarak silinsin mi?`}
                      />
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
