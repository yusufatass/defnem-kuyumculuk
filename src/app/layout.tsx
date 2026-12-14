import type { Metadata } from "next";
// Fontlar npm paketinden gelir (self-hosted, Türkçe karakter destekli)
import "@fontsource-variable/cormorant-garamond/wght.css";
import "@fontsource-variable/cormorant-garamond/wght-italic.css";
import "@fontsource-variable/manrope/wght.css";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Defnem Kuyumculuk | Altın & Pırlanta Mücevher",
    template: "%s | Defnem Kuyumculuk",
  },
  description:
    "Defnem Kuyumculuk — altın ve pırlanta mücevher koleksiyonları. Yüzük, kolye, küpe, bileklik ve alyans modelleri.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="tr" className="h-full antialiased">
      <body className="flex min-h-full flex-col">{children}</body>
    </html>
  );
}
