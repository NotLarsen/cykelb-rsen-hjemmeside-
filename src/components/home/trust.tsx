import Link from "next/link";
import { Container, Section, SectionHeader } from "@/components/ui/section";
import { ArrowLink } from "@/components/ui/button";
import {
  CameraIcon,
  ShieldIcon,
  StoreIcon,
  TagIcon,
} from "@/components/ui/icons";

/**
 * Trust section.
 *
 * Every claim here describes something the marketplace structurally does —
 * required fields, visible seller identity, dealer warranty where the dealer
 * has stated one. No buyer protection or payment guarantee is claimed, because
 * none is verified to exist.
 */
const items = [
  {
    icon: TagIcon,
    title: "Stand og specifikationer er obligatoriske",
    body: "Alle annoncer skal angive stand, stelstørrelse og årgang. Du ved hvad du kigger på, før du skriver.",
  },
  {
    icon: StoreIcon,
    title: "Du kan se hvem du handler med",
    body: "Det fremgår tydeligt om sælgeren er privat eller forhandler — også i søgeresultatet, så du kan filtrere fra starten.",
  },
  {
    icon: ShieldIcon,
    title: "Forhandlergaranti hvor den findes",
    body: "Nogle forhandlere giver garanti på brugte cykler. Den vises kun på de annoncer hvor forhandleren rent faktisk tilbyder den.",
  },
  {
    icon: CameraIcon,
    title: "Se cyklen før du betaler",
    body: "Aftal altid at se og prøve cyklen. Bed om stelnummeret og slå det op i Politiets register over stjålne cykler.",
  },
];

export function Trust() {
  return (
    <Section tone="surface" labelledBy="trust">
      <Container>
        <SectionHeader
          id="trust"
          eyebrow="Tryghed"
          title="Køb cykel med ro i maven."
          description="Vi kan ikke stå inde for den enkelte handel. Til gengæld kan vi sørge for, at du har det du skal bruge for at vurdere den selv."
          action={
            <ArrowLink href="/guide/tjekliste-koeb-af-brugt-cykel">
              Se tjeklisten til brugtkøb
            </ArrowLink>
          }
        />

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {items.map((item) => (
            <li
              key={item.title}
              className="rounded-xl border border-line bg-canvas p-5"
            >
              <span className="flex size-10 items-center justify-center rounded-md bg-brand-tint text-brand">
                <item.icon size={20} />
              </span>
              <h3 className="mt-4 text-h4">{item.title}</h3>
              <p className="mt-2 text-small text-ink-muted">{item.body}</p>
            </li>
          ))}
        </ul>

        <p className="mt-8 max-w-2xl text-small text-ink-subtle">
          Cykelbørsen er en markedsplads. Handlen indgås direkte mellem køber og sælger, og
          betaling håndteres ikke af os. Læs{" "}
          <Link href="/guide/tjekliste-koeb-af-brugt-cykel" className="text-brand underline underline-offset-2">
            vores råd før du køber brugt
          </Link>
          .
        </p>
      </Container>
    </Section>
  );
}
