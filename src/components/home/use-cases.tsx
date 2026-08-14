import Link from "next/link";
import { BikeImage } from "@/components/bike/bike-image";
import { Container, Section, SectionHeader } from "@/components/ui/section";
import { useCases } from "@/lib/data/categories";
import type { Bicycle } from "@/lib/types";

/**
 * Browse by what you'll do with it, not by what the industry calls it. This is
 * the entry point for people who know the job but not the category name.
 */
export function UseCases({ representatives }: { representatives: Record<string, Bicycle> }) {
  return (
    <Section tone="canvas" labelledBy="use-cases">
      <Container>
        <SectionHeader
          id="use-cases"
          eyebrow="Kom godt i gang"
          title="Hvad skal cyklen bruges til?"
          description="Vælg opgaven — så oversætter vi den til de rigtige cykeltyper."
        />

        <ul className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {useCases.map((useCase) => {
            const bike = representatives[useCase.slug];
            return (
              <li key={useCase.slug}>
                <article className="group relative h-full overflow-hidden rounded-xl border border-line bg-surface transition-[border-color,box-shadow] duration-200 hover:border-line-strong hover:shadow-card">
                  <div className="relative aspect-16/10 overflow-hidden bg-surface-sunken">
                    {bike && (
                      <BikeImage
                        bike={bike}
                        alt=""
                        className="size-full object-cover transition-transform duration-500 ease-(--ease-out-soft) group-hover:scale-[1.04]"
                      />
                    )}
                    <span
                      aria-hidden
                      className="absolute inset-x-0 bottom-0 h-px"
                      style={{ background: useCase.accent }}
                    />
                  </div>
                  <div className="p-5">
                    <h3 className="text-h3">
                      <Link
                        href={useCase.href}
                        className="rounded-xs after:absolute after:inset-0 group-hover:underline decoration-1 underline-offset-2"
                      >
                        {useCase.title}
                      </Link>
                    </h3>
                    <p className="mt-1.5 text-body text-ink-muted">{useCase.description}</p>
                  </div>
                </article>
              </li>
            );
          })}
        </ul>
      </Container>
    </Section>
  );
}
