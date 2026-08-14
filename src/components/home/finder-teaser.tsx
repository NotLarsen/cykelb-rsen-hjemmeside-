import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";

const steps = [
  { step: "1", label: "Hvad skal cyklen bruges til?" },
  { step: "2", label: "Hvad betyder mest for dig?" },
  { step: "3", label: "Hvad er dit budget?" },
  { step: "4", label: "Hvor høj er du?" },
];

/**
 * The site's main differentiator, placed directly under the hero because
 * "I don't know what I need" is the largest single group of visitors.
 */
export function FinderTeaser() {
  return (
    <section aria-labelledby="finder-teaser" className="bg-brand text-ink-inverse">
      <Container className="grid gap-10 py-14 lg:grid-cols-[1fr_1fr] lg:items-center lg:gap-16 lg:py-18">
        <div>
          <p className="text-label uppercase text-ink-inverse/85">Cykelguide</p>
          <h2 id="finder-teaser" className="mt-3 text-h1 text-ink-inverse">
            Ikke sikker på hvilken cykel du skal vælge?
          </h2>
          <p className="mt-4 max-w-md text-body-lg text-ink-inverse/85">
            Svar på fire spørgsmål, så finder vi de cykler der rent faktisk passer til
            dig — og forklarer hvorfor.
          </p>
          <ButtonLink href="/find-cykel" variant="inverse" size="lg" className="mt-8">
            Hjælp mig med at vælge
          </ButtonLink>
        </div>

        <ol className="grid gap-3 sm:grid-cols-2">
          {steps.map((item) => (
            <li
              key={item.step}
              className="flex items-center gap-3 rounded-lg border border-ink-inverse/15 bg-ink-inverse/[0.06] p-4"
            >
              <span
                data-numeric
                aria-hidden
                className="flex size-8 shrink-0 items-center justify-center rounded-sm bg-ink-inverse/12 text-small font-semibold text-ink-inverse"
              >
                {item.step}
              </span>
              <span className="text-body text-ink-inverse/90">{item.label}</span>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
