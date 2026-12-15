import { Fragment, type ReactNode } from "react";

/**
 * Rehber yazıları için küçük ve güvenli markdown dönüştürücü.
 *
 * HTML üretmez, React öğeleri döndürür: içerikteki "<script>" gibi metinler düz yazı olarak
 * görünür. Linklerde yalnızca site içi yol, http(s), mailto ve tel; görsellerde yalnızca
 * site içi yol ve http(s) kabul edilir.
 *
 * Desteklenenler:
 *   # / ## Başlık (h2), ### Başlık (h3)   paragraf (boş satırla ayrılır)
 *   - ya da * madde, 1. numaralı madde    > alıntı      --- ayırıcı çizgi
 *   ![açıklama](görsel-adresi)  (tek başına satırda)
 *   **kalın**  *italik* / _italik_  [link metni](adres)
 */

export type Block =
  | { type: "h2" | "h3"; text: string }
  | { type: "p"; text: string }
  | { type: "ul" | "ol"; items: string[] }
  | { type: "quote"; text: string }
  | { type: "img"; alt: string; src: string }
  | { type: "hr" };

// Adreste bir seviye parantez olabilir: https://tr.wikipedia.org/wiki/Elmas_(mineral)
const URL_PART = String.raw`((?:[^()\s]|\([^()\s]*\))+)`;
const IMAGE_LINE = new RegExp(String.raw`^!\[([^\]]*)\]\(` + URL_PART + String.raw`\)$`);
const UL_ITEM = /^[-*]\s+(.*)$/;
const OL_ITEM = /^\d+[.)]\s+(.*)$/;

export function isSafeHref(url: string) {
  if (url.startsWith("/") && !url.startsWith("//")) return true;
  return /^(https?:\/\/|mailto:|tel:)/i.test(url);
}

const isSafeImageSrc = (url: string) => (url.startsWith("/") && !url.startsWith("//")) || /^https?:\/\//i.test(url);

/** Metni bloklara ayırır */
export function parseBlocks(source: string): Block[] {
  const lines = source.replace(/\r\n?/g, "\n").split("\n");
  const blocks: Block[] = [];
  let para: string[] = [];

  const flush = () => {
    if (para.length) blocks.push({ type: "p", text: para.join(" ") });
    para = [];
  };

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].trim();

    if (!line) { flush(); continue; }

    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    if (heading) {
      flush();
      blocks.push({ type: heading[1].length === 3 ? "h3" : "h2", text: heading[2] });
      continue;
    }

    if (/^(-{3,}|\*{3,})$/.test(line)) { flush(); blocks.push({ type: "hr" }); continue; }

    const img = IMAGE_LINE.exec(line);
    if (img) {
      flush();
      if (isSafeImageSrc(img[2])) blocks.push({ type: "img", alt: img[1], src: img[2] });
      continue;
    }

    // Liste: aynı türden ardışık satırları topla
    const listType = UL_ITEM.test(line) ? "ul" : OL_ITEM.test(line) ? "ol" : null;
    if (listType) {
      flush();
      const re = listType === "ul" ? UL_ITEM : OL_ITEM;
      const items: string[] = [];
      while (i < lines.length && re.test(lines[i].trim())) {
        items.push(re.exec(lines[i].trim())![1]);
        i++;
      }
      i--;
      blocks.push({ type: listType, items });
      continue;
    }

    if (line.startsWith(">")) {
      flush();
      const quote: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quote.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      i--;
      blocks.push({ type: "quote", text: quote.join(" ") });
      continue;
    }

    para.push(line);
  }
  flush();
  return blocks;
}

// Kalın, italik ve link; en erken eşleşen önce işlenir
const INLINE = new RegExp(
  String.raw`\*\*(.+?)\*\*|\*(.+?)\*|(?<!\w)_(.+?)_(?!\w)|\[([^\]]+)\]\(` + URL_PART + String.raw`\)`,
);

