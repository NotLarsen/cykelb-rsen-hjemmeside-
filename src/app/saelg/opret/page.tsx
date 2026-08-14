import type { Metadata } from "next";
import { CreateListingFlow } from "@/components/sell/create-listing-flow";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Container } from "@/components/ui/section";
import { allBrands } from "@/lib/data/catalog";
import { categories } from "@/lib/data/categories";

export const metadata: Metadata = {
  title: "Opret annonce",
  description: "Sæt din cykel til salg på Cykelbørsen — gratis og på få minutter.",
  robots: { index: false },
};

export default function CreateListingPage() {
  return (
    <div className="bg-canvas pb-20">
      <Container className="pt-6">
        <Breadcrumbs
          items={[
            { name: "Forside", href: "/" },
            { name: "Sælg cykel", href: "/saelg" },
            { name: "Opret annonce", href: "/saelg/opret" },
          ]}
        />

        <div className="mx-auto max-w-2xl">
          <h1 className="text-h1">Opret annonce</h1>
          <p className="mt-3 text-body-lg text-ink-muted">
            Tre trin. Du kan gemme undervejs og gøre den færdig senere.
          </p>

          <div className="mt-10">
            <CreateListingFlow
              brands={allBrands}
              categories={categories.map((category) => ({
                slug: category.slug,
                name: category.name,
              }))}
            />
          </div>
        </div>
      </Container>
    </div>
  );
}
