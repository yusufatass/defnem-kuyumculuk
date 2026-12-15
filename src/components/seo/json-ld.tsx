/**
 * Yapılandırılmış veriyi (schema.org) sayfaya ekler.
 * "<" karakteri kaçışlanır; içerikteki "</script>" gibi metinler etiketi kapatamaz (XSS koruması).
 */
export function JsonLd({ data }: { data: Record<string, unknown> | Record<string, unknown>[] }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
