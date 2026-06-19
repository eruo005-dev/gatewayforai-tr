import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./globals.css";

const inter = Inter({ subsets: ["latin"], variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], variable: "--font-mono" });

export const metadata: Metadata = {
  title: "YapayGeçit — Tek uç nokta. Sekiz sağlayıcı. Dahili yük devretme.",
  description:
    "OpenAI uyumlu LLM ağ geçidi; otomatik yedek yönlendirme ve hız sınırlama özelliğiyle. Kendi anahtarlarını getir. Kayıt gerekmez. Açık kaynak, MIT lisanslı.",
  // TODO: alan adı beklemede — yapaygecit.com henüz aktif değil
  metadataBase: new URL("https://yapaygecit.com"),
  openGraph: {
    title: "YapayGeçit — Tek uç nokta. Sekiz sağlayıcı. Dahili yük devretme.",
    description:
      "OpenAI uyumlu LLM ağ geçidi; otomatik yedek yönlendirme ve hız sınırlama özelliğiyle. Kendi anahtarlarını getir. Kayıt gerekmez. Açık kaynak, MIT lisanslı.",
    url: "https://yapaygecit.com",
    siteName: "YapayGeçit",
    type: "website",
  },
  twitter: {
    card: "summary",
    title: "YapayGeçit — Tek uç nokta. Sekiz sağlayıcı. Dahili yük devretme.",
    description:
      "OpenAI uyumlu LLM ağ geçidi; otomatik yedek yönlendirme ve hız sınırlama özelliğiyle. BYOK. Kayıt gerekmez.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className={`${inter.variable} ${mono.variable}`}>{children}</body>
    </html>
  );
}
