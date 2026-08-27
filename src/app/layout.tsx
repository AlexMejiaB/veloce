import type { Metadata, Viewport } from "next";
import { Montserrat } from "next/font/google";
import { site } from "@/lib/site";
import "./globals.css";

// El manual de marca pide Montserrat para todo, logotipo incluido.
const montserrat = Montserrat({
  variable: "--font-montserrat",
  subsets: ["latin"],
  display: "swap",
});

const urlBase = process.env.NEXT_PUBLIC_SITE_URL ?? "https://velocedesign.com";

export const metadata: Metadata = {
  metadataBase: new URL(urlBase),
  title: {
    default: `${site.marca} ${site.marcaSufijo} — ${site.tagline}`,
    template: `%s · ${site.marca} ${site.marcaSufijo}`,
  },
  description: site.descripcion,
  keywords: [
    "agencia de marketing digital San Luis Potosí",
    "agentes de IA personalizados",
    "agente de IA WhatsApp",
    "automatización e-commerce México",
    "desarrollo web y e-commerce",
    "SaaS a la medida",
  ],
  openGraph: {
    type: "website",
    locale: "es_MX",
    url: urlBase,
    siteName: `${site.marca} ${site.marcaSufijo}`,
    title: `${site.marca} ${site.marcaSufijo} — ${site.tagline}`,
    description: site.descripcion,
  },
  twitter: {
    card: "summary_large_image",
    title: `${site.marca} ${site.marcaSufijo} — ${site.tagline}`,
    description: site.descripcion,
  },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-MX" className={`${montserrat.variable} h-full`}>
      <body className="min-h-full flex flex-col bg-papel text-tinta">{children}</body>
    </html>
  );
}
