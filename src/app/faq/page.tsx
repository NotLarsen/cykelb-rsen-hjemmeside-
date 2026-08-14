import type { Metadata } from "next";
import Link from "next/link";
import { SimplePage } from "@/components/layout/simple-page";
import { ChevronDownIcon } from "@/components/ui/icons";
import { JsonLd } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Ofte stillede spørgsmål",
  description:
    "Svar på de mest almindelige spørgsmål om at købe og sælge cykler på Cykelbørsen.",
  alternates: { canonical: "/faq" },
};

const faqs = [
  {
    q: "Koster det noget at oprette en annonce?",
    a: "Nej. Det er gratis at oprette en annonce som privat sælger, og annoncen går live med det samme.",
  },
  {
    q: "Håndterer Cykelbørsen betalingen?",
    a: "Nej. Cykelbørsen er en markedsplads, hvor handlen indgås direkte mellem køber og sælger. Vi hverken opkræver, opbevarer eller garanterer betaling.",
  },
  {
    q: "Hvordan ved jeg om sælgeren er privat eller forhandler?",
    a: "Det står på hver enkelt annonce og i søgeresultatet, og du kan filtrere på det. Forhandlere har desuden en butiksprofil med deres øvrige cykler.",
  },
  {
    q: "Er der garanti på en brugt cykel?",
    a: "Køber du af en forhandler, kan der være garanti — den fremgår i så fald direkte af annoncen. Ved private handler gælder der som udgangspunkt ingen garanti eller fortrydelsesret.",
  },
  {
    q: "Hvordan finder jeg den rigtige stelstørrelse?",
    a: "Start med din højde, men få sælgerens sadelhøjde målt fra kranken hvis du er i tvivl. Vi har en guide der gennemgår det.",
  },
  {
    q: "Hvordan tjekker jeg om en cykel er stjålet?",
    a: "Bed om stelnummeret inden du kører ud, og slå det op i Politiets register over stjålne cykler. Køb aldrig en cykel hvor stelnummeret er filet væk.",
  },
  {
    q: "Kan jeg gemme en søgning?",
    a: "Ja. Når du har filtreret dig frem til det du leder efter, kan du gemme søgningen og finde den igen under Favoritter.",
  },
];

export default function FaqPage() {
  return (
    <>
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "FAQPage",
          mainEntity: faqs.map((item) => ({
            "@type": "Question",
            name: item.q,
            acceptedAnswer: { "@type": "Answer", text: item.a },
          })),
        }}
      />
      <SimplePage
        title="Ofte stillede spørgsmål"
        lead="Kan du ikke finde svaret her, er du velkommen til at skrive til os."
        crumbs={[
          { name: "Forside", href: "/" },
          { name: "FAQ", href: "/faq" },
        ]}
      >
        <ul className="divide-y divide-line border-y border-line">
          {faqs.map((item) => (
            <li key={item.q}>
              <details className="group py-1">
                <summary className="flex min-h-14 cursor-pointer list-none items-center justify-between gap-4 text-h4 marker:content-none hover:text-brand focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus">
                  {item.q}
                  <ChevronDownIcon
                    size={18}
                    className="shrink-0 text-ink-subtle transition-transform duration-200 group-open:rotate-180"
                  />
                </summary>
                <p className="pb-4 text-body-lg text-ink-muted">{item.a}</p>
              </details>
            </li>
          ))}
        </ul>

        <p className="text-body text-ink-muted">
          Se også{" "}
          <Link href="/guide" className="text-brand underline underline-offset-2">
            vores guider
          </Link>{" "}
          hvis du er i tvivl om hvilken cykel du skal vælge.
        </p>
      </SimplePage>
    </>
  );
}
