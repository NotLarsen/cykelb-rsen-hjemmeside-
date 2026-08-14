"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { bikeTitle } from "@/lib/format";
import type { Bicycle } from "@/lib/types";
import { BikeImage, type BikeView } from "@/components/bike/bike-image";
import { Badge } from "@/components/ui/badge";
import { isNewListing } from "@/lib/format";

const views: { view: BikeView; label: string }[] = [
  { view: "side", label: "Hele cyklen" },
  { view: "cockpit", label: "Styr og cockpit" },
  { view: "drivetrain", label: "Kranksæt og kæde" },
  { view: "rear", label: "Baghjul og sadel" },
];

/**
 * Listing gallery.
 *
 * Thumbnails are real controls: arrow keys move between them, the active one
 * is announced, and the main image gets a descriptive alt text that changes
 * with the selection.
 */
export function Gallery({ bike }: { bike: Bicycle }) {
  const [index, setIndex] = useState(0);
  const title = bikeTitle(bike);
  const active = views[index];

  return (
    <div>
      <div className="relative overflow-hidden rounded-xl border border-line bg-surface-sunken">
        <BikeImage
          bike={bike}
          view={active.view}
          alt={`${title} — ${active.label.toLowerCase()}`}
          priority
          className="aspect-4/3 w-full object-cover"
        />
        <div className="pointer-events-none absolute left-4 top-4 flex flex-wrap gap-1.5">
          {isNewListing(bike) && <Badge tone="inverse">Ny annonce</Badge>}
          {bike.previousPrice && <Badge tone="accent">Pris sat ned</Badge>}
        </div>
      </div>

      <ul
        className="mt-3 grid grid-cols-4 gap-3"
        aria-label={`Billeder af ${title}`}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight") setIndex((i) => (i + 1) % views.length);
          if (event.key === "ArrowLeft") setIndex((i) => (i - 1 + views.length) % views.length);
        }}
      >
        {views.map((entry, i) => (
          <li key={entry.view}>
            <button
              type="button"
              aria-current={i === index ? "true" : undefined}
              onClick={() => setIndex(i)}
              className={cn(
                "block w-full overflow-hidden rounded-md border-2 transition-colors",
                i === index ? "border-brand" : "border-transparent hover:border-line-strong",
              )}
            >
              <BikeImage
                bike={bike}
                view={entry.view}
                alt=""
                className="aspect-4/3 w-full object-cover"
              />
              <span className="sr-only">{entry.label}</span>
            </button>
          </li>
        ))}
      </ul>

      <p className="mt-3 text-small text-ink-subtle">
        Billederne er genereret ud fra cyklens specifikationer. På en rigtig annonce står
        sælgerens egne fotos her.
      </p>
    </div>
  );
}
