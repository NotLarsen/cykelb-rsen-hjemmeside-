import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MarketplaceView } from "@/components/marketplace/marketplace-view";
import { categories, categoryBySlug } from "@/lib/data/categories";
import { guides } from "@/lib/data/guides";
import { countByCategory } from "@/lib/repository";
import { parseQuery, type RawParams } from "@/lib/url-query";
import type { CategorySlug } from "@/lib/types";

/**
 * The seven indexable category landing pages.
 *
 * These are the *only* facet URLs we let search engines treat as pages. Every
 * other combination lives behind a query string on `/cykler`, which keeps us
 * from generating thousands of thin, near-duplicate pages.
 */
export function generateStaticParams() {
  return categories.map((category) => ({ kategori: category.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ kategori: string }>;
}): Promise<Metadata> {
  const { kategori } = await params;
  const category = categoryBySlug.get(kategori as CategorySlug);
  if (!category) return {};

  const count = countByCategory()[category.slug];

  return {
    title: `${category.name} til salg — ${count} annoncer`,
    description: `${category.description} Find brugte og nye ${category.name.toLowerCase()} fra forhandlere og private i hele Danmark.`,
    alternates: { canonical: `/cykler/${category.slug}` },
  };
}

export default async function CategoryPage({
  params,
  searchParams,
}: {
  params: Promise<{ kategori: string }>;
  searchParams: Promise<RawParams>;
}) {
  const { kategori } = await params;
  const category = categoryBySlug.get(kategori as CategorySlug);
  if (!category) notFound();

  const query = parseQuery(await searchParams);
  const basePath = `/cykler/${category.slug}`;

  // The category comes from the path, so it is forced rather than filterable.
  const scopedQuery = { ...query, category: [category.slug] };

  const relatedGuides = guides.filter((guide) => guide.related?.includes(category.slug));

  return (
    <MarketplaceView
      title={`${category.name} til salg`}
      intro={category.description}
      query={scopedQuery}
      basePath={basePath}
      lockedCategory={category.slug}
      crumbs={[
        { name: "Forside", href: "/" },
        { name: "Alle cykler", href: "/cykler" },
        { name: category.name, href: basePath },
      ]}
      footer={
        <section className="mt-14 border-t border-line pt-10">
          <h2 className="text-h2">Om {category.name.toLowerCase()}</h2>
          <p className="mt-4 max-w-2xl text-body-lg text-ink-muted">{category.intro}</p>

          {relatedGuides.length > 0 && (
            <>
              <h3 className="mt-8 text-h4">Læs også</h3>
              <ul className="mt-3 space-y-2">
                {relatedGuides.map((guide) => (
                  <li key={guide.slug}>
                    <Link
                      href={`/guide/${guide.slug}`}
                      className="text-body text-brand underline underline-offset-2 hover:text-brand-hover"
                    >
                      {guide.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          )}

          <h3 className="mt-8 text-h4">Andre cykeltyper</h3>
          <ul className="mt-3 flex flex-wrap gap-2">
            {categories
              .filter((entry) => entry.slug !== category.slug)
              .map((entry) => (
                <li key={entry.slug}>
                  <Link
                    href={`/cykler/${entry.slug}`}
                    className="inline-flex h-9 items-center rounded-sm border border-line bg-surface px-3.5 text-small text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
                  >
                    {entry.name}
                  </Link>
                </li>
              ))}
          </ul>
        </section>
      }
    />
  );
}
