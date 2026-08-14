"use client";

import { useRouter, useSearchParams } from "next/navigation";
import { useEffect, useState, useTransition, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { majorCities, nearestPlace } from "@/lib/data/places";
import { usePostcode } from "@/lib/storage";
import { Button } from "@/components/ui/button";
import { CrosshairIcon, PinIcon } from "@/components/ui/icons";

/**
 * Location controls for "Cykler nær dig".
 *
 * The results themselves are rendered on the server and passed in as children:
 * choosing a location updates the URL, Next re-renders the section, and the
 * children fade during the transition. That keeps the inventory on the server
 * while the interaction stays instant.
 *
 * Browsing is never blocked by the location permission — the section always
 * shows results, and the permission prompt only fires on an explicit tap.
 */
export function NearYouControls({
  activePostcode,
  placeName,
  children,
}: {
  activePostcode: string;
  placeName?: string;
  children: ReactNode;
}) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const { postcode: remembered, setPostcode } = usePostcode();
  const [draft, setDraft] = useState("");
  const [geoError, setGeoError] = useState<string>();
  const [locating, setLocating] = useState(false);

  const apply = (next: string) => {
    setPostcode(next);
    const params = new URLSearchParams(searchParams.toString());
    params.set("naer", next);
    startTransition(() => {
      router.replace(`/?${params.toString()}#naer-dig`, { scroll: false });
    });
  };

  // Restore the visitor's last location on their next visit, but never
  // override an explicit choice already in the URL.
  useEffect(() => {
    if (remembered && !searchParams.get("naer") && remembered !== activePostcode) {
      apply(remembered);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [remembered]);

  const useMyLocation = () => {
    if (!navigator.geolocation) {
      setGeoError("Din browser understøtter ikke positionsbestemmelse.");
      return;
    }
    setLocating(true);
    setGeoError(undefined);
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const place = nearestPlace({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocating(false);
        apply(place.postalCode);
      },
      () => {
        setLocating(false);
        setGeoError("Vi kunne ikke hente din position. Indtast dit postnummer i stedet.");
      },
      { timeout: 8000, maximumAge: 300_000 },
    );
  };

  return (
    <>
      <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="inline-flex items-center gap-2 text-body text-ink-muted">
          <PinIcon size={18} className="text-ink-subtle" />
          Viser cykler nær{" "}
          <strong className="font-medium text-ink">{placeName ?? activePostcode}</strong>
        </p>

        <div className="flex flex-wrap items-center gap-2">
          <Button
            variant="secondary"
            size="sm"
            onClick={useMyLocation}
            disabled={locating}
          >
            <CrosshairIcon size={16} />
            {locating ? "Finder dig…" : "Brug min position"}
          </Button>

          <form
            onSubmit={(event) => {
              event.preventDefault();
              if (/^\d{4}$/.test(draft)) apply(draft);
            }}
            className="flex items-center gap-2"
          >
            <label htmlFor="naer-postnummer" className="sr-only">
              Postnummer
            </label>
            <input
              id="naer-postnummer"
              inputMode="numeric"
              pattern="\d{4}"
              maxLength={4}
              placeholder="Postnr."
              value={draft}
              onChange={(event) => setDraft(event.target.value.replace(/\D/g, ""))}
              className="h-9 w-24 rounded-md border border-line-strong bg-surface px-3 text-small text-ink placeholder:text-ink-subtle focus:border-brand focus:outline-none"
            />
            <Button type="submit" variant="secondary" size="sm" disabled={draft.length !== 4}>
              Vis
            </Button>
          </form>
        </div>
      </div>

      <ul className="mb-6 flex flex-wrap gap-2" aria-label="Vælg by">
        {majorCities.map((city) => {
          const active = city.postalCode === activePostcode;
          return (
            <li key={city.postalCode}>
              <button
                type="button"
                aria-pressed={active}
                onClick={() => apply(city.postalCode)}
                className={cn(
                  "inline-flex h-9 items-center rounded-sm border px-3.5 text-small transition-colors",
                  active
                    ? "border-brand bg-brand-tint font-medium text-brand"
                    : "border-line bg-surface text-ink-muted hover:border-line-strong hover:text-ink",
                )}
              >
                {city.label}
              </button>
            </li>
          );
        })}
      </ul>

      {geoError && (
        <p role="status" className="mb-4 text-small text-caution">
          {geoError}
        </p>
      )}

      <div
        aria-busy={pending}
        className={cn(
          "transition-opacity duration-200",
          pending && "pointer-events-none opacity-50",
        )}
      >
        {children}
      </div>
    </>
  );
}
