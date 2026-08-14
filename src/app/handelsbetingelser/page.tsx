import type { Metadata } from "next";
import { SimplePage, TextSection } from "@/components/layout/simple-page";

export const metadata: Metadata = {
  title: "Handelsbetingelser",
  description: "Vilkårene for at bruge Cykelbørsen som køber og sælger.",
  alternates: { canonical: "/handelsbetingelser" },
};

export default function Page() {
  return (
    <SimplePage
      title="Handelsbetingelser"
      lead="Vilkårene for at bruge Cykelbørsen som køber og sælger."
      crumbs={[
        { name: "Forside", href: "/" },
        { name: "Handelsbetingelser", href: "/handelsbetingelser" },
      ]}
    >
      <TextSection heading="Cykelbørsens rolle">
        <p>
          Cykelbørsen stiller en markedsplads til rådighed. Aftalen om køb indgås direkte
          mellem køber og sælger, og Cykelbørsen er ikke part i handlen. Vi håndterer ikke
          betaling og opbevarer ikke varer.
        </p>
      </TextSection>

      <TextSection heading="Annoncer">
        <p>
          Sælger er ansvarlig for, at oplysningerne i annoncen er korrekte, og at cyklen må
          sælges lovligt. Annoncer må ikke indeholde stjålne varer, vildledende oplysninger
          eller kontaktinformation, der omgår markedspladsen.
        </p>
        <p>
          Vi kan fjerne annoncer, der ikke overholder betingelserne.
        </p>
      </TextSection>

      <TextSection heading="Køb hos forhandler kontra privat">
        <p>
          Køber du af en professionel forhandler, gælder købelovens regler om reklamationsret.
          Ved private handler er der som udgangspunkt hverken reklamationsret eller
          fortrydelsesret, medmindre andet er aftalt skriftligt.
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
