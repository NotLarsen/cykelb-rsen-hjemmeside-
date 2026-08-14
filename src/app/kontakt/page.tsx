import type { Metadata } from "next";
import { SimplePage, TextSection } from "@/components/layout/simple-page";

export const metadata: Metadata = {
  title: "Kontakt",
  description: "Skriv til Cykelbørsen om annoncer, forhandlerprofil eller samarbejde.",
  alternates: { canonical: "/kontakt" },
};

export default function ContactPage() {
  return (
    <SimplePage
      title="Kontakt"
      lead="Vi svarer normalt inden for én hverdag."
      crumbs={[
        { name: "Forside", href: "/" },
        { name: "Kontakt", href: "/kontakt" },
      ]}
    >
      <TextSection heading="Spørgsmål om en annonce">
        <p>
          Skriv direkte til sælgeren via knappen på annoncen. Vi kan ikke svare på spørgsmål
          om den enkelte cykel, da vi hverken ejer eller besigtiger den.
        </p>
      </TextSection>

      <TextSection heading="Forhandlere">
        <p>
          Vil du have din butik på Cykelbørsen med egen profil og hele dit lager? Skriv til
          <span className="text-ink"> forhandler@cykelboersen.dk</span>.
        </p>
      </TextSection>

      <TextSection heading="Alt andet">
        <p>
          Presse, samarbejde eller fejl på siden: <span className="text-ink">kontakt@cykelboersen.dk</span>.
        </p>
      </TextSection>
    </SimplePage>
  );
}
