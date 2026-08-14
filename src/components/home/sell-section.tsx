import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";

const steps = [
  {
    step: "1",
    title: "Tag billeder",
    body: "Tre gode billeder er nok: hele cyklen fra siden, gearet og eventuelle skrammer.",
  },
  {
    step: "2",
    title: "Tilføj oplysninger",
    body: "Mærke, model, størrelse og stand. Vi udfylder specifikationerne for kendte modeller.",
  },
  {
    step: "3",
    title: "Publicér annoncen",
    body: "Annoncen er gratis og går live med det samme. Køberne skriver direkte til dig.",
  },
];

export function SellSection() {
  return (
    <section aria-labelledby="saelg" className="bg-surface-inverse text-ink-inverse">
      <Container className="py-(--spacing-section)">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:gap-16">
          <div>
            <p className="text-label uppercase text-ink-inverse/85">Sælg</p>
            <h2 id="saelg" className="mt-3 text-h1 text-ink-inverse">
              Har du en cykel stående?
            </h2>
            <p className="mt-4 max-w-md text-body-lg text-ink-inverse/85">
              Sæt den til salg på få minutter. Det er gratis at oprette en annonce.
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <ButtonLink href="/saelg" variant="inverse" size="lg">
                Sæt cykel til salg
              </ButtonLink>
              <ButtonLink
                href="/saelg#pris"
                size="lg"
                className="border border-ink-inverse/25 bg-transparent text-ink-inverse hover:bg-ink-inverse/10"
              >
                Få hjælp til prisen
              </ButtonLink>
            </div>
          </div>

          <ol className="grid gap-4 sm:grid-cols-3">
            {steps.map((item) => (
              <li
                key={item.step}
                className="rounded-xl border border-ink-inverse/15 bg-ink-inverse/[0.05] p-5"
              >
                <span
                  data-numeric
                  aria-hidden
                  className="flex size-9 items-center justify-center rounded-md bg-ink-inverse/12 text-body font-semibold text-ink-inverse"
                >
                  {item.step}
                </span>
                <h3 className="mt-4 text-h4 text-ink-inverse">{item.title}</h3>
                <p className="mt-2 text-small text-ink-inverse/85">{item.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </Container>
    </section>
  );
}
