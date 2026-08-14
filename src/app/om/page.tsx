import type { Metadata } from "next";
import { SimplePage, TextSection } from "@/components/layout/simple-page";
import { totalListings, dealerListingShare } from "@/lib/repository";

export const metadata: Metadata = {
  title: "Om Cykelbørsen",
  description: "Cykelbørsen er en dansk markedsplads for nye og brugte cykler.",
  alternates: { canonical: "/om" },
};

export default function AboutPage() {
  return (
    <SimplePage
      title="Om Cykelbørsen"
      lead="En markedsplads der kun handler om cykler — og som forsøger at hjælpe med valget, ikke bare vise annoncer."
      crumbs={[
        { name: "Forside", href: "/" },
        { name: "Om os", href: "/om" },
      ]}
    >
      <TextSection heading="Hvad vi laver">
        <p>
          Cykelbørsen samler nye og brugte cykler fra både private sælgere og professionelle
          forhandlere. Lige nu er der {totalListings()} aktive annoncer, og {dealerListingShare()} %
          af dem kommer fra forhandlere med eget værksted.
        </p>
        <p>
          Fordi vi kun har cykler, kan vi gå dybere end en generel markedsplads: stelstørrelse,
          gruppesæt, batterikapacitet og affjedring er rigtige felter, ikke fritekst. Det er
          dét, der gør det muligt at filtrere præcist — og at rådgive.
        </p>
      </TextSection>

      <TextSection heading="Hvad vi ikke laver">
        <p>
          Vi håndterer ikke betaling, og vi står ikke inde for den enkelte handel. Til gengæld
          sørger vi for, at du har de oplysninger du skal bruge for at vurdere den selv: stand,
          specifikationer, sælgerens identitet og konkrete råd før købet.
        </p>
      </TextSection>

      <TextSection heading="Denne udgave">
        <p>
          Det du ser her, er et designkoncept. Annoncer, forhandlere og priser er opdigtede,
          men realistiske, og billederne er genereret ud fra hver cykels specifikationer.
        </p>
      </TextSection>
    </SimplePage>
  );
}
