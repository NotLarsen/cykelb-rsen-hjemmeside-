import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Link from "next/link";
import { BicycleGrid } from "@/components/bike/bicycle-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { PinIcon, ShieldIcon, StoreIcon } from "@/components/ui/icons";
import { categoryName } from "@/lib/data/categories";
import { dealerBySlug, dealers } from "@/lib/data/dealers";
import { formatPrice } from "@/lib/format";
import { dealerStats, getDealerBikes } from "@/lib/repository";
import { JsonLd, dealerJsonLd } from "@/lib/seo";

export function generateStaticParams() {
  return dealers.map((dealer) => ({ slug: dealer.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const dealer = dealerBySlug.get(slug);
  if (!dealer) return {};

  const { count } = dealerStats(slug);
  return {
    title: `${dealer.name}, ${dealer.city} — ${count} cykler til salg`,
    description: `${dealer.specialty}. Se ${count} cykler til salg fra ${dealer.name} i ${dealer.city}.`,
    alternates: { canonical: `/forhandlere/${dealer.slug}` },
  };
}

export default async function DealerPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const dealer = dealerBySlug.get(slug);
  if (!dealer) notFound();

  const bikes = getDealerBikes(slug);
  const stats = dealerStats(slug);

  return (
    <div className="bg-canvas pb-20">
      <JsonLd data={dealerJsonLd(dealer, bikes.length)} />

      <Container className="pt-6">
        <Breadcrumbs
          items={[
            { name: "Forside", href: "/" },
            { name: "Forhandlere", href: "/forhandlere" },
            { name: dealer.name, href: `/forhandlere/${dealer.slug}` },
          ]}
        />

        <header className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
          <div className="flex flex-col gap-6 sm:flex-row sm:items-start sm:justify-between">
            <div className="flex items-start gap-4">
              <span
                aria-hidden
                className="flex size-16 shrink-0 items-center justify-center rounded-lg text-h2 font-semibold text-white"
                style={{ backgroundColor: dealer.brandColor }}
              >
                {dealer.monogram}
              </span>
              <div>
                <p className="inline-flex items-center gap-1.5 text-label uppercase text-ink-subtle">
                  <StoreIcon size={14} />
                  Forhandler siden {dealer.since}
                </p>
                <h1 className="mt-2 text-h1">{dealer.name}</h1>
                <p className="mt-1.5 inline-flex items-center gap-1.5 text-body text-ink-muted">
                  <PinIcon size={16} className="text-ink-subtle" />
                  {dealer.city} · {dealer.postalCode}
                </p>
              </div>
            </div>

            <div className="shrink-0">
              <ButtonLink href="/kontakt">Kontakt forhandler</ButtonLink>
            </div>
          </div>

          <p className="mt-6 max-w-2xl text-body-lg text-ink-muted">{dealer.specialty}</p>

          <dl className="mt-6 grid gap-px overflow-hidden rounded-lg border border-line bg-line sm:grid-cols-3">
            <div className="bg-canvas px-4 py-3">
              <dt className="text-label uppercase text-ink-subtle">Cykler til salg</dt>
              <dd data-numeric className="mt-1 text-h4">
                {stats.count}
              </dd>
            </div>
            <div className="bg-canvas px-4 py-3">
              <dt className="text-label uppercase text-ink-subtle">Priser fra</dt>
              <dd data-numeric className="mt-1 text-h4">
                {stats.from !== undefined ? formatPrice(stats.from) : "—"}
              </dd>
            </div>
            <div className="bg-canvas px-4 py-3">
              <dt className="text-label uppercase text-ink-subtle">Garanti på brugte</dt>
              <dd className="mt-1 inline-flex items-center gap-1.5 text-h4">
                {dealer.warrantyMonths ? (
                  <>
                    <ShieldIcon size={17} className="text-positive" />
                    {dealer.warrantyMonths} mdr.
                  </>
                ) : (
                  "Ikke oplyst"
                )}
              </dd>
            </div>
          </dl>

          <ul className="mt-5 flex flex-wrap gap-2">
            {dealer.focus.map((slugEntry) => (
              <li key={slugEntry}>
                <Link
                  href={`/cykler/${slugEntry}`}
                  className="inline-flex h-9 items-center rounded-sm border border-line bg-canvas px-3.5 text-small text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
                >
                  {categoryName(slugEntry)}
                </Link>
              </li>
            ))}
          </ul>
        </header>

        <section className="mt-12" aria-labelledby="lager">
          <h2 id="lager" className="mb-6 text-h2">
            Cykler fra {dealer.name}
          </h2>
          {bikes.length > 0 ? (
            <BicycleGrid bikes={bikes} ariaLabel={`Cykler fra ${dealer.name}`} />
          ) : (
            <p className="text-body text-ink-muted">
              Der er ingen aktive annoncer fra denne forhandler lige nu.
            </p>
          )}
        </section>
      </Container>
    </div>
  );
}
