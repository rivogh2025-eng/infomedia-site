import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Header, Footer, StickyBar } from "@/components/ui";
import { site } from "@/lib/site";

const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });
export const viewport: Viewport = { themeColor: "#17324D" };
export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: { default: "INFO-MEDIA iTech — Informatique et maintenance à Antananarivo", template: "%s | INFO-MEDIA iTech" },
  description: "Installation, dépannage, maintenance et assistance informatique pour TPE, PME et commerces à Antananarivo et en Analamanga. Demandez un devis.",
  openGraph: { type: "website", locale: "fr_MG", siteName: site.name },
};
const jsonLd = {
  "@context": "https://schema.org", "@type": "LocalBusiness", name: site.name, url: site.url,
  telephone: "+261349285918", email: site.email,
  address: { "@type": "PostalAddress", streetAddress: "Lot AKT ID 57 BIS, Vontovorona", addressLocality: "Antananarivo", addressCountry: "MG" },
  areaServed: ["Antananarivo", "Analamanga"],
};
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr" className={inter.variable}>
      <body className="bg-white pb-16 font-sans text-slate-800 antialiased md:pb-0">
        <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }} />
        <Header /><main id="contenu">{children}</main><Footer /><StickyBar />
      </body>
    </html>
  );
}
