"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { saveBanner } from "@/app/admin/(panel)/bannerlar/actions";
import { ImageUploader } from "./image-uploader";
import { Field, Section, Toggle } from "./form-parts";
import { normalizeLink } from "@/lib/admin/banner-input";
import type { Banner } from "@/lib/types";

interface Props {
  banner?: Banner;
  /** Link alanı için öneriler: kategori ve koleksiyon sayfaları */
  linkSuggestions: { url: string; label: string }[];
}

export function BannerForm({ banner, linkSuggestions }: Props) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [title, setTitle] = useState(banner?.title ?? "");
  const [subtitle, setSubtitle] = useState(banner?.subtitle ?? "");
  const [image, setImage] = useState<string | null>(banner?.image_url ?? null);
  const [link, setLink] = useState(banner?.link_url ?? "");
  const [isActive, setIsActive] = useState(banner?.is_active ?? true);

  const touch = () => setSaved(false);
  const linkCheck = normalizeLink(link);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!image) return setError("Banner görseli zorunlu.");
    startTransition(async () => {
      const res = await saveBanner({
        id: banner?.id,
        title,
        subtitle,
        image_url: image,
        link_url: link,
        is_active: isActive,
      });
      if (!res.ok) return setError(res.error);
      setSaved(true);
      if (!banner) router.push(`/admin/bannerlar/${res.id}`);
      else router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {error && <p className="border border-red-900/60 bg-red-950/30 px-4 py-3 text-sm text-red-300">{error}</p>}

        <Section title="Görsel *">
          <ImageUploader
            max={1}
            folder="banners"
            images={image ? [{ url: image, alt: "" }] : []}
            onChange={(imgs) => { touch(); setImage(imgs[0]?.url ?? null); }}
          />
          <p className="text-xs text-mist">
            Yatay görsel kullanın (önerilen 1920 × 900 piksel). Yazılar görselin sol tarafına gelir; ürünü sağa yerleştirin.
          </p>
        </Section>

        <Section title="Metin ve Link">
          <Field label="Başlık">
            <input className="admin-input" value={title} onChange={(e) => { touch(); setTitle(e.target.value); }} placeholder="Yeni Sezon Pırlanta" />
          </Field>
          <Field label="Alt Başlık">
            <input className="admin-input" value={subtitle} onChange={(e) => { touch(); setSubtitle(e.target.value); }} placeholder="Tektaş modellerinde özel fiyatlar" />
          </Field>
          <Field
            label="Link"
            hint={"error" in linkCheck ? linkCheck.error : "Boş bırakılırsa banner tıklanamaz. Listeden seçebilir ya da yazabilirsiniz."}
          >
            <input
              className={`admin-input ${"error" in linkCheck ? "border-red-800" : ""}`}
              list="banner-links"
              value={link}
              onChange={(e) => { touch(); setLink(e.target.value); }}
              placeholder="/kategori/pirlanta"
            />
            <datalist id="banner-links">
              {linkSuggestions.map((s) => (
                <option key={s.url} value={s.url}>{s.label}</option>
              ))}
            </datalist>
          </Field>
        </Section>

        <Section title="Önizleme">
          <BannerPreview image={image} title={title} subtitle={subtitle} hasLink={Boolean(link.trim())} />
        </Section>
      </div>

      <div className="space-y-6 xl:sticky xl:top-8 xl:self-start">
        <Section title="Yayın">
          <Toggle label="Sitede yayında" checked={isActive} onChange={(v) => { touch(); setIsActive(v); }} />
        </Section>

        <button type="submit" disabled={pending} className="admin-btn w-full py-3.5">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {pending ? "Kaydediliyor…" : banner ? "Değişiklikleri Kaydet" : "Banner'ı Oluştur"}
        </button>
        {saved && <p className="text-center text-sm text-emerald-400">✓ Kaydedildi.</p>}
      </div>
    </form>
  );
}

/** Banner'ın sitede nasıl görüneceğine dair yaklaşık önizleme */
function BannerPreview({ image, title, subtitle, hasLink }: { image: string | null; title: string; subtitle: string; hasLink: boolean }) {
  return (
    <div className="relative aspect-[16/7] overflow-hidden bg-gradient-to-br from-graphite via-coal to-ink ring-1 ring-line">
      {image && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt="" className="absolute inset-0 h-full w-full object-cover" />
      )}
      <div className="absolute inset-0 bg-gradient-to-r from-ink/85 via-ink/40 to-transparent" />
      <div className="relative flex h-full max-w-[60%] flex-col justify-center p-6 sm:p-10">
        {title ? (
          <p className="heading text-2xl leading-tight sm:text-4xl">{title}</p>
        ) : (
          <p className="text-sm text-mist/60">Başlık yok</p>
        )}
        {subtitle && <p className="mt-3 text-xs text-mist sm:text-sm">{subtitle}</p>}
        {hasLink && <span className="btn-gold mt-5 self-start px-4 py-2 text-[10px]">Keşfet</span>}
      </div>
    </div>
  );
}
