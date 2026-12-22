import type { Metadata } from "next";
import { Anton, Archivo, JetBrains_Mono } from "next/font/google";
import { SiteFooter } from "@/components/layout/SiteFooter";
import { SiteNav } from "@/components/layout/SiteNav";
import { JsonLd } from "@/components/seo/JsonLd";
import { buildOrganizationJsonLd, buildWebSiteJsonLd, getSiteUrl } from "@/lib/seo";
import "./globals.css";

const anton = Anton({
  weight: "400",
  subsets: ["latin"],
  variable: "--font-anton",
  display: "swap",
});

const archivo = Archivo({
  subsets: ["latin"],
  variable: "--font-archivo",
  display: "swap",
});

const jetbrains = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains",
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(getSiteUrl()),
  title: {
    default: "Tecno World Events — Techno & Makina en España",
    template: "%s · Tecno World Events",
  },
  description:
    "Agenda de eventos de techno y makina en toda España. Flyer aesthetics, lineups con Spotify y entradas.",
  openGraph: {
    type: "website",
    locale: "es_ES",
    siteName: "Tecno World Events",
  },
  // Routes without their own `openGraph` fall back to the file-based
  // app/opengraph-image.tsx card automatically; routes that set `openGraph`
  // (home, listado, mapa, faq, events, city pages) pass `siteOgImage()`
  // explicitly, since Next does not re-merge the file image into a
  // page-level openGraph object.
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es">
      <head>
        {/* Media hosts hit on nearly every page — background clips (Pexels) and
            artist artwork (Spotify CDN). Opening the TLS connection early trims
            the LCP resource-load delay on event pages. */}
        <link rel="preconnect" href="https://videos.pexels.com" />
        <link rel="preconnect" href="https://i.scdn.co" />
        <link rel="dns-prefetch" href="https://videos.pexels.com" />
        <link rel="dns-prefetch" href="https://i.scdn.co" />
      </head>
      <body
        className={`${anton.variable} ${archivo.variable} ${jetbrains.variable} min-h-screen bg-base font-body text-primary antialiased`}
      >
        <JsonLd data={[buildOrganizationJsonLd(), buildWebSiteJsonLd()]} />
        <SiteNav />
        {children}
        <SiteFooter />
      </body>
    </html>
  );
}
