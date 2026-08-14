import Link from "next/link";
import { BikeImage } from "@/components/bike/bike-image";
import { SearchBox } from "@/components/search/search-box";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { bikeTitle, formatNumber, formatPrice } from "@/lib/format";
import type { Suggestion } from "@/lib/repository";
import type { Bicycle } from "@/lib/types";

const shortcuts = [
  { label: "Elcykel", href: "/cykler/elcykler" },
  { label: "Gravel", href: "/cykler/gravelcykler" },
  { label: "Racer", href: "/cykler/racercykler" },
  { label: "Citybike", href: "/cykler/citybikes" },
  { label: "Mountainbike", href: "/cykler/mountainbikes" },
  { label: "Ladcykel", href: "/cykler/ladcykler" },
];

/**
 * The hero answers one question — what is this site — and offers exactly two
 * ways forward: search if you know, browse a type if you half-know. Everything
 * else on the homepage handles "I don't know".
 */
export function Hero({
  seeds,
  showcase,
  totalListings,
  dealerShare,
}: {
  seeds: Suggestion[];
  showcase: Bicycle;
  totalListings: number;
  dealerShare: number;
}) {
  return (
    <section className="border-b border-line bg-surface">
      <Container className="grid gap-12 py-12 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:gap-16 lg:py-20">
        {/* min-w-0: grid items default to min-width:auto, which lets long
            content push the track wider than the viewport on small screens. */}
        <div className="min-w-0 max-w-xl">
          <h1 className="text-display text-ink">Find din næste cykel.</h1>
          <p className="mt-5 max-w-lg text-body-lg text-ink-muted">
            Nye og brugte cykler fra forhandlere og private — samlet ét sted.
          </p>

          <div className="mt-8">
            <SearchBox seeds={seeds} size="lg" submitLabel="Find cykel" />
          </div>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            {shortcuts.map((shortcut) => (
              <Link
                key={shortcut.href}
                href={shortcut.href}
                className="inline-flex h-9 items-center rounded-sm border border-line bg-canvas px-3.5 text-small text-ink transition-colors hover:border-line-strong hover:bg-surface-sunken"
              >
                {shortcut.label}
              </Link>
            ))}
          </div>

          <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3">
            <ButtonLink href="/saelg" variant="secondary">
              Sælg din cykel
            </ButtonLink>
            <p data-numeric className="text-small text-ink-muted">
              {formatNumber(totalListings)} cykler til salg · {dealerShare} % fra forhandlere
            </p>
          </div>
        </div>

        {/* ------------------------------------------------------- showcase */}
        <div className="relative min-w-0">
          <div className="overflow-hidden rounded-2xl border border-line bg-surface-sunken">
            <BikeImage
              bike={showcase}
              view="side"
              alt={`${bikeTitle(showcase)} til salg på Cykelbørsen`}
              priority
              className="aspect-4/3 w-full object-cover lg:aspect-5/4"
            />
          </div>

          <Link
            href={`/cykel/${showcase.slug}`}
            className="group absolute -bottom-4 left-4 right-4 flex items-center gap-3 rounded-lg border border-line bg-surface p-3 shadow-lifted transition-transform duration-200 hover:-translate-y-0.5 sm:left-6 sm:right-auto sm:max-w-xs"
          >
            <div className="min-w-0 flex-1">
              <p className="text-label uppercase text-ink-subtle">Udvalgt lige nu</p>
              <p className="mt-1 truncate text-h4 text-ink group-hover:underline">
                {bikeTitle(showcase)}
              </p>
              <p className="mt-0.5 truncate text-small text-ink-muted">
                {showcase.frameSize.label} · {showcase.place.city}
              </p>
            </div>
            <p data-numeric className="shrink-0 text-h4 text-ink">
              {formatPrice(showcase.price)}
            </p>
          </Link>
        </div>
      </Container>
    </section>
  );
}
