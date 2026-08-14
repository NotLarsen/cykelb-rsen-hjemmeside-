import { categoryLabel } from "@/lib/data/categories";
import { conditionLabel, formatKm } from "@/lib/format";
import type { Bicycle } from "@/lib/types";

interface Row {
  label: string;
  value: string;
}

/**
 * Specifications, grouped and ordered so the fields that decide a purchase sit
 * first. Rows with no value are dropped rather than shown as "—", which is how
 * classified listings end up looking half-filled.
 */
export function buildSpecRows(bike: Bicycle): { group: string; rows: Row[] }[] {
  const s = bike.specs;

  const groups: { group: string; rows: (Row | false | "" | undefined)[] }[] = [
    {
      group: "Cyklen",
      rows: [
        { label: "Type", value: categoryLabel(bike.category) },
        { label: "Mærke", value: bike.brand },
        { label: "Model", value: bike.model },
        { label: "Årgang", value: String(bike.year) },
        { label: "Stand", value: conditionLabel(bike.condition) },
        bike.kmRidden !== undefined && {
          label: "Kørt",
          value: `Ca. ${formatKm(bike.kmRidden)}`,
        },
      ],
    },
    {
      group: "Stel og hjul",
      rows: [
        { label: "Stelstørrelse", value: bike.frameSize.label },
        s.frameMaterial && { label: "Stelmateriale", value: s.frameMaterial },
        s.wheelSize && { label: "Hjulstørrelse", value: s.wheelSize },
        s.tyreWidth !== undefined && { label: "Dækbredde", value: `${s.tyreWidth} mm` },
        s.suspension && { label: "Affjedring", value: s.suspension },
        s.weightKg !== undefined && { label: "Vægt", value: `${s.weightKg} kg` },
      ],
    },
    {
      group: "Gear og bremser",
      rows: [
        s.groupset && { label: "Gruppesæt", value: s.groupset },
        s.gearSystem && { label: "Gearsystem", value: s.gearSystem },
        s.gears !== undefined && { label: "Antal gear", value: String(s.gears) },
        s.brakes && { label: "Bremser", value: s.brakes },
      ],
    },
    {
      group: "Motor og batteri",
      rows: [
        s.motorBrand && { label: "Motor", value: s.motorBrand },
        s.motorPosition && { label: "Placering", value: s.motorPosition },
        s.batteryWh !== undefined && { label: "Batteri", value: `${s.batteryWh} Wh` },
        s.rangeKm !== undefined && {
          label: "Rækkevidde (oplyst)",
          value: `Op til ${s.rangeKm} km`,
        },
      ],
    },
    {
      group: "Lad og udstyr",
      rows: [
        s.wheelCount !== undefined && {
          label: "Antal hjul",
          value: s.wheelCount === 3 ? "Tre" : "To",
        },
        s.childSeats !== undefined && {
          label: "Plads til",
          value: `Op til ${s.childSeats} børn`,
        },
        s.accessories?.length ? { label: "Udstyr", value: s.accessories.join(", ") } : undefined,
      ],
    },
  ];

  return groups
    .map((group) => ({
      group: group.group,
      rows: group.rows.filter((row): row is Row => Boolean(row)),
    }))
    .filter((group) => group.rows.length > 0);
}

export function SpecGrid({ bike }: { bike: Bicycle }) {
  const groups = buildSpecRows(bike);

  return (
    <div className="space-y-8">
      {groups.map((group) => (
        <div key={group.group}>
          <h3 className="mb-3 text-label uppercase text-ink-subtle">{group.group}</h3>
          <dl className="grid gap-x-8 sm:grid-cols-2">
            {group.rows.map((row) => (
              <div
                key={row.label}
                className="flex items-baseline justify-between gap-4 border-b border-line py-2.5"
              >
                <dt className="text-body text-ink-muted">{row.label}</dt>
                <dd data-numeric className="text-right text-body font-medium text-ink">
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ))}
    </div>
  );
}

/** Four-fact summary shown directly under the price. */
export function KeyFacts({ bike }: { bike: Bicycle }) {
  const facts: Row[] = [
    { label: "Stelstørrelse", value: bike.frameSize.label },
    { label: "Stand", value: conditionLabel(bike.condition) },
    { label: "Årgang", value: String(bike.year) },
    { label: "Sted", value: bike.place.city },
  ];

  return (
    <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-lg border border-line bg-line">
      {facts.map((fact) => (
        <div key={fact.label} className="bg-surface px-4 py-3">
          <dt className="text-label uppercase text-ink-subtle">{fact.label}</dt>
          <dd data-numeric className="mt-1 text-body font-medium text-ink">
            {fact.value}
          </dd>
        </div>
      ))}
    </dl>
  );
}
