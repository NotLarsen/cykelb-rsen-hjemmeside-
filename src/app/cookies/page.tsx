import type { Metadata } from "next";
import { SimplePage, TextSection } from "@/components/layout/simple-page";

export const metadata: Metadata = {
  title: "Cookies",
  description: "Hvilke cookies og lokale data vi bruger.",
  alternates: { canonical: "/cookies" },
};

export default function Page() {
  return (
    <SimplePage
      title="Cookies"
      lead="Hvilke cookies og lokale data vi bruger."
      crumbs={[
        { name: "Forside", href: "/" },
        { name: "Cookies", href: "/cookies" },
      ]}
    >
      <TextSection heading="Nødvendige cookies">
        <p>
          Vi bruger cookies der er nødvendige for at siden fungerer — for eksempel til at
          holde dig logget ind. De kan ikke fravælges.
        </p>
      </TextSection>

      <TextSection heading="Lokal lagring">
        <p>
          Favoritter, gemte søgninger, dit valgte postnummer og «set for nylig» gemmes i din
          browsers lokale lager. Det er ikke cookies, og oplysningerne forlader ikke din
          enhed.
        </p>
      </TextSection>

      <TextSection heading="Statistik">
        <p>
          Vi måler anonymt hvor mange der besøger siderne, så vi kan se hvad der virker. Der
          indsamles ikke oplysninger der kan identificere dig personligt.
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
