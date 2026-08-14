import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BicycleRow } from "@/components/bike/bicycle-card";
import { Gallery } from "@/components/bike/gallery";
import {
  ContactButton,
  ShareButton,
  StickyContactBar,
  ViewTracker,
} from "@/components/bike/listing-actions";
import { FavouriteAction } from "@/components/bike/favourite-button";
import { KeyFacts, SpecGrid } from "@/components/bike/spec-grid";
import { Badge } from "@/components/ui/badge";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ArrowLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { PinIcon, ShieldIcon, StoreIcon, UserIcon } from "@/components/ui/icons";
import { bikes } from "@/lib/data/bikes";
import { categoryBySlug, categoryLabel } from "@/lib/data/categories";
import { dealerBySlug } from "@/lib/data/dealers";
import {
  bikeTitle,
  conditionLabel,
  formatListedAge,
  formatPrice,
  formatRiderHeight,
} from "@/lib/format";
import { getBike, getNearby, getSimilar, valueSignal } from "@/lib/repository";
import { JsonLd, productJsonLd } from "@/lib/seo";

export function generateStaticParams() {
  return bikes.map((bike) => ({ slug: bike.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const bike = getBike(slug);
  if (!bike) return {};

  const title = `${bikeTitle(bike)} — ${formatPrice(bike.price)}`;
  return {
    title,
    description: `${bikeTitle(bike)} ${bike.year}, ${bike.frameSize.label}, ${conditionLabel(
      bike.condition,
    ).toLowerCase()}. Sælges i ${bike.place.city} af ${
      bike.sellerType === "forhandler" ? "forhandler" : "privat sælger"
    }.`,
    alternates: { canonical: `/cykel/${bike.slug}` },
    openGraph: { title, type: "website" },
  };
}

export default async function BikeDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const bike = getBike(slug);
  if (!bike) notFound();

  const category = categoryBySlug.get(bike.category);
  const dealer = bike.dealerSlug ? dealerBySlug.get(bike.dealerSlug) : undefined;
  const similar = getSimilar(bike, 8);
  const nearby = getNearby(bike.place.postalCode, 8, bike.id);
  const signal = valueSignal(bike);
  const riderHeight = formatRiderHeight(bike.frameSize);

  return (
    <div className="bg-canvas pb-28 lg:pb-20">
      <JsonLd data={productJsonLd(bike)} />
      <ViewTracker id={bike.id} />

      <Container className="pt-6">
        <Breadcrumbs
          items={[
            { name: "Forside", href: "/" },
            { name: "Alle cykler", href: "/cykler" },
            ...(category
              ? [{ name: category.name, href: `/cykler/${category.slug}` }]
              : []),
            { name: bikeTitle(bike), href: `/cykel/${bike.slug}` },
          ]}
        />

        <div className="grid gap-8 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
          {/* --------------------------------------------------------- media */}
          <div>
            <Gallery bike={bike} />
          </div>

          {/* ---------------------------------------------------------- info */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone="outline">{categoryLabel(bike.category)}</Badge>
              <Badge tone="neutral">{conditionLabel(bike.condition)}</Badge>
              {bike.warrantyMonths && (
                <Badge tone="positive" icon={<ShieldIcon size={13} />}>
                  {bike.warrantyMonths} mdr. garanti
                </Badge>
              )}
            </div>

            <h1 className="mt-3 text-h1">{bikeTitle(bike)}</h1>
            <p className="mt-1.5 text-body text-ink-muted">
              {bike.year} · {bike.frameSize.label}
              {riderHeight && ` · passer ${riderHeight}`}
            </p>

            <div className="mt-5 flex flex-wrap items-baseline gap-3">
              <p data-numeric className="text-h1 text-ink">
                {formatPrice(bike.price)}
              </p>
              {bike.previousPrice && (
                <p data-numeric className="text-body-lg text-ink-subtle line-through">
                  {formatPrice(bike.previousPrice)}
                </p>
              )}
            </div>

            {signal?.kind === "reduced" && (
              <p className="mt-2 text-body text-accent">
                Sælgeren har sat prisen ned med {signal.percent} %.
              </p>
            )}

            <div className="mt-6">
              <KeyFacts bike={bike} />
            </div>

            {/* --------------------------------------------------- seller */}
            <div className="mt-6 rounded-lg border border-line bg-surface p-4">
              <div className="flex items-start gap-3">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-md bg-surface-sunken text-ink-muted">
                  {bike.sellerType === "forhandler" ? (
                    <StoreIcon size={20} />
                  ) : (
                    <UserIcon size={20} />
                  )}
                </span>
                <div className="min-w-0 flex-1">
                  <p className="text-label uppercase text-ink-subtle">
                    {bike.sellerType === "forhandler" ? "Forhandler" : "Privat sælger"}
                  </p>
                  <p className="mt-1 text-h4">
                    {dealer ? (
                      <Link
                        href={`/forhandlere/${dealer.slug}`}
                        className="hover:underline decoration-1 underline-offset-2"
                      >
                        {bike.sellerName}
                      </Link>
                    ) : (
                      bike.sellerName
                    )}
                  </p>
                  <p className="mt-0.5 inline-flex items-center gap-1.5 text-small text-ink-muted">
                    <PinIcon size={14} className="text-ink-subtle" />
                    {bike.place.city} · {bike.place.postalCode}
                  </p>
                  {dealer && (
                    <p className="mt-2 text-small text-ink-muted">{dealer.specialty}</p>
                  )}
                </div>
              </div>
            </div>

            {/* ------------------------------------------------------- CTA */}
            <div className="mt-5 hidden flex-wrap gap-3 lg:flex">
              <ContactButton bike={bike} />
              <FavouriteAction id={bike.id} title={bikeTitle(bike)} />
              <ShareButton bike={bike} />
            </div>

            <p className="mt-4 text-small text-ink-subtle">
              Annonce oprettet {formatListedAge(bike.daysAgo).toLowerCase()} · Annonce-id{" "}
              {bike.id}
            </p>
          </div>
        </div>

        {/* ------------------------------------------------------ long form */}
        <div className="mt-14 grid gap-12 lg:grid-cols-[1.15fr_1fr] lg:gap-12">
          <div className="space-y-12">
            <section aria-labelledby="om-cyklen">
              <h2 id="om-cyklen" className="text-h2">
                Om cyklen
              </h2>
              <p className="mt-4 max-w-prose text-body-lg text-ink-muted">
                {bike.description}
              </p>
            </section>

            <section aria-labelledby="specifikationer">
              <h2 id="specifikationer" className="mb-6 text-h2">
                Specifikationer
              </h2>
              <SpecGrid bike={bike} />
            </section>
          </div>

          <div className="space-y-8">
            <section
              aria-labelledby="stoerrelse"
              className="rounded-xl border border-line bg-surface p-5"
            >
              <h2 id="stoerrelse" className="text-h3">
                Passer den til dig?
              </h2>
              <p className="mt-3 text-body text-ink-muted">
                Cyklen er en <strong className="font-medium text-ink">{bike.frameSize.label}</strong>
                {riderHeight ? (
                  <>
                    {" "}
                    og passer typisk ryttere på{" "}
                    <strong className="font-medium text-ink">{riderHeight}</strong>.
                  </>
                ) : (
                  "."
                )}
              </p>
              <p className="mt-3 text-small text-ink-muted">
                Vejledningen er baseret på producentens geometri. Er du imellem to
                størrelser, betyder din benlængde mere end din højde — bed sælgeren om
                sadelhøjden målt fra kranken.
              </p>
              <ArrowLink
                href="/guide/saadan-finder-du-den-rigtige-stelstoerrelse"
                className="mt-4"
              >
                Guide til stelstørrelse
              </ArrowLink>
            </section>

            <section
              aria-labelledby="foer-du-koeber"
              className="rounded-xl border border-line bg-surface p-5"
            >
              <h2 id="foer-du-koeber" className="text-h3">
                Før du køber
              </h2>
              <ul className="mt-3 space-y-2.5 text-body text-ink-muted">
                <li>Aftal at se og prøve cyklen, inden du betaler.</li>
                <li>Bed om stelnummeret og slå det op i Politiets register.</li>
                <li>Bed om kvittering med navn, dato, stelnummer og pris.</li>
                {bike.specs.batteryWh && (
                  <li>Spørg til batteriets alder og antal ladecyklusser.</li>
                )}
              </ul>
              <ArrowLink href="/guide/tjekliste-koeb-af-brugt-cykel" className="mt-4">
                Hele tjeklisten
              </ArrowLink>
            </section>
          </div>
        </div>
      </Container>

      {/* -------------------------------------------------- keep browsing */}
      <div className="mt-16 border-t border-line bg-surface py-14">
        <Container>
          <div className="mb-6 flex items-end justify-between gap-4">
            <h2 className="text-h2">Lignende cykler</h2>
            <ArrowLink href={`/cykler/${bike.category}`}>
              Se alle {category?.name.toLowerCase()}
            </ArrowLink>
          </div>
          <BicycleRow bikes={similar} ariaLabel="Lignende cykler" />
        </Container>
      </div>

      {nearby.items.length > 0 && (
        <div className="border-t border-line bg-canvas py-14">
          <Container>
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className="text-h2">Flere cykler i nærheden</h2>
              <ArrowLink
                href={`/cykler?naer=${bike.place.postalCode}&radius=25&sortering=afstand`}
              >
                Se alle nær {bike.place.city}
              </ArrowLink>
            </div>
            <BicycleRow
              bikes={nearby.items}
              distances={nearby.distances}
              ariaLabel="Cykler i nærheden"
            />
          </Container>
        </div>
      )}

      <StickyContactBar bike={bike} />
    </div>
  );
}
