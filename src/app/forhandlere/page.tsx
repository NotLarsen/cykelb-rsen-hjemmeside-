import type { Metadata } from "next";
import { DealerCard } from "@/components/dealer/dealer-card";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { dealers } from "@/lib/data/dealers";
import { dealerListingShare, dealerStats } from "@/lib/repository";

export const metadata: Metadata = {
  title: "Cykelforhandlere i Danmark",
  description:
    "Find cykelforhandlere med eget værksted, prøvekørsel i butikken og garanti på udvalgte brugte cykler.",
  alternates: { canonical: "/forhandlere" },
};

export default function DealersPage() {
  const summaries = dealers
    .map((dealer) => ({ dealer, ...dealerStats(dealer.slug) }))
    .sort((a, b) => b.count - a.count);

  const byRegion = new Map<string, typeof summaries>();
  for (const entry of summaries) {
    byRegion.set(entry.dealer.region, [...(byRegion.get(entry.dealer.region) ?? []), entry]);
  }

  return (
    <div className="bg-canvas pb-20">
      <Container className="pt-6">
        <Breadcrumbs
          items={[
            { name: "Forside", href: "/" },
            { name: "Forhandlere", href: "/forhandlere" },
          ]}
        />

        <div className="max-w-2xl">
          <h1 className="text-h1">Cykelforhandlere</h1>
          <p className="mt-3 text-body-lg text-ink-muted">
            {dealerListingShare()} % af cyklerne på Cykelbørsen sælges af professionelle
            forhandlere. Her kan du se hvem de er, hvad de har på lager, og hvor de ligger.
          </p>
        </div>

        {[...byRegion.entries()].map(([region, entries]) => (
          <section key={region} className="mt-12" aria-labelledby={`region-${region}`}>
            <h2 id={`region-${region}`} className="mb-5 text-h3">
              {region}
            </h2>
            <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
              {entries.map((entry) => (
                <li key={entry.dealer.slug}>
                  <DealerCard
                    dealer={entry.dealer}
                    count={entry.count}
                    from={entry.from}
                    categories={entry.categories}
                  />
                </li>
              ))}
            </ul>
          </section>
        ))}

        {/* ------------------------------------------------- dealer product */}
        <section
          id="bliv-forhandler"
          aria-labelledby="bliv-forhandler-titel"
          className="mt-16 scroll-mt-24 rounded-2xl border border-line bg-surface p-6 sm:p-10"
        >
          <div className="max-w-2xl">
            <p className="text-label uppercase text-ink-subtle">For forhandlere</p>
            <h2 id="bliv-forhandler-titel" className="mt-3 text-h2">
              Sælg dine cykler på Cykelbørsen
            </h2>
            <p className="mt-4 text-body-lg text-ink-muted">
              Få en butiksprofil, vis hele dit lager ét sted, og bliv fundet af købere der
              allerede leder efter en cykel som din — også dem der endnu ikke ved hvilken
              model de skal have.
            </p>
          </div>

          <ul className="mt-8 grid gap-4 sm:grid-cols-3">
            {[
              {
                title: "Butiksprofil",
                body: "Egen side med logo, by, specialer og hele dit aktive lager.",
              },
              {
                title: "Garanti-mærkning",
                body: "Din garanti vises direkte i søgeresultatet, hvor den gør en forskel.",
              },
              {
                title: "Lokal synlighed",
                body: "Du dukker op i «cykler nær dig» for købere i dit område.",
              },
            ].map((item) => (
              <li key={item.title} className="rounded-xl border border-line bg-canvas p-5">
                <h3 className="text-h4">{item.title}</h3>
                <p className="mt-2 text-small text-ink-muted">{item.body}</p>
              </li>
            ))}
          </ul>

          <div className="mt-8">
            <ButtonLink href="/kontakt">Kontakt os om forhandlerprofil</ButtonLink>
          </div>
        </section>
      </Container>
    </div>
  );
}
