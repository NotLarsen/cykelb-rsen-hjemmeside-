"use client";

import { useRouter } from "next/navigation";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { filterSuggestions } from "@/lib/search-client";
import type { Suggestion } from "@/lib/repository";
import { SearchIcon, TagIcon, PinIcon, BikeIcon, StoreIcon } from "@/components/ui/icons";
import { Button } from "@/components/ui/button";

const kindIcon: Record<Suggestion["kind"], typeof SearchIcon> = {
  maerke: StoreIcon,
  model: BikeIcon,
  kategori: TagIcon,
  sted: PinIcon,
};

export interface SearchBoxProps {
  seeds: Suggestion[];
  size?: "md" | "lg";
  placeholder?: string;
  defaultValue?: string;
  autoFocus?: boolean;
  /** Renders the submit button inside the field. */
  submitLabel?: string;
  onNavigate?: () => void;
  className?: string;
  /** Suggestions shown before the user types anything. */
  emptyState?: React.ReactNode;
}

/**
 * Combobox search, shared by the header overlay and the homepage hero.
 *
 * Implements the ARIA combobox pattern properly: the input keeps focus while
 * arrow keys move `aria-activedescendant` through the listbox, so screen
 * reader users hear each suggestion without losing their place in the field.
 */
export function SearchBox({
  seeds,
  size = "md",
  placeholder = "Søg efter mærke, model eller cykeltype",
  defaultValue = "",
  autoFocus,
  submitLabel,
  onNavigate,
  className,
  emptyState,
}: SearchBoxProps) {
  const router = useRouter();
  const listId = useId();
  const inputRef = useRef<HTMLInputElement>(null);
  const [value, setValue] = useState(defaultValue);
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);

  const suggestions = useMemo(
    () => filterSuggestions(seeds, value),
    [seeds, value],
  );

  // Deferred by a frame: when this box lives inside a <dialog>, showModal()
  // moves focus to the dialog's first focusable child after effects run, so
  // focusing synchronously here would be immediately undone.
  useEffect(() => {
    if (!autoFocus) return;
    const frame = requestAnimationFrame(() => inputRef.current?.focus());
    return () => cancelAnimationFrame(frame);
  }, [autoFocus]);

  const go = (href: string) => {
    setOpen(false);
    onNavigate?.();
    router.push(href);
  };

  const submit = () => {
    if (active >= 0 && suggestions[active]) {
      go(suggestions[active].href);
      return;
    }
    const trimmed = value.trim();
    go(trimmed ? `/cykler?q=${encodeURIComponent(trimmed)}` : "/cykler");
  };

  const showList = open && (suggestions.length > 0 || (!value && Boolean(emptyState)));

  return (
    <div className={cn("relative", className)}>
      <form
        role="search"
        onSubmit={(event) => {
          event.preventDefault();
          submit();
        }}
        className={cn(
          "flex items-center gap-2 rounded-lg border bg-surface transition-[border-color,box-shadow]",
          "border-line-strong focus-within:border-brand focus-within:shadow-subtle",
          size === "lg" ? "h-14 pl-4 pr-2 sm:h-16 sm:pl-5" : "h-12 pl-3.5 pr-1.5",
        )}
      >
        <SearchIcon
          size={size === "lg" ? 22 : 19}
          className="shrink-0 text-ink-subtle"
        />
        <input
          ref={inputRef}
          type="search"
          role="combobox"
          aria-expanded={showList}
          aria-controls={listId}
          aria-autocomplete="list"
          aria-activedescendant={active >= 0 ? `${listId}-${active}` : undefined}
          aria-label="Søg efter cykler"
          autoComplete="off"
          placeholder={placeholder}
          value={value}
          onChange={(event) => {
            setValue(event.target.value);
            setOpen(true);
            // New query, new list — the highlighted row is no longer valid.
            setActive(-1);
          }}
          onFocus={() => setOpen(true)}
          onBlur={() => window.setTimeout(() => setOpen(false), 140)}
          onKeyDown={(event) => {
            if (event.key === "ArrowDown") {
              event.preventDefault();
              setOpen(true);
              setActive((i) => (i + 1) % Math.max(suggestions.length, 1));
            } else if (event.key === "ArrowUp") {
              event.preventDefault();
              setActive((i) => (i <= 0 ? suggestions.length - 1 : i - 1));
            } else if (event.key === "Escape") {
              setOpen(false);
              setActive(-1);
            }
          }}
          className={cn(
            "min-w-0 flex-1 bg-transparent text-ink outline-none placeholder:text-ink-subtle",
            "[&::-webkit-search-cancel-button]:appearance-none",
            size === "lg" ? "text-body-lg" : "text-body",
          )}
        />
        {submitLabel ? (
          <Button type="submit" size={size === "lg" ? "md" : "sm"} className="shrink-0">
            {submitLabel}
          </Button>
        ) : (
          <button type="submit" className="sr-only">
            Søg
          </button>
        )}
      </form>

      {showList && (
        <div
          className={cn(
            "absolute inset-x-0 top-[calc(100%+0.5rem)] z-30 overflow-hidden rounded-lg",
            "border border-line bg-surface shadow-lifted animate-fade-up",
          )}
        >
          {suggestions.length > 0 ? (
            <ul id={listId} role="listbox" aria-label="Forslag" className="py-1.5">
              {suggestions.map((suggestion, index) => {
                const Glyph = kindIcon[suggestion.kind];
                return (
                  <li
                    key={`${suggestion.kind}-${suggestion.label}`}
                    id={`${listId}-${index}`}
                    role="option"
                    aria-selected={index === active}
                    onMouseDown={(event) => {
                      event.preventDefault();
                      go(suggestion.href);
                    }}
                    onMouseEnter={() => setActive(index)}
                    className={cn(
                      "flex cursor-pointer items-center gap-3 px-4 py-2.5 text-body",
                      index === active ? "bg-surface-sunken" : "bg-transparent",
                    )}
                  >
                    <Glyph size={17} className="shrink-0 text-ink-subtle" />
                    <span className="min-w-0 flex-1 truncate text-ink">{suggestion.label}</span>
                    <span className="shrink-0 text-small text-ink-subtle">
                      {suggestion.hint}
                    </span>
                  </li>
                );
              })}
            </ul>
          ) : (
            <div id={listId}>{emptyState}</div>
          )}
        </div>
      )}
    </div>
  );
}
