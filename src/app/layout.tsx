import type { Metadata } from "next";
// Fontlar npm paketinden gelir (self-hosted, Türkçe karakter destekli)
import "@fontsource-variable/cormorant-garamond/wght.css";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource-variable/manrope/wght.css";
import "./globals.css";
import { OG_DEFAULTS, SITE_URL } from "@/lib/site";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Defne Kuyumculuk | Altın & Pırlanta Mücevher",
    template: "%s | Defne Kuyumculuk",
  },
  description:
    "Defne Kuyumculuk — altın ve pırlanta mücevher koleksiyonları. Yüzük, kolye, küpe, bileklik ve alyans modelleri.",
  openGraph: OG_DEFAULTS,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // suppressHydrationWarning: çeviri gibi tarayıcı eklentileri <html>'e sınıf ekleyebiliyor (yalnızca bu etiketi etkiler)
    <html lang="tr" className="h-full antialiased" data-scroll-behavior="smooth" suppressHydrationWarning>
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
