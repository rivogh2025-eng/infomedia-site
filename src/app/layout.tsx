import type { Metadata, Viewport } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import StickyBar from "@/components/StickyBar";
import { faq, offers, site } from "@/lib/site";

export const viewport: Viewport = {
  themeColor: "#17324D",
};

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: "INFO-MEDIA iTech — Informatique et maintenance à Antananarivo",
    template: "%s | INFO-MEDIA iTech",
  },
  description:
    "Installation, dépannage, maintenance et assistance informatique pour TPE, PME et commerces à Antananarivo et en Analamanga. Demandez un devis.",
  applicationName: site.name,
  authors: [{ name: site.name, url: site.url }],
  creator: site.name,
  publisher: site.name,
  alternates: { canonical: "/" },
  openGraph: {
    type: "website",
    locale: "fr_MG",
    siteName: site.name,
    url: "/",
    title: "INFO-MEDIA iTech — Informatique et maintenance à Antananarivo",
    description:
      "Installation, dépannage, maintenance et assistance informatique pour TPE, PME et commerces à Antananarivo et en Analamanga.",
    images: [
      {
        url: "/og-image.png",
        width: 1200,
        height: 630,
        alt: "INFO-MEDIA iTech — votre informatique fonctionne, votre entreprise avance",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "INFO-MEDIA iTech — Informatique et maintenance à Antananarivo",
    description:
      "Installation, dépannage, maintenance et assistance informatique à Antananarivo et en Analamanga.",
    images: ["/og-image.png"],
  },
  robots: { index: true, follow: true },
};

const jsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "LocalBusiness",
      "@id": `${site.url}/#business`,
      name: site.name,
      url: site.url,
      image: `${site.url}/og-image.png`,
      logo: `${site.url}/icon.svg`,
      telephone: "+261349285918",
      email: site.email,
      taxID: site.legal.nif,
      identifier: [
        { "@type": "PropertyValue", name: "NIF", value: site.legal.nif },
        { "@type": "PropertyValue", name: "STAT", value: site.legal.stat },
        { "@type": "PropertyValue", name: "RCS", value: site.legal.rcs },
      ],
      priceRange: "Sur devis",
      description:
        "Prestataire informatique à Antananarivo : installation, dépannage, maintenance et assistance pour TPE, PME et commerces.",
      address: {
        "@type": "PostalAddress",
        streetAddress: "Lot AKT ID 57 BIS, Vontovorona",
        addressLocality: "Antananarivo",
        addressCountry: "MG",
      },
      areaServed: ["Antananarivo", "Analamanga"],
      ...(site.facebook ? { sameAs: [site.facebook] } : {}),
      hasOfferCatalog: {
        "@type": "OfferCatalog",
        name: "Services informatiques",
        itemListElement: offers.map((offer) => ({
          "@type": "Offer",
          itemOffered: {
            "@type": "Service",
            name: offer.title,
            description: offer.text,
          },
        })),
      },
    },
    {
      "@type": "WebSite",
      "@id": `${site.url}/#website`,
      url: site.url,
      name: site.name,
      inLanguage: "fr",
      publisher: { "@id": `${site.url}/#business` },
    },
    {
      "@type": "FAQPage",
      "@id": `${site.url}/#faq`,
      mainEntity: faq.map(([question, answer]) => ({
        "@type": "Question",
        name: question,
        acceptedAnswer: { "@type": "Answer", text: answer },
      })),
    },
  ],
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="fr">
      <body
        id="top"
        className="bg-paper pb-16 font-sans text-ink antialiased md:pb-0"
      >
        <noscript>
          <style>{`.reveal { opacity: 1; transform: none; }`}</style>
        </noscript>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c") }}
        />
        <Header />
        <main id="contenu">{children}</main>
        <Footer />
        <StickyBar />
      </body>
    </html>
  );
}
