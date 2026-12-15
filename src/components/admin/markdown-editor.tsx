"use client";

import { useRef, useState } from "react";
import { Bold, Heading2, Heading3, ImagePlus, Italic, Link2, List, ListOrdered, Loader2, Quote, type LucideIcon } from "lucide-react";
import { Markdown } from "@/lib/markdown";
import { MAX_FILE_MB, uploadImage } from "./image-uploader";

interface Props {
  value: string;
  onChange: (value: string) => void;
  /** Yazı içine eklenen görsellerin yükleneceği klasör */
  imageFolder: string;
}

type Tool = { label: string; icon: LucideIcon } & (
  | { kind: "wrap"; before: string; after: string; placeholder: string }
  | { kind: "prefix"; prefix: string }
  | { kind: "numbered" }
);

const TOOLS: Tool[] = [
  { label: "Ara başlık", icon: Heading2, kind: "prefix", prefix: "## " },
  { label: "Küçük başlık", icon: Heading3, kind: "prefix", prefix: "### " },
  { label: "Kalın", icon: Bold, kind: "wrap", before: "**", after: "**", placeholder: "kalın metin" },
  { label: "İtalik", icon: Italic, kind: "wrap", before: "*", after: "*", placeholder: "italik metin" },
  { label: "Madde listesi", icon: List, kind: "prefix", prefix: "- " },
  { label: "Numaralı liste", icon: ListOrdered, kind: "numbered" },
  { label: "Alıntı", icon: Quote, kind: "prefix", prefix: "> " },
  { label: "Link", icon: Link2, kind: "wrap", before: "[", after: "](https://)", placeholder: "link metni" },
];

/** Araç çubuklu markdown alanı; "Önizle" sekmesi sitedeki görünümü gösterir. */
export function MarkdownEditor({ value, onChange, imageFolder }: Props) {
  const ref = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const [tab, setTab] = useState<"write" | "preview">("write");
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /** Metni değiştirip seçimi yeniden konumlandırır */
  const apply = (next: string, selStart: number, selEnd: number) => {
    onChange(next);
    requestAnimationFrame(() => {
      const el = ref.current;
      if (!el) return;
      el.focus();
      el.setSelectionRange(selStart, selEnd);
    });
  };

  /** Seçimi iki işaret arasına alır: **seçim** */
  const wrap = (before: string, after: string, placeholder: string) => {
    const el = ref.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const selected = value.slice(s, e) || placeholder;
    apply(value.slice(0, s) + before + selected + after + value.slice(e), s + before.length, s + before.length + selected.length);
  };

  /** Seçili satırların başına önek ekler: "## ", "- ", "> " */
  const prefixLines = (prefix: string | ((i: number) => string)) => {
    const el = ref.current;
    if (!el) return;
    const { selectionStart: s, selectionEnd: e } = el;
    const lineStart = value.lastIndexOf("\n", s - 1) + 1;
    const lineEnd = value.indexOf("\n", e) === -1 ? value.length : value.indexOf("\n", e);
    const lines = value
      .slice(lineStart, lineEnd)
      .split("\n")
      .map((l, i) => (typeof prefix === "function" ? prefix(i) : prefix) + l.replace(/^(#{1,3}\s|[-*]\s|\d+[.)]\s|>\s?)/, ""));
    const block = lines.join("\n");
    apply(value.slice(0, lineStart) + block + value.slice(lineEnd), lineStart, lineStart + block.length);
  };

  /** İmlecin olduğu yere, ayrı bir paragraf olarak metin ekler */
  const insertBlock = (text: string) => {
    const el = ref.current;
    const pos = el ? el.selectionEnd : value.length;
    const before = value.slice(0, pos).replace(/\n*$/, "");
    const after = value.slice(pos).replace(/^\n*/, "");
    const next = (before ? before + "\n\n" : "") + text + (after ? "\n\n" + after : "\n");
    const cursor = (before ? before.length + 2 : 0) + text.length;
    apply(next, cursor, cursor);
  };

  async function addImage(file: File) {
    setError(null);
    if (!file.type.startsWith("image/")) return setError("Lütfen bir görsel dosyası seçin.");
    if (file.size > MAX_FILE_MB * 1024 * 1024) return setError(`Görsel ${MAX_FILE_MB} MB'tan büyük.`);
    setUploading(true);
    try {
      const url = await uploadImage(file, imageFolder);
      insertBlock(`![Görsel açıklaması](${url})`);
    } catch (e) {
      setError(`Yüklenemedi: ${(e as Error).message}`);
    } finally {
      setUploading(false);
    }
  }

  const runTool = (tool: Tool) => {
    if (tool.kind === "wrap") wrap(tool.before, tool.after, tool.placeholder);
    else if (tool.kind === "numbered") prefixLines((i) => `${i + 1}. `);
    else prefixLines(tool.prefix);
  };

  return (
    <div className="border border-line">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-line bg-graphite/50 px-2 py-1.5">
        <div className="flex">
          {(["write", "preview"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setTab(t)}
              aria-pressed={tab === t}
              className={`px-3 py-1.5 text-xs uppercase tracking-[0.14em] transition ${
                tab === t ? "bg-coal text-gold" : "text-mist hover:text-ivory"
              }`}
            >
              {t === "write" ? "Yaz" : "Önizle"}
            </button>
          ))}
        </div>

        {tab === "write" && (
          <div className="flex flex-wrap items-center">
            {TOOLS.map((tool) => (
              <button
                key={tool.label}
                type="button"
                onClick={() => runTool(tool)}
                title={tool.label}
                aria-label={tool.label}
                className="p-2 text-mist transition hover:text-gold"
              >
                <tool.icon className="h-4 w-4" />
              </button>
            ))}
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
              title="Görsel ekle"
              aria-label="Görsel ekle"
              className="p-2 text-mist transition hover:text-gold disabled:opacity-50"
            >
              {uploading ? <Loader2 className="h-4 w-4 animate-spin text-gold" /> : <ImagePlus className="h-4 w-4" />}
            </button>
            <input
              ref={fileRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) addImage(f);
                e.target.value = "";
              }}
            />
          </div>
        )}
      </div>

      {tab === "write" ? (
        <textarea
          ref={ref}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          className="block min-h-[28rem] w-full resize-y bg-graphite px-4 py-3 font-mono text-[13px] leading-relaxed text-ivory outline-none placeholder:text-mist/50"
          placeholder={"Giriş paragrafı…\n\n## Ara başlık\n\nMetin, **kalın** ve [link](/kategori/pirlanta).\n\n- Madde\n- Madde"}
        />
      ) : (
        <div className="min-h-[28rem] bg-ink px-6 py-8">
          {value.trim() ? <Markdown source={value} /> : <p className="text-sm text-mist">Önizlenecek içerik yok.</p>}
        </div>
      )}

      {error && <p className="border-t border-line px-4 py-2 text-sm text-red-400">{error}</p>}
      <p className="border-t border-line px-4 py-2 text-[11px] text-mist">
        Paragrafları boş satırla ayırın. <code>## Başlık</code> · <code>**kalın**</code> · <code>*italik*</code> ·{" "}
        <code>- madde</code> · <code>[metin](adres)</code> · <code>&gt; alıntı</code>
      </p>
    </div>
  );
}
