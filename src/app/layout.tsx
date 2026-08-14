import type { Metadata, Viewport } from "next";
import { Inter, Instrument_Sans } from "next/font/google";
import { Header } from "@/components/layout/header";
import { Footer } from "@/components/layout/footer";
import { getSuggestionSeeds } from "@/lib/repository";
import { JsonLd, organizationJsonLd, SITE_NAME, SITE_URL } from "@/lib/seo";
import "./globals.css";

// Danish only needs the `latin` subset — æ, ø and å all live in Latin-1
// Supplement, so `latin-ext` would be ~40% of the font payload for nothing.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const instrument = Instrument_Sans({
  subsets: ["latin"],
  variable: "--font-instrument",
  display: "swap",
  weight: ["600"],
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Cykelbørsen — find din næste cykel",
    template: `%s | ${SITE_NAME}`,
  },
  description:
    "Nye og brugte cykler fra forhandlere og private — samlet ét sted. Find elcykler, gravel, racercykler, mountainbikes, citybikes og ladcykler i hele Danmark.",
  openGraph: {
    type: "website",
    locale: "da_DK",
    siteName: SITE_NAME,
    url: SITE_URL,
  },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#faf9f7",
  colorScheme: "light",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  // The suggestion index is built on the server and handed to the header so
  // the search overlay can respond instantly without shipping the inventory.
  const seeds = getSuggestionSeeds();

  return (
    <html lang="da" className={`${inter.variable} ${instrument.variable}`}>
      <body className="min-h-dvh antialiased">
        <a
          href="#indhold"
          className="skip-link rounded-md bg-brand px-4 py-2.5 text-body font-medium text-ink-inverse shadow-lifted"
        >
          Gå til indhold
        </a>
        <JsonLd data={organizationJsonLd()} />
        <Header seeds={seeds} />
        <main id="indhold">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
