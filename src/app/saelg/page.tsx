import type { Metadata } from "next";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { Container, Section, SectionHeader } from "@/components/ui/section";
import { CameraIcon, CheckIcon, TagIcon } from "@/components/ui/icons";
import { totalListings } from "@/lib/repository";

export const metadata: Metadata = {
  title: "Sælg din cykel",
  description:
    "Sæt din cykel til salg på få minutter. Gratis annonce, og køberne skriver direkte til dig.",
  alternates: { canonical: "/saelg" },
};

const steps = [
  {
    icon: CameraIcon,
    title: "Tag billeder",
    body: "Tre billeder er nok: hele cyklen fra siden, gearet og eventuelle skrammer. Dagslys og en neutral baggrund gør mere for annoncen end noget andet.",
  },
  {
    icon: TagIcon,
    title: "Tilføj oplysninger",
    body: "Mærke, model, stelstørrelse og stand. Kender vi modellen, udfylder vi selv gruppesæt, hjulstørrelse og vægt — du retter bare til.",
  },
  {
    icon: CheckIcon,
    title: "Publicér annoncen",
    body: "Annoncen går live med det samme og er gratis. Interesserede købere skriver direkte til dig.",
  },
];

const priceTips = [
  "Se hvad tilsvarende cykler i samme stand koster her på siden — det er det bedste udgangspunkt.",
  "Regn med at en velholdt cykel typisk ligger på 50–65 % af nyprisen efter to-tre år.",
  "Har du kvitteringer, servicehistorik eller originalemballage, så nævn det. Det flytter prisen.",
  "Sæt prisen lidt over din smertegrænse — men ikke urealistisk højt. Annoncer der ligger for højt, dør stille.",
];

export default function SellPage() {
  return (
    <div className="bg-canvas">
      <Container className="pt-6">
        <Breadcrumbs
          items={[
            { name: "Forside", href: "/" },
            { name: "Sælg cykel", href: "/saelg" },
          ]}
        />
      </Container>

      <Container className="pb-4">
        <div className="max-w-2xl">
          <p className="text-label uppercase text-ink-subtle">Sælg</p>
          <h1 className="mt-3 text-display">Har du en cykel stående?</h1>
          <p className="mt-5 text-body-lg text-ink-muted">
            Sæt den til salg på få minutter. Det er gratis at oprette en annonce, og du
            handler direkte med køberen.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/saelg/opret" size="lg">
              Sæt cykel til salg
            </ButtonLink>
            <ButtonLink href="#pris" variant="secondary" size="lg">
              Få hjælp til prisen
            </ButtonLink>
          </div>
          <p data-numeric className="mt-5 text-small text-ink-muted">
            Der er {totalListings()} aktive annoncer på Cykelbørsen lige nu.
          </p>
        </div>
      </Container>

      <Section tone="surface" id="saadan" labelledBy="saadan-titel" className="scroll-mt-24">
        <Container>
          <SectionHeader
            id="saadan-titel"
            eyebrow="Sådan fungerer det"
            title="Tre trin, cirka ti minutter"
          />
          <ol className="grid gap-4 md:grid-cols-3 lg:gap-6">
            {steps.map((step, index) => (
              <li key={step.title} className="rounded-xl border border-line bg-canvas p-6">
                <div className="flex items-center gap-3">
                  <span className="flex size-10 items-center justify-center rounded-md bg-brand-tint text-brand">
                    <step.icon size={20} />
                  </span>
                  <span
                    data-numeric
                    aria-hidden
                    className="text-h3 text-ink-subtle"
                  >
                    0{index + 1}
                  </span>
                </div>
                <h3 className="mt-4 text-h3">{step.title}</h3>
                <p className="mt-2.5 text-body text-ink-muted">{step.body}</p>
              </li>
            ))}
          </ol>
        </Container>
      </Section>

      <Section tone="canvas" id="pris" labelledBy="pris-titel" className="scroll-mt-24">
        <Container>
          <div className="grid gap-10 lg:grid-cols-[1fr_1fr] lg:gap-16">
            <div>
              <p className="text-label uppercase text-ink-subtle">Prissætning</p>
              <h2 id="pris-titel" className="mt-3 text-h2">
                Hvad skal du have for den?
              </h2>
              <p className="mt-4 text-body-lg text-ink-muted">
                Det spørgsmål stopper de fleste sælgere. Her er den korte version — og du
                kan altid bruge markedspladsen som facit.
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <ButtonLink href="/cykler?sortering=nyeste" variant="secondary">
                  Se hvad andre tager
                </ButtonLink>
              </div>
            </div>

            <ul className="space-y-4">
              {priceTips.map((tip) => (
                <li
                  key={tip}
                  className="flex gap-3 rounded-lg border border-line bg-surface p-4"
                >
                  <CheckIcon size={18} className="mt-0.5 shrink-0 text-brand" />
                  <span className="text-body text-ink-muted">{tip}</span>
                </li>
              ))}
            </ul>
          </div>
        </Container>
      </Section>

      <Section tone="surface" labelledBy="tryghed-salg">
        <Container>
          <div className="max-w-2xl">
            <h2 id="tryghed-salg" className="text-h2">
              Sikker handel som sælger
            </h2>
            <ul className="mt-6 space-y-3 text-body-lg text-ink-muted">
              <li>Mød køberen et offentligt sted, og lad dem prøve cyklen mens du holder taskerne.</li>
              <li>Tag imod betaling via MobilePay eller bankoverførsel, og se pengene på kontoen inden cyklen skifter hænder.</li>
              <li>Lav en kvittering med begge navne, dato, stelnummer og pris. Gem en kopi.</li>
              <li>Slet ikke annoncen før handlen er gennemført — marker den som solgt i stedet.</li>
            </ul>
            <p className="mt-6 text-small text-ink-subtle">
              Cykelbørsen er en markedsplads og håndterer ikke betaling mellem køber og
              sælger.
            </p>
          </div>
        </Container>
      </Section>
    </div>
  );
}
