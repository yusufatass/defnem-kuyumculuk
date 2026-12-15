"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Loader2, Save } from "lucide-react";
import { savePost } from "@/app/admin/(panel)/rehber/actions";
import { ImageUploader } from "./image-uploader";
import { MarkdownEditor } from "./markdown-editor";
import { Field, Section, Toggle } from "./form-parts";
import { slugify } from "@/lib/slug";
import { EXCERPT_LIMIT } from "@/lib/admin/post-input";
import type { Post } from "@/lib/types";

const dateTR = new Intl.DateTimeFormat("tr-TR", { dateStyle: "long" });

export function PostForm({ post }: { post?: Post }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  const [title, setTitle] = useState(post?.title ?? "");
  const [slug, setSlug] = useState(post?.slug ?? "");
  const [slugTouched, setSlugTouched] = useState(Boolean(post));
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [cover, setCover] = useState(post?.cover_url ?? null);
  const [content, setContent] = useState(post?.content ?? "");
  const [published, setPublished] = useState(post?.is_published ?? false);

  const touch = () => setSaved(false);

  function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const res = await savePost({
        id: post?.id,
        title,
        slug,
        excerpt,
        cover_url: cover,
        content,
        is_published: published,
      });
      if (!res.ok) {
        setError(res.error);
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      setSaved(true);
      if (!post) router.push(`/admin/rehber/${res.id}`);
      else router.refresh();
    });
  }

  return (
    <form onSubmit={submit} className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        {error && <p className="border border-red-900/60 bg-red-950/30 px-4 py-3 text-sm text-red-300">{error}</p>}

        <Section title="Başlık ve Özet">
          <Field label="Başlık *">
            <input
              className="admin-input font-serif text-xl"
              value={title}
              required
              placeholder="Pırlanta Seçerken Bilmeniz Gereken 4C"
              onChange={(e) => {
                touch();
                setTitle(e.target.value);
                if (!slugTouched) setSlug(slugify(e.target.value));
              }}
            />
          </Field>
          <Field label="URL (slug)" hint={`/rehber/${slug || "…"}`}>
            <input
              className="admin-input"
              value={slug}
              onChange={(e) => { touch(); setSlugTouched(true); setSlug(slugify(e.target.value)); }}
            />
          </Field>
          <Field
            label="Özet"
            hint={`Yazı listesinde ve Google arama sonuçlarında görünür. ${excerpt.length}/${EXCERPT_LIMIT}${
              excerpt.length > EXCERPT_LIMIT ? " · Google fazlasını kesebilir." : ""
            }`}
          >
            <textarea
              className="admin-input min-h-20"
              value={excerpt}
              onChange={(e) => { touch(); setExcerpt(e.target.value); }}
              placeholder="Kesim, renk, berraklık ve karat: doğru pırlantayı seçmenin dört ölçütü."
            />
          </Field>
        </Section>

        <Section title="İçerik">
          <MarkdownEditor value={content} onChange={(v) => { touch(); setContent(v); }} imageFolder="posts" />
        </Section>
      </div>

      <div className="space-y-6 xl:sticky xl:top-8 xl:self-start">
        <Section title="Yayın">
          <Toggle label="Sitede yayında" checked={published} onChange={(v) => { touch(); setPublished(v); }} />
          <p className="text-xs text-mist">
            {post?.published_at
              ? `Yayın tarihi: ${dateTR.format(new Date(post.published_at))}`
              : published
                ? "Kaydedince bugünün tarihiyle yayınlanır."
                : "Taslak olarak kaydedilir; sitede görünmez."}
          </p>
        </Section>

        <Section title="Kapak Görseli">
          <ImageUploader
            max={1}
            folder="posts"
            images={cover ? [{ url: cover, alt: "" }] : []}
            onChange={(imgs) => { touch(); setCover(imgs[0]?.url ?? null); }}
          />
          <p className="text-xs text-mist">Yatay görsel önerilir. Sosyal medyada paylaşılınca da bu görsel çıkar.</p>
        </Section>

        <button type="submit" disabled={pending} className="admin-btn w-full py-3.5">
          {pending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
          {pending ? "Kaydediliyor…" : post ? "Değişiklikleri Kaydet" : published ? "Yayınla" : "Taslağı Kaydet"}
        </button>
        {saved && <p className="text-center text-sm text-emerald-400">✓ Kaydedildi.</p>}
      </div>
    </form>
  );
}
