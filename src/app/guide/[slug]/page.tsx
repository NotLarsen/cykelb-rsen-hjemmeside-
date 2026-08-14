import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { BicycleRow } from "@/components/bike/bicycle-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ArrowLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { ClockIcon } from "@/components/ui/icons";
import { categoryBySlug } from "@/lib/data/categories";
import { guideBySlug, guides } from "@/lib/data/guides";
import { getByCategory } from "@/lib/repository";
import { JsonLd, articleJsonLd } from "@/lib/seo";

export function generateStaticParams() {
  return guides.map((guide) => ({ slug: guide.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const guide = guideBySlug.get(slug);
  if (!guide) return {};

  return {
    title: guide.title,
    description: guide.excerpt,
    alternates: { canonical: `/guide/${guide.slug}` },
    openGraph: { title: guide.title, description: guide.excerpt, type: "article" },
  };
}

export default async function GuidePage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const guide = guideBySlug.get(slug);
  if (!guide) notFound();

  const related = guides.filter((entry) => entry.slug !== guide.slug).slice(0, 3);
  const relatedCategory = guide.related?.[0];
  const relatedBikes = relatedCategory ? getByCategory(relatedCategory, 8) : [];

  return (
    <div className="bg-canvas pb-20">
      <JsonLd data={articleJsonLd(guide)} />

      <Container className="pt-6">
        <Breadcrumbs
          items={[
            { name: "Forside", href: "/" },
            { name: "Guide", href: "/guide" },
            { name: guide.title, href: `/guide/${guide.slug}` },
          ]}
        />

        <article className="mx-auto max-w-2xl">
          <p className="text-label uppercase text-ink-subtle">{guide.topic}</p>
          <h1 className="mt-3 text-h1">{guide.title}</h1>
          <p className="mt-4 text-body-lg text-ink-muted">{guide.excerpt}</p>
          <p className="mt-5 inline-flex items-center gap-1.5 text-small text-ink-subtle">
            <ClockIcon size={15} />
            {guide.minutes} min. læsning
          </p>

          <div className="mt-10 space-y-10">
            {guide.body.map((section) => (
              <section key={section.heading}>
                <h2 className="text-h2">{section.heading}</h2>
                {section.paragraphs.map((paragraph) => (
                  <p key={paragraph} className="mt-4 text-body-lg text-ink-muted">
                    {paragraph}
                  </p>
                ))}
                {section.list && (
                  <ul className="mt-4 space-y-2.5">
                    {section.list.map((item) => (
                      <li
                        key={item}
                        className="flex gap-3 text-body-lg text-ink-muted before:mt-3 before:size-1.5 before:shrink-0 before:rounded-full before:bg-brand"
                      >
                        {item}
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </article>
      </Container>

      {relatedBikes.length > 0 && relatedCategory && (
        <div className="mt-16 border-y border-line bg-surface py-14">
          <Container>
            <div className="mb-6 flex items-end justify-between gap-4">
              <h2 className="text-h2">
                {categoryBySlug.get(relatedCategory)?.name} til salg lige nu
              </h2>
              <ArrowLink href={`/cykler/${relatedCategory}`}>Se alle</ArrowLink>
            </div>
            <BicycleRow bikes={relatedBikes} ariaLabel="Relaterede cykler" />
          </Container>
        </div>
      )}

      <Container className="mt-14">
        <h2 className="text-h3">Læs også</h2>
        <ul className="mt-4 grid gap-4 md:grid-cols-3">
          {related.map((entry) => (
            <li key={entry.slug}>
              <Link
                href={`/guide/${entry.slug}`}
                className="group block h-full rounded-xl border border-line bg-surface p-5 transition-colors hover:border-line-strong"
              >
                <p className="text-label uppercase text-ink-subtle">{entry.topic}</p>
                <p className="mt-2 text-h4 group-hover:underline decoration-1 underline-offset-2">
                  {entry.title}
                </p>
              </Link>
            </li>
          ))}
        </ul>
      </Container>
    </div>
  );
}
