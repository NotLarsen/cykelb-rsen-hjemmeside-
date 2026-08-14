import { DealerCard } from "@/components/dealer/dealer-card";
import { ArrowLink } from "@/components/ui/button";
import { Container, Section, SectionHeader } from "@/components/ui/section";
import type { CategorySlug, Dealer } from "@/lib/types";

export interface DealerSummary {
  dealer: Dealer;
  count: number;
  from?: number;
  categories: CategorySlug[];
}

export function DealersSection({ dealers }: { dealers: DealerSummary[] }) {
  return (
    <Section tone="surface" labelledBy="forhandlere">
      <Container>
        <SectionHeader
          id="forhandlere"
          eyebrow="Forhandlere"
          title="Find cykler fra professionelle forhandlere"
          description="Cykelhandlere med eget værksted, prøvekørsel i butikken og garanti på udvalgte brugte cykler."
          action={<ArrowLink href="/forhandlere">Se alle forhandlere</ArrowLink>}
        />

        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {dealers.map((entry) => (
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
      </Container>
    </Section>
  );
}
