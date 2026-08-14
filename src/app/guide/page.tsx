import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Container } from "@/components/ui/section";
import { ClockIcon } from "@/components/ui/icons";
import { guides } from "@/lib/data/guides";

export const metadata: Metadata = {
  title: "Købsguider til cykler",
  description:
    "Korte, konkrete guider om cykeltyper, stelstørrelse, brugtkøb, elcykelmotorer og forskellen på gravel og racer.",
  alternates: { canonical: "/guide" },
};

export default function GuideIndexPage() {
  return (
    <div className="bg-canvas pb-20">
      <Container className="pt-6">
        <Breadcrumbs
          items={[
            { name: "Forside", href: "/" },
            { name: "Guide", href: "/guide" },
          ]}
        />

        <div className="max-w-2xl">
          <h1 className="text-h1">Bliv klogere før du vælger</h1>
          <p className="mt-3 text-body-lg text-ink-muted">
            Ingen lange artikler for artiklernes skyld. Kun de spørgsmål der typisk står i
            vejen for et køb.
          </p>
        </div>

        <ul className="mt-10 grid gap-4 md:grid-cols-2 lg:gap-6">
          {guides.map((guide) => (
            <li key={guide.slug}>
              <article className="group relative flex h-full flex-col rounded-xl border border-line bg-surface p-6 transition-[border-color,box-shadow] duration-200 hover:border-line-strong hover:shadow-card">
                <p className="text-label uppercase text-ink-subtle">{guide.topic}</p>
                <h2 className="mt-2.5 text-h3">
                  <Link
                    href={`/guide/${guide.slug}`}
                    className="rounded-xs after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-2"
                  >
                    {guide.title}
                  </Link>
                </h2>
                <p className="mt-3 text-body text-ink-muted">{guide.excerpt}</p>
                <p className="mt-auto inline-flex items-center gap-1.5 pt-6 text-small text-ink-subtle">
                  <ClockIcon size={15} />
                  {guide.minutes} min. læsning
                </p>
              </article>
            </li>
          ))}
        </ul>
      </Container>
    </div>
  );
}
