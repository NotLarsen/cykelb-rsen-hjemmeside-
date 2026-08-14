"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { useFavourites } from "@/lib/storage";
import type { Suggestion } from "@/lib/repository";
import { Logo } from "@/components/layout/logo";
import { SearchBox } from "@/components/search/search-box";
import { Button, ButtonLink, IconButton } from "@/components/ui/button";
import { Modal, Sheet } from "@/components/ui/dialog";
import { HeartIcon, MenuIcon, SearchIcon, UserIcon } from "@/components/ui/icons";

const navigation = [
  { label: "Køb cykel", href: "/cykler" },
  { label: "Sælg cykel", href: "/saelg" },
  { label: "Forhandlere", href: "/forhandlere" },
  { label: "Guide", href: "/guide" },
];

const popularCategories = [
  { label: "Elcykler", href: "/cykler/elcykler" },
  { label: "Gravelcykler", href: "/cykler/gravelcykler" },
  { label: "Racercykler", href: "/cykler/racercykler" },
  { label: "Mountainbikes", href: "/cykler/mountainbikes" },
  { label: "Citybikes", href: "/cykler/citybikes" },
  { label: "Ladcykler", href: "/cykler/ladcykler" },
];

export function Header({ seeds }: { seeds: Suggestion[] }) {
  const pathname = usePathname();
  const [searchOpen, setSearchOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { count } = useFavourites();

  // Route changes should never leave an overlay behind. Adjusted during
  // render rather than in an effect, so the overlay is already gone on the
  // first frame of the new page instead of flashing for one commit.
  const [renderedPath, setRenderedPath] = useState(pathname);
  if (renderedPath !== pathname) {
    setRenderedPath(pathname);
    setSearchOpen(false);
    setMenuOpen(false);
  }

  const isActive = (href: string) =>
    href === "/" ? pathname === "/" : pathname.startsWith(href);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-line bg-canvas/85 backdrop-blur-md">
        <div className="page-container flex h-16 items-center gap-3 lg:h-18">
          <Logo className="mr-auto lg:mr-0" />

          <nav
            aria-label="Hovedmenu"
            className="hidden flex-1 justify-center lg:flex"
          >
            <ul className="flex items-center gap-1">
              {navigation.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive(item.href) ? "page" : undefined}
                    className={cn(
                      "inline-flex h-10 items-center rounded-md px-3.5 text-body transition-colors",
                      isActive(item.href)
                        ? "font-medium text-ink"
                        : "text-ink-muted hover:bg-surface-sunken hover:text-ink",
                    )}
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          <div className="flex items-center gap-1 lg:gap-1.5">
            <IconButton label="Søg" onClick={() => setSearchOpen(true)}>
              <SearchIcon />
            </IconButton>

            <Link
              href="/favoritter"
              aria-label={
                count === 0
                  ? "Favoritter"
                  : count === 1
                    ? "Favoritter, 1 gemt cykel"
                    : `Favoritter, ${count} gemte cykler`
              }
              className={cn(
                "relative flex size-11 items-center justify-center rounded-md",
                "text-ink transition-colors hover:bg-surface-sunken",
              )}
            >
              <HeartIcon filled={count > 0} />
              {count > 0 && (
                <span
                  data-numeric
                  aria-hidden
                  className={cn(
                    "absolute right-1.5 top-1.5 flex min-w-4 items-center justify-center",
                    "rounded-full bg-brand px-1 text-[0.625rem] font-semibold leading-4 text-ink-inverse",
                  )}
                >
                  {count}
                </span>
              )}
            </Link>

            <Link
              href="/log-ind"
              className={cn(
                "hidden h-11 items-center gap-2 rounded-md px-3.5 text-body text-ink",
                "transition-colors hover:bg-surface-sunken lg:inline-flex",
              )}
            >
              <UserIcon size={18} />
              Log ind
            </Link>

            {/* Wrapped rather than given `hidden`: the button's own
                `inline-flex` would otherwise win the display cascade. */}
            <span className="hidden sm:block">
              <ButtonLink href="/saelg">Sæt til salg</ButtonLink>
            </span>

            <IconButton
              label="Åbn menu"
              onClick={() => setMenuOpen(true)}
              className="lg:hidden"
            >
              <MenuIcon />
            </IconButton>
          </div>
        </div>
      </header>

      {/* ------------------------------------------------------------ search */}
      <Modal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Søg efter cykler"
        hideTitle
        className="sm:mt-24 sm:mb-auto"
      >
        <SearchBox
          seeds={seeds}
          size="lg"
          autoFocus={searchOpen}
          onNavigate={() => setSearchOpen(false)}
          emptyState={
            <div className="p-4">
              <p className="mb-2 text-label uppercase text-ink-subtle">Populære kategorier</p>
              <ul className="flex flex-wrap gap-2">
                {popularCategories.map((category) => (
                  <li key={category.href}>
                    <Link
                      href={category.href}
                      className={cn(
                        "inline-flex h-9 items-center rounded-sm border border-line px-3",
                        "text-small text-ink transition-colors hover:border-line-strong hover:bg-surface-sunken",
                      )}
                    >
                      {category.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          }
        />
        <p className="mt-4 text-small text-ink-muted">
          Søg på mærke, model, cykeltype eller by. Fx <em>Trek Domane</em>, <em>gravel</em>{" "}
          eller <em>Aarhus</em>.
        </p>
      </Modal>

      {/* ------------------------------------------------------- mobile menu */}
      <Sheet open={menuOpen} onClose={() => setMenuOpen(false)} title="Menu">
        <nav aria-label="Mobilmenu">
          <ul className="space-y-1">
            {navigation.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive(item.href) ? "page" : undefined}
                  className={cn(
                    "flex min-h-12 items-center rounded-md px-3 text-h4 transition-colors",
                    isActive(item.href)
                      ? "bg-surface-sunken text-ink"
                      : "text-ink hover:bg-surface-sunken",
                  )}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>

          <hr className="my-4 border-line" />

          <ul className="space-y-1">
            <li>
              <Link
                href="/find-cykel"
                className="flex min-h-12 items-center rounded-md px-3 text-body text-ink-muted hover:bg-surface-sunken hover:text-ink"
              >
                Hjælp mig med at vælge
              </Link>
            </li>
            <li>
              <Link
                href="/favoritter"
                className="flex min-h-12 items-center rounded-md px-3 text-body text-ink-muted hover:bg-surface-sunken hover:text-ink"
              >
                Favoritter{count > 0 ? ` (${count})` : ""}
              </Link>
            </li>
            <li>
              <Link
                href="/log-ind"
                className="flex min-h-12 items-center rounded-md px-3 text-body text-ink-muted hover:bg-surface-sunken hover:text-ink"
              >
                Log ind
              </Link>
            </li>
          </ul>
        </nav>

        <div className="mt-6 space-y-2">
          <ButtonLink href="/saelg" fullWidth>
            Sæt cykel til salg
          </ButtonLink>
          <Button
            variant="secondary"
            fullWidth
            onClick={() => {
              setMenuOpen(false);
              setSearchOpen(true);
            }}
          >
            Søg efter cykler
          </Button>
        </div>
      </Sheet>
    </>
  );
}
