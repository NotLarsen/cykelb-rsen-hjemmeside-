import type { Metadata } from "next";
import { BicycleGrid, BicycleRow } from "@/components/bike/bicycle-card";
import { Deals } from "@/components/home/deals";
import { DealersSection, type DealerSummary } from "@/components/home/dealers-section";
import { FinderTeaser } from "@/components/home/finder-teaser";
import { GuidesSection } from "@/components/home/guides-section";
import { Hero } from "@/components/home/hero";
import { NearYouControls } from "@/components/home/near-you";
import { SellSection } from "@/components/home/sell-section";
import { Trust } from "@/components/home/trust";
import { UseCases } from "@/components/home/use-cases";
import { ArrowLink } from "@/components/ui/button";
import { Container, Section, SectionHeader } from "@/components/ui/section";
import { useCases } from "@/lib/data/categories";
import { dealers } from "@/lib/data/dealers";
import { guides } from "@/lib/data/guides";
import { findPlace } from "@/lib/data/places";
import {
  dealerListingShare,
  dealerStats,
  getByCategory,
  getDeals,
  getFeatured,
  getNearby,
  getNewest,
  getSuggestionSeeds,
  totalListings,
} from "@/lib/repository";
import type { Bicycle } from "@/lib/types";

export const metadata: Metadata = {
  title: "Cykelbørsen — find din næste cykel",
  description:
    "Nye og brugte cykler fra forhandlere og private — samlet ét sted. Få hjælp til at vælge den rigtige cykel, eller søg direkte blandt alle annoncer.",
  alternates: { canonical: "/" },
};

const DEFAULT_POSTCODE = "1050";

export default async function HomePage({
  searchParams,
}: {
  searchParams: Promise<{ naer?: string }>;
}) {
  const { naer } = await searchParams;

  const seeds = getSuggestionSeeds();
  const featured = getFeatured(8);

  // The hero shows a whole bicycle in profile, so pick a two-wheeler — a cargo
  // bike or a kid's bike reads oddly at that size.
  const showcase =
    featured.find(
      (bike) => bike.category !== "ladcykler" && bike.category !== "bornecykler",
    ) ?? featured[0];
  const newest = getNewest(8);
  const deals = getDeals(8);

  const postcode = /^\d{4}$/.test(naer ?? "") ? (naer as string) : DEFAULT_POSTCODE;
  const nearby = getNearby(postcode, 8);
  const placeName = findPlace(postcode)?.city;

  // One representative listing per use case, so the cards show real inventory
  // rather than stock imagery.
  const representatives: Record<string, Bicycle> = {};
  for (const useCase of useCases) {
    const match = getByCategory(useCase.categories[0], 1)[0];
    if (match) representatives[useCase.slug] = match;
  }

  const dealerSummaries: DealerSummary[] = dealers
    .map((dealer) => ({ dealer, ...dealerStats(dealer.slug) }))
    .filter((entry) => entry.count > 0)
    .sort((a, b) => b.count - a.count)
    .slice(0, 6);

  return (
    <>
      <Hero
        seeds={seeds}
        showcase={showcase}
        totalListings={totalListings()}
        dealerShare={dealerListingShare()}
      />

      <FinderTeaser />

      <UseCases representatives={representatives} />

      {/* ------------------------------------------------------- udvalgte */}
      <Section tone="surface" labelledBy="udvalgte">
        <Container>
          <SectionHeader
            id="udvalgte"
            eyebrow="Markedspladsen"
            title="Udvalgte cykler"
            description="Et udpluk fra hele markedspladsen — både forhandlere og private sælgere."
            action={<ArrowLink href="/cykler">Se alle cykler</ArrowLink>}
          />
          <BicycleGrid bikes={featured} ariaLabel="Udvalgte cykler" />
        </Container>
      </Section>

      {/* -------------------------------------------------------- nær dig */}
      <Section tone="canvas" labelledBy="naer-dig" id="naer-dig">
        <Container>
          <SectionHeader
            id="naer-dig"
            eyebrow="I nærheden"
            title="Cykler nær dig"
            description="Find en cykel du kan se og prøve i nærheden — det er stadig den bedste måde at undgå en skuffelse på."
            action={
              <ArrowLink href={`/cykler?naer=${postcode}&radius=25&sortering=afstand`}>
                Se alle i nærheden
              </ArrowLink>
            }
          />

          <NearYouControls activePostcode={postcode} placeName={placeName}>
            <BicycleRow
              bikes={nearby.items}
              distances={nearby.distances}
              ariaLabel="Cykler i nærheden"
            />
          </NearYouControls>
        </Container>
      </Section>

      {/* --------------------------------------------------- lige kommet ind */}
      <Section tone="surface" labelledBy="nyeste">
        <Container>
          <SectionHeader
            id="nyeste"
            eyebrow="Nyt"
            title="Lige kommet ind"
            description="De seneste annoncer på markedspladsen. Udbuddet skifter hver dag."
            action={<ArrowLink href="/cykler?sortering=nyeste">Se nyeste annoncer</ArrowLink>}
          />
          <BicycleRow bikes={newest} ariaLabel="Nyeste annoncer" />
        </Container>
      </Section>

      <Deals deals={deals} />

      <Trust />

      <DealersSection dealers={dealerSummaries} />

      <SellSection />

      <GuidesSection guides={guides.slice(0, 3)} />
    </>
  );
}
