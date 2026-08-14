"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { useFavourites } from "@/lib/storage";
import { HeartIcon } from "@/components/ui/icons";

/**
 * Favourite toggle. Uses `aria-pressed` rather than a changing label so screen
 * reader users hear the state, and gives immediate visual feedback — the
 * action is local, so there is never a spinner.
 */
export function FavouriteButton({
  id,
  title,
  variant = "overlay",
  className,
}: {
  id: string;
  title: string;
  variant?: "overlay" | "inline";
  className?: string;
}) {
  const { has, toggle } = useFavourites();
  const [pulse, setPulse] = useState(false);
  const active = has(id);

  return (
    <button
      type="button"
      aria-pressed={active}
      aria-label={active ? `Fjern ${title} fra favoritter` : `Gem ${title} som favorit`}
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        toggle(id);
        if (!active) {
          setPulse(true);
          window.setTimeout(() => setPulse(false), 360);
        }
      }}
      className={cn(
        "relative z-1 flex size-11 shrink-0 items-center justify-center rounded-md",
        "transition-colors duration-150",
        variant === "overlay"
          ? "bg-surface/85 text-ink shadow-subtle backdrop-blur-[2px] hover:bg-surface"
          : "border border-line-strong bg-surface text-ink hover:border-ink-subtle",
        active && "text-critical",
        className,
      )}
    >
      <span className={cn("flex", pulse && "animate-pop")}>
        <HeartIcon filled={active} size={20} />
      </span>
    </button>
  );
}

/** Full-width variant used on the listing detail page. */
export function FavouriteAction({ id, title }: { id: string; title: string }) {
  const { has, toggle } = useFavourites();
  const active = has(id);

  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => toggle(id)}
      className={cn(
        "inline-flex h-11 items-center justify-center gap-2 rounded-md border px-5",
        "text-body font-medium transition-colors duration-150",
        active
          ? "border-critical/30 bg-critical-tint text-critical"
          : "border-line-strong bg-surface text-ink hover:border-ink-subtle",
      )}
    >
      <HeartIcon filled={active} size={18} />
      {active ? "Gemt" : "Gem"}
      <span className="sr-only">{title}</span>
    </button>
  );
}
