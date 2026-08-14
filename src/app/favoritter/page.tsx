import type { Metadata } from "next";
import { SavedView } from "@/components/favourites/saved-view";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Container } from "@/components/ui/section";
import { getListingIndex } from "@/lib/repository";

export const metadata: Metadata = {
  title: "Favoritter og gemte søgninger",
  description:
    "Dine gemte cykler, gemte søgninger og de annoncer du har set for nylig.",
  robots: { index: false },
  alternates: { canonical: "/favoritter" },
};

export default function FavouritesPage() {
  return (
    <div className="bg-canvas pb-20">
      <Container className="pt-6">
        <Breadcrumbs
          items={[
            { name: "Forside", href: "/" },
            { name: "Favoritter", href: "/favoritter" },
          ]}
        />

        <div className="max-w-2xl">
          <h1 className="text-h1">Dine cykler</h1>
          <p className="mt-3 text-body-lg text-ink-muted">
            Gemte annoncer, gemte søgninger og det du har kigget på for nylig. Alt ligger
            i din browser — du behøver ikke oprette en konto.
          </p>
        </div>

        <div className="mt-12">
          <SavedView index={getListingIndex()} />
        </div>
      </Container>
    </div>
  );
}
