import type { Metadata } from "next";
import { BicycleGrid } from "@/components/bike/bicycle-card";
import { FinderFlow, RestartFinderButton } from "@/components/finder/finder-flow";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { ButtonLink } from "@/components/ui/button";
import { EmptyState } from "@/components/ui/empty-state";
import { Container } from "@/components/ui/section";
import { CheckIcon } from "@/components/ui/icons";
import { categoryBySlug } from "@/lib/data/categories";
import { isComplete, recommend, type FinderAnswers } from "@/lib/finder";
import { searchBikes } from "@/lib/repository";
import { serializeQuery } from "@/lib/url-query";

export const metadata: Metadata = {
  title: "Find den rigtige cykel",
  description:
    "Svar på fire spørgsmål om hvad du skal bruge cyklen til, hvad du prioriterer, dit budget og din højde — så viser vi de cykler der passer.",
  alternates: { canonical: "/find-cykel" },
};

export default async function FinderPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  const first = (key: string) => {
    const value = params[key];
    return (Array.isArray(value) ? value[0] : value) || undefined;
  };

  const answers: FinderAnswers = {
    formaal: first("formaal") as FinderAnswers["formaal"],
    prioritet: first("prioritet") as FinderAnswers["prioritet"],
    budget: first("budget") as FinderAnswers["budget"],
    hoejde: first("hoejde") as FinderAnswers["hoejde"],
  };

  const done = isComplete(answers);

  return (
    <div className="bg-canvas pb-20">
      <Container className="pt-6">
        <Breadcrumbs
          items={[
            { name: "Forside", href: "/" },
            { name: "Find den rigtige cykel", href: "/find-cykel" },
          ]}
        />

        {!done ? (
          <div className="mx-auto max-w-3xl py-6">
            <p className="text-label uppercase text-ink-subtle">Cykelguide</p>
            <h1 className="mt-3 text-h1">Lad os finde den rigtige cykel</h1>
            <p className="mt-3 max-w-xl text-body-lg text-ink-muted">
              Fire spørgsmål. Ingen oprettelse, ingen mail. Til sidst viser vi konkrete
              annoncer og forklarer hvorfor.
            </p>
            <div className="mt-10 rounded-2xl border border-line bg-surface p-6 sm:p-8">
              <FinderFlow answers={answers} />
            </div>
          </div>
        ) : (
          <FinderResult answers={answers} />
        )}
      </Container>
    </div>
  );
}

function FinderResult({ answers }: { answers: FinderAnswers }) {
  const recommendation = recommend(answers);
  const result = searchBikes({ ...recommendation.query, page: 1 });

  // If the exact size filter is too tight, drop it rather than showing nothing.
  const relaxed =
    result.total === 0
      ? searchBikes({ ...recommendation.query, size: undefined })
      : undefined;
  const shown = relaxed ?? result;

  const search = serializeQuery(relaxed ? { ...recommendation.query, size: undefined } : recommendation.query);

  return (
    <div className="py-6">
      <div className="max-w-2xl">
        <p className="text-label uppercase text-ink-subtle">Dit resultat</p>
        <h1 className="mt-3 text-h1">
          {recommendation.categories.length
            ? `Vi anbefaler ${recommendation.categories
                .map((slug) => categoryBySlug.get(slug)?.name.toLowerCase() ?? slug)
                .join(" og ")}`
            : "Her er hvad vi fandt"}
        </h1>
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[1fr_2fr] lg:gap-12">
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-xl border border-line bg-surface p-5">
            <h2 className="text-h3">Sådan kom vi frem til det</h2>
            <ul className="mt-4 space-y-3">
              {recommendation.reasons.map((reason) => (
                <li key={reason} className="flex gap-2.5 text-body text-ink-muted">
                  <CheckIcon size={17} className="mt-0.5 shrink-0 text-brand" />
                  <span>{reason}</span>
                </li>
              ))}
              {relaxed && (
                <li className="flex gap-2.5 text-body text-caution">
                  <CheckIcon size={17} className="mt-0.5 shrink-0" />
                  <span>
                    Der var ingen cykler i netop din størrelse lige nu, så vi har åbnet for
                    alle størrelser.
                  </span>
                </li>
              )}
            </ul>

            <div className="mt-6 space-y-2">
              <ButtonLink href={`/cykler?${search}`} fullWidth>
                Åbn som søgning
              </ButtonLink>
              <RestartFinderButton />
            </div>
          </div>
        </aside>

        <div className="min-w-0">
          <p data-numeric className="mb-4 text-body text-ink-muted">
            {shown.total} cykler passer til dine svar
          </p>

          {shown.items.length > 0 ? (
            <BicycleGrid
              bikes={shown.items.slice(0, 9)}
              columns={3}
              ariaLabel="Anbefalede cykler"
            />
          ) : (
            <EmptyState
              title="Ingen cykler matcher lige nu"
              description="Udbuddet skifter dagligt. Prøv at hæve budgettet lidt, eller gem søgningen så du kan vende tilbage."
              action={<ButtonLink href="/cykler">Se alle cykler</ButtonLink>}
            />
          )}

          {shown.total > 9 && (
            <div className="mt-8">
              <ButtonLink href={`/cykler?${search}`} variant="secondary">
                Se alle {shown.total} resultater
              </ButtonLink>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
