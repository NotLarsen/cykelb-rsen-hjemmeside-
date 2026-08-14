import type { Metadata } from "next";
import { MarketplaceView } from "@/components/marketplace/marketplace-view";
import { parseQuery, type RawParams } from "@/lib/url-query";

export const metadata: Metadata = {
  title: "Alle cykler til salg",
  description:
    "Søg blandt alle nye og brugte cykler på Cykelbørsen. Filtrér på type, mærke, stelstørrelse, stand, pris, sted og sælger.",
  alternates: { canonical: "/cykler" },
};

export default async function MarketplacePage({
  searchParams,
}: {
  searchParams: Promise<RawParams>;
}) {
  const params = await searchParams;
  const query = parseQuery(params);

  const title = query.q ? `Søgning: «${query.q}»` : "Alle cykler";

  return (
    <MarketplaceView
      title={title}
      intro={
        query.q
          ? "Ret søgningen eller brug filtrene, hvis du vil snævre ind."
          : "Nye og brugte cykler fra hele landet. Brug filtrene til venstre, eller start med en cykeltype."
      }
      query={query}
      basePath="/cykler"
      crumbs={[
        { name: "Forside", href: "/" },
        { name: "Alle cykler", href: "/cykler" },
      ]}
    />
  );
}
