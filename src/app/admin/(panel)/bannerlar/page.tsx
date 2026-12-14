import type { Metadata } from "next";
import Link from "next/link";
import { Images, Pencil, Plus } from "lucide-react";
import { requireAdmin } from "@/lib/admin/auth";
import { PageHeader } from "@/components/admin/page-header";
import { ActiveSwitch, DeleteButton, MoveButtons } from "@/components/admin/row-controls";
import { deleteBanner, moveBanner, toggleBannerActive } from "./actions";
import type { Banner } from "@/lib/types";

export const metadata: Metadata = { title: "Bannerlar" };

export default async function BannersPage() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("banners").select("*").order("sort_order").order("created_at");
  const banners = (data ?? []) as Banner[];
  const activeCount = banners.filter((b) => b.is_active).length;

  return (
    <>
      <PageHeader
        title="Bannerlar"
        description={`${banners.length} banner · ${activeCount} yayında`}
        action={
          <Link href="/admin/bannerlar/yeni" className="admin-btn">
            <Plus className="h-4 w-4" /> Yeni Banner
          </Link>
        }
      />

      {error && <p className="text-sm text-red-400">Bannerlar yüklenemedi: {error.message}</p>}

      {!error && banners.length === 0 && (
        <div className="admin-card flex flex-col items-center py-16 text-center">
          <Images className="h-10 w-10 text-gold/40" strokeWidth={1} />
          <p className="mt-4 text-mist">Henüz banner yok.</p>
          <p className="mt-1 max-w-sm text-xs text-mist/80">
            Bannerlar anasayfanın üst kısmında kampanya ve yeni koleksiyonları duyurmak için kullanılır.
          </p>
          <Link href="/admin/bannerlar/yeni" className="admin-btn mt-6">İlk banner&apos;ı ekle</Link>
        </div>
      )}

      {banners.length > 0 && (
        <div className="overflow-x-auto border border-line">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="bg-coal text-left">
              <tr className="[&>th]:px-4 [&>th]:py-3 [&>th]:text-[11px] [&>th]:font-medium [&>th]:uppercase [&>th]:tracking-[0.12em] [&>th]:text-mist">
                <th className="w-36"></th>
                <th>Banner</th>
                <th>Link</th>
                <th className="text-center">Yayında</th>
                <th className="text-center">Sıra</th>
                <th className="w-28"></th>
              </tr>
            </thead>
            <tbody>
              {banners.map((b, i) => (
                <tr key={b.id} className="border-t border-line transition hover:bg-coal/60 [&>td]:px-4 [&>td]:py-3">
                  <td>
                    <div className="aspect-[16/7] w-32 overflow-hidden bg-graphite">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={b.image_url} alt="" className="h-full w-full object-cover" />
                    </div>
                  </td>
                  <td>
                    <Link href={`/admin/bannerlar/${b.id}`} className="font-medium text-ivory hover:text-gold">
                      {b.title || <span className="italic text-mist">Başlıksız</span>}
                    </Link>
                    {b.subtitle && <p className="mt-0.5 line-clamp-1 text-xs text-mist">{b.subtitle}</p>}
                  </td>
                  <td className="max-w-48 truncate text-xs text-mist">{b.link_url ?? "—"}</td>
                  <td className="text-center">
                    <ActiveSwitch value={b.is_active} action={toggleBannerActive.bind(null, b.id)} />
                  </td>
                  <td className="text-center">
                    <MoveButtons action={moveBanner.bind(null, b.id)} first={i === 0} last={i === banners.length - 1} />
                  </td>
                  <td>
                    <div className="flex justify-end gap-2">
                      <Link href={`/admin/bannerlar/${b.id}`} className="admin-btn-ghost px-3 py-2" aria-label="Düzenle">
                        <Pencil className="h-3.5 w-3.5" />
                      </Link>
                      <DeleteButton
                        action={deleteBanner.bind(null, b.id)}
                        confirmText={`"${b.title || "Başlıksız"}" banner'ı ve görseli kalıcı olarak silinsin mi?`}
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
