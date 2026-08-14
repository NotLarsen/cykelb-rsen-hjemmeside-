"use client";

import Link from "next/link";
import { BicycleCard } from "@/components/bike/bicycle-card";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { BellIcon, ClockIcon, HeartIcon } from "@/components/ui/icons";
import { useFavourites, useRecentlyViewed, useSavedSearches } from "@/lib/storage";
import type { Bicycle } from "@/lib/types";

/**
 * Everything the visitor has saved, in one place.
 *
 * The ids live in the browser; the listing index comes from the server. That
 * keeps the payload small while letting the cards render exactly as they do
 * everywhere else.
 */
export function SavedView({ index }: { index: Bicycle[] }) {
  const byId = new Map(index.map((bike) => [bike.id, bike]));
  const { ids: favouriteIds } = useFavourites();
  const { searches, remove } = useSavedSearches();
  const recentIds = useRecentlyViewed();

  const favourites = favouriteIds
    .map((id) => byId.get(id))
    .filter((bike): bike is Bicycle => Boolean(bike));
  const recent = recentIds
    .map((id) => byId.get(id))
    .filter((bike): bike is Bicycle => Boolean(bike))
    .filter((bike) => !favouriteIds.includes(bike.id));

  return (
    <div className="space-y-16">
      {/* ------------------------------------------------------- favourites */}
      <section aria-labelledby="favoritter-titel">
        <h2 id="favoritter-titel" className="mb-5 text-h2">
          Favoritter{favourites.length > 0 && ` (${favourites.length})`}
        </h2>

        {favourites.length > 0 ? (
          <ul className="grid grid-cols-2 gap-4 sm:gap-5 lg:grid-cols-4 lg:gap-6">
            {favourites.map((bike) => (
              <li key={bike.id} className="min-w-0">
                <BicycleCard bike={bike} className="h-full" />
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<HeartIcon size={22} />}
            title="Du har ikke gemt nogen cykler endnu"
            description="Tryk på hjertet på en annonce, så samler vi den her. Det gør det nemmere at sammenligne over flere dage."
            action={<ButtonLink href="/cykler">Se alle cykler</ButtonLink>}
            secondaryAction={
              <ButtonLink href="/find-cykel" variant="secondary">
                Hjælp mig med at vælge
              </ButtonLink>
            }
          />
        )}
      </section>

      {/* ---------------------------------------------------- saved searches */}
      <section aria-labelledby="soegninger-titel">
        <h2 id="soegninger-titel" className="mb-5 text-h2">
          Gemte søgninger
        </h2>

        {searches.length > 0 ? (
          <ul className="space-y-3">
            {searches.map((search) => (
              <li
                key={search.id}
                className="flex flex-wrap items-center gap-3 rounded-lg border border-line bg-surface p-4"
              >
                <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-brand-tint text-brand">
                  <BellIcon size={19} />
                </span>
                <div className="min-w-0 flex-1">
                  <Link
                    href={search.query}
                    className="text-h4 hover:underline decoration-1 underline-offset-2"
                  >
                    {search.name}
                  </Link>
                  <p data-numeric className="mt-0.5 text-small text-ink-muted">
                    {search.countAtSave} cykler da du gemte søgningen
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => remove(search.id)}
                  className="rounded-xs px-2 py-1 text-small font-medium text-ink-muted hover:text-critical"
                >
                  Fjern
                </button>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState
            icon={<BellIcon size={22} />}
            title="Ingen gemte søgninger"
            description="Når du har filtreret dig frem til noget godt, kan du gemme søgningen. Så er den ét klik væk næste gang."
            action={<ButtonLink href="/cykler">Gå til markedspladsen</ButtonLink>}
          />
        )}
      </section>

      {/* --------------------------------------------------- recently viewed */}
      {recent.length > 0 && (
        <section aria-labelledby="set-titel">
          <h2 id="set-titel" className="mb-5 flex items-center gap-2 text-h2">
            <ClockIcon size={22} className="text-ink-subtle" />
            Set for nylig
          </h2>
          <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {recent.map((bike) => (
              <li key={bike.id}>
                <BicycleCard bike={bike} variant="compact" />
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}