/** Satır içi biçimlendirmeyi React öğelerine çevirir */
export function renderInline(text: string, keyPrefix = "i"): ReactNode[] {
  const out: ReactNode[] = [];
  let rest = text;
  let n = 0;

  while (rest) {
    const m = INLINE.exec(rest);
    if (!m) { out.push(rest); break; }
    if (m.index > 0) out.push(rest.slice(0, m.index));

    const key = `${keyPrefix}-${n++}`;
    const [whole, bold, italic, italic2, linkText, href] = m;

    if (bold !== undefined) {
      out.push(<strong key={key} className="font-semibold text-ivory">{renderInline(bold, key)}</strong>);
    } else if (italic !== undefined || italic2 !== undefined) {
      out.push(<em key={key}>{renderInline(italic ?? italic2, key)}</em>);
    } else if (isSafeHref(href)) {
      const external = /^https?:\/\//i.test(href);
      out.push(
        <a
          key={key}
          href={href}
          {...(external ? { target: "_blank", rel: "noopener nofollow" } : {})}
          className="text-gold underline decoration-gold/40 underline-offset-4 transition hover:decoration-gold"
        >
          {renderInline(linkText, key)}
        </a>,
      );
    } else {
      // Güvensiz link: yalnızca metni göster
      out.push(<Fragment key={key}>{renderInline(linkText, key)}</Fragment>);
    }

    rest = rest.slice(m.index + whole.length);
  }
  return out;
}

/** Markdown metnini yazı gövdesi olarak gösterir */
export function Markdown({ source, className = "" }: { source: string; className?: string }) {
  const blocks = parseBlocks(source);

  return (
    <div className={`space-y-6 text-[15px] leading-[1.85] text-ivory/85 ${className}`}>
      {blocks.map((b, i) => {
        const k = `b${i}`;
        switch (b.type) {
          case "h2":
            return <h2 key={k} className="heading pt-6 text-3xl leading-snug text-ivory sm:text-4xl">{renderInline(b.text, k)}</h2>;
          case "h3":
            return <h3 key={k} className="pt-3 font-serif text-2xl text-gold-light">{renderInline(b.text, k)}</h3>;
          case "p":
            return <p key={k}>{renderInline(b.text, k)}</p>;
          case "ul":
          case "ol": {
            const List = b.type;
            return (
              <List key={k} className={`space-y-2 pl-6 marker:text-gold ${b.type === "ul" ? "list-disc" : "list-decimal"}`}>
                {b.items.map((item, j) => <li key={j} className="pl-1">{renderInline(item, `${k}-${j}`)}</li>)}
              </List>
            );
          }
          case "quote":
            return (
              <blockquote key={k} className="border-l-2 border-gold py-1 pl-6 font-serif text-xl italic leading-relaxed text-ivory">
                {renderInline(b.text, k)}
              </blockquote>
            );
          case "img":
            return (
              <figure key={k} className="py-2">
                {/* Yazı görselleri farklı oranlarda olabilir; next/image yerine img kullanılıyor */}
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={b.src} alt={b.alt} loading="lazy" className="w-full ring-1 ring-line" />
                {b.alt && <figcaption className="mt-3 text-center text-xs text-mist">{b.alt}</figcaption>}
              </figure>
            );
          case "hr":
            return <div key={k} className="gold-rule mx-auto my-10 w-24" />;
        }
      })}
    </div>
  );
}

/** Düz metin özeti (meta açıklama, okuma süresi için): markdown işaretlerini atar */
export function plainText(source: string) {
  return parseBlocks(source)
    .map((b) => ("text" in b ? b.text : "items" in b ? b.items.join(" ") : ""))
    .join(" ")
    .replace(/\*\*(.+?)\*\*/g, "$1")
    .replace(/\*(.+?)\*/g, "$1")
    .replace(/(?<!\w)_(.+?)_(?!\w)/g, "$1")
    .replace(/\[([^\]]+)\]\([^\s]+?\)(?=\s|$)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
}
