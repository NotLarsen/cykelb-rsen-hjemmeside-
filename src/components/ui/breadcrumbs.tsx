import Link from "next/link";
import { JsonLd, breadcrumbJsonLd } from "@/lib/seo";

export interface Crumb {
  name: string;
  href: string;
}

/**
 * Breadcrumbs double as structured data. The last crumb is the current page
 * and is not a link, which is what screen readers and Google both expect.
 */
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  return (
    <>
      <JsonLd data={breadcrumbJsonLd(items)} />
      <nav aria-label="Brødkrumme" className="mb-5">
        <ol className="flex flex-wrap items-center gap-x-2 gap-y-1 text-small text-ink-muted">
          {items.map((item, index) => {
            const last = index === items.length - 1;
            return (
              <li key={item.href} className="flex items-center gap-2">
                {last ? (
                  <span aria-current="page" className="text-ink">
                    {item.name}
                  </span>
                ) : (
                  <Link href={item.href} className="rounded-xs hover:text-ink hover:underline">
                    {item.name}
                  </Link>
                )}
                {!last && (
                  <span aria-hidden className="text-ink-subtle">
                    /
                  </span>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}
