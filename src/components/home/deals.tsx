import { BicycleCard } from "@/components/bike/bicycle-card";
import { ArrowLink } from "@/components/ui/button";
import { Container, Section, SectionHeader } from "@/components/ui/section";
import { categoryBySlug } from "@/lib/data/categories";
import { conditionLabel, formatPrice } from "@/lib/format";
import type { ValueSignal } from "@/lib/repository";
import type { Bicycle } from "@/lib/types";

/**
 * Explains *why* something is a good find, in the listing's own terms.
 * Anything we cannot measure from the data is not claimed — there is no
 * "under markedspris" here, because we have no market price to compare with.
 */
function signalText(bike: Bicycle, signal: ValueSignal): string {
  if (signal.kind === "reduced") {
    return `Prisen er sat ned fra ${formatPrice(signal.from)} — ${signal.percent} % lavere.`;
  }
  const category = categoryBySlug.get(bike.category)?.name.toLowerCase() ?? "cykler";
  return `${signal.percent} % under medianprisen for ${category} i stand «${conditionLabel(
    bike.condition,
  ).toLowerCase()}» på Cykelbørsen.`;
}

export function Deals({ deals }: { deals: { bike: Bicycle; signal: ValueSignal }[] }) {
  if (deals.length === 0) return null;

  return (
    <Section tone="canvas" labelledBy="gode-fund">
      <Container>
        <SectionHeader
          id="gode-fund"
          eyebrow="Værdi"
          title="Gode fund lige nu"
          description="Annoncer hvor sælgeren har sat prisen ned, eller hvor prisen ligger tydeligt under medianen for tilsvarende cykler her på siden."
          action={<ArrowLink href="/cykler?sortering=pris-lav">Se billigste cykler</ArrowLink>}
        />

        <ul className="edge-scroller" aria-label="Gode fund">
          {deals.map(({ bike, signal }) => (
            <li key={bike.id} className="flex w-[17rem] flex-col sm:w-[19rem]">
              <BicycleCard bike={bike} />
              <p className="mt-2.5 px-1 text-small text-ink-muted">{signalText(bike, signal)}</p>
            </li>
          ))}
        </ul>
      </Container>
    </Section>
  );
}
