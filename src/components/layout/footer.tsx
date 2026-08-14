import Link from "next/link";
import { Logo } from "@/components/layout/logo";
import { Container } from "@/components/ui/section";

const groups = [
  {
    title: "Køb",
    links: [
      { label: "Alle cykler", href: "/cykler" },
      { label: "Elcykler", href: "/cykler/elcykler" },
      { label: "Gravelcykler", href: "/cykler/gravelcykler" },
      { label: "Racercykler", href: "/cykler/racercykler" },
      { label: "Mountainbikes", href: "/cykler/mountainbikes" },
      { label: "Citybikes", href: "/cykler/citybikes" },
      { label: "Ladcykler", href: "/cykler/ladcykler" },
      { label: "Børnecykler", href: "/cykler/bornecykler" },
    ],
  },
  {
    title: "Sælg",
    links: [
      { label: "Sæt cykel til salg", href: "/saelg" },
      { label: "Sådan fungerer det", href: "/saelg#saadan" },
      { label: "Få hjælp til prisen", href: "/saelg#pris" },
      { label: "Sælg som forhandler", href: "/forhandlere#bliv-forhandler" },
    ],
  },
  {
    title: "Cykelbørsen",
    links: [
      { label: "Om os", href: "/om" },
      { label: "Forhandlere", href: "/forhandlere" },
      { label: "Kontakt", href: "/kontakt" },
      { label: "Find den rigtige cykel", href: "/find-cykel" },
    ],
  },
  {
    title: "Hjælp",
    links: [
      { label: "Købsguide", href: "/guide/tjekliste-koeb-af-brugt-cykel" },
      { label: "Stelstørrelse", href: "/guide/saadan-finder-du-den-rigtige-stelstoerrelse" },
      { label: "Alle guider", href: "/guide" },
      { label: "Ofte stillede spørgsmål", href: "/faq" },
    ],
  },
];

const legal = [
  { label: "Handelsbetingelser", href: "/handelsbetingelser" },
  { label: "Privatliv", href: "/privatliv" },
  { label: "Cookies", href: "/cookies" },
];

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface">
      <Container className="py-14 lg:py-18">
        <div className="grid gap-10 lg:grid-cols-[1.2fr_3fr] lg:gap-16">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-body text-ink-muted">
              Nye og brugte cykler fra forhandlere og private — samlet ét sted.
            </p>
          </div>

          <nav aria-label="Footer" className="grid grid-cols-2 gap-8 sm:grid-cols-4">
            {groups.map((group) => (
              <div key={group.title}>
                <h2 className="mb-3 text-label uppercase text-ink-subtle">{group.title}</h2>
                <ul className="space-y-2">
                  {group.links.map((link) => (
                    <li key={link.href + link.label}>
                      <Link
                        href={link.href}
                        className="text-small text-ink-muted transition-colors hover:text-ink"
                      >
                        {link.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </nav>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-line pt-6 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-small text-ink-subtle">
            © {new Date().getFullYear()} Cykelbørsen
          </p>
          <ul className="flex flex-wrap gap-x-5 gap-y-2">
            {legal.map((link) => (
              <li key={link.href}>
                <Link
                  href={link.href}
                  className="text-small text-ink-subtle transition-colors hover:text-ink"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </footer>
  );
}
