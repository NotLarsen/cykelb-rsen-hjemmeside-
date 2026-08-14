import type { Metadata } from "next";
import { SimplePage, TextSection } from "@/components/layout/simple-page";

export const metadata: Metadata = {
  title: "Privatlivspolitik",
  description: "Hvordan vi behandler dine oplysninger.",
  alternates: { canonical: "/privatliv" },
};

export default function Page() {
  return (
    <SimplePage
      title="Privatlivspolitik"
      lead="Hvordan vi behandler dine oplysninger."
      crumbs={[
        { name: "Forside", href: "/" },
        { name: "Privatlivspolitik", href: "/privatliv" },
      ]}
    >
      <TextSection heading="Hvad vi gemmer">
        <p>
          Opretter du en annonce eller en konto, gemmer vi de oplysninger du selv indtaster:
          navn, kontaktoplysninger og annoncens indhold. Beskeder mellem køber og sælger
          gemmes, så begge parter kan finde dem igen.
        </p>
      </TextSection>

      <TextSection heading="Favoritter og gemte søgninger">
        <p>
          I denne udgave gemmes favoritter, gemte søgninger og «set for nylig» udelukkende
          lokalt i din browser. De sendes ikke til en server, og de forsvinder hvis du
          rydder browserdata.
        </p>
      </TextSection>

      <TextSection heading="Dine rettigheder">
        <p>
          Du kan altid bede om indsigt i, rettelse af eller sletning af de oplysninger vi har
          om dig.
        </p>
      </TextSection>
      <TextSection heading="Om denne udgave">
        <p>
          Cykelbørsen vises her som et designkoncept. Teksten på denne side er et udkast og
          er ikke juridisk gennemgået.
        </p>
      </TextSection>
    </SimplePage>
  );
}
