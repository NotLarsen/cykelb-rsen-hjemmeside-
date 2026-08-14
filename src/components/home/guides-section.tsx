import Link from "next/link";
import { ArrowLink } from "@/components/ui/button";
import { Container, Section, SectionHeader } from "@/components/ui/section";
import { ClockIcon } from "@/components/ui/icons";
import type { Guide } from "@/lib/types";

export function GuidesSection({ guides }: { guides: Guide[] }) {
  return (
    <Section tone="canvas" labelledBy="guider">
      <Container>
        <SectionHeader
          id="guider"
          eyebrow="Guider"
          title="Bliv klogere før du vælger"
          description="Korte, konkrete svar på de spørgsmål der typisk står i vejen for et køb."
          action={<ArrowLink href="/guide">Se alle guider</ArrowLink>}
        />

        <ul className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {guides.map((guide) => (
            <li key={guide.slug}>
              <article className="group relative flex h-full flex-col rounded-xl border border-line bg-surface p-5 transition-[border-color,box-shadow] duration-200 hover:border-line-strong hover:shadow-card">
                <p className="text-label uppercase text-ink-subtle">{guide.topic}</p>
                <h3 className="mt-2.5 text-h3">
                  <Link
                    href={`/guide/${guide.slug}`}
                    className="rounded-xs after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-2"
                  >
                    {guide.title}
                  </Link>
                </h3>
                <p className="mt-2.5 text-body text-ink-muted">{guide.excerpt}</p>
                <p className="mt-auto inline-flex items-center gap-1.5 pt-5 text-small text-ink-subtle">
                  <ClockIcon size={15} />
                  {guide.minutes} min. læsning
                </p>
              </article>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
