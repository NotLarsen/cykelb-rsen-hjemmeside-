"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { cn } from "@/lib/cn";
import {
  budgets,
  heights,
  priorities,
  purposes,
  type FinderAnswers,
} from "@/lib/finder";
import { Button } from "@/components/ui/button";
import { ChoiceCard } from "@/components/ui/field";
import { ChevronLeftIcon } from "@/components/ui/icons";

const STEPS = ["formaal", "prioritet", "budget", "hoejde"] as const;
type StepKey = (typeof STEPS)[number];

const questions: Record<StepKey, { title: string; help: string }> = {
  formaal: {
    title: "Hvad skal du primært bruge cyklen til?",
    help: "Vælg det du gør oftest — ikke det du gør en gang om året.",
  },
  prioritet: {
    title: "Hvad betyder mest for dig?",
    help: "Der findes ingen cykel der er bedst til det hele. Vælg én.",
  },
  budget: {
    title: "Hvad er dit budget?",
    help: "Du kan altid justere prisen bagefter.",
  },
  hoejde: {
    title: "Hvor høj er du?",
    help: "Vi bruger det til at foreslå den rigtige stelstørrelse.",
  },
};

/**
 * The finder keeps its state in the URL, one parameter per answered question.
 * That makes every step back-button-correct, shareable, and lets the result
 * page be rendered on the server with real listings.
 */
export function FinderFlow({ answers }: { answers: FinderAnswers }) {
  const router = useRouter();
  const [pending, startTransition] = useTransition();

  const stepIndex = STEPS.findIndex((step) => !answers[step]);
  const current: StepKey = stepIndex === -1 ? "hoejde" : STEPS[stepIndex];
  const questionNumber = STEPS.indexOf(current) + 1;

  const setAnswer = (key: StepKey, value: string) => {
    const params = new URLSearchParams();
    for (const step of STEPS) {
      // Answering a question clears everything after it, so the flow can never
      // end up in a half-stale state after going back.
      if (STEPS.indexOf(step) < STEPS.indexOf(key) && answers[step]) {
        params.set(step, answers[step] as string);
      }
    }
    params.set(key, value);
    startTransition(() => router.push(`/find-cykel?${params.toString()}`, { scroll: false }));
  };

  const goBack = () => {
    const previous = STEPS[STEPS.indexOf(current) - 1];
    if (!previous) {
      router.push("/find-cykel");
      return;
    }
    const params = new URLSearchParams();
    for (const step of STEPS) {
      if (STEPS.indexOf(step) < STEPS.indexOf(previous) && answers[step]) {
        params.set(step, answers[step] as string);
      }
    }
    startTransition(() =>
      router.push(params.toString() ? `/find-cykel?${params}` : "/find-cykel", {
        scroll: false,
      }),
    );
  };

  return (
    <div className={cn("transition-opacity duration-150", pending && "opacity-60")}>
      {/* --------------------------------------------------------- progress */}
      <div className="mb-8">
        <div className="flex items-center justify-between gap-4">
          <p data-numeric className="text-label uppercase text-ink-subtle">
            Spørgsmål {questionNumber} af {STEPS.length}
          </p>
          {questionNumber > 1 && (
            <button
              type="button"
              onClick={goBack}
              className="inline-flex items-center gap-1 rounded-xs text-small font-medium text-brand hover:underline"
            >
              <ChevronLeftIcon size={15} />
              Tilbage
            </button>
          )}
        </div>
        <div
          role="progressbar"
          aria-valuemin={1}
          aria-valuemax={STEPS.length}
          aria-valuenow={questionNumber}
          aria-label="Fremskridt i cykelguiden"
          className="mt-3 h-1.5 overflow-hidden rounded-full bg-surface-sunken"
        >
          <div
            className="h-full rounded-full bg-brand transition-[width] duration-300 ease-(--ease-out-soft)"
            style={{ width: `${(questionNumber / STEPS.length) * 100}%` }}
          />
        </div>
      </div>

      <h2 className="text-h1">{questions[current].title}</h2>
      <p className="mt-2.5 text-body-lg text-ink-muted">{questions[current].help}</p>

      <div className="mt-8">
        {current === "formaal" && (
          <fieldset>
            <legend className="sr-only">{questions.formaal.title}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {purposes.map((purpose) => (
                <ChoiceCard
                  key={purpose.id}
                  name="formaal"
                  value={purpose.id}
                  checked={answers.formaal === purpose.id}
                  onSelect={(value) => setAnswer("formaal", value)}
                  title={purpose.title}
                  description={purpose.description}
                />
              ))}
            </div>
          </fieldset>
        )}

        {current === "prioritet" && (
          <fieldset>
            <legend className="sr-only">{questions.prioritet.title}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {priorities.map((priority) => (
                <ChoiceCard
                  key={priority.id}
                  name="prioritet"
                  value={priority.id}
                  checked={answers.prioritet === priority.id}
                  onSelect={(value) => setAnswer("prioritet", value)}
                  title={priority.title}
                  description={priority.description}
                />
              ))}
            </div>
          </fieldset>
        )}

        {current === "budget" && (
          <fieldset>
            <legend className="sr-only">{questions.budget.title}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {budgets.map((budget) => (
                <ChoiceCard
                  key={budget.id}
                  name="budget"
                  value={budget.id}
                  checked={answers.budget === budget.id}
                  onSelect={(value) => setAnswer("budget", value)}
                  title={budget.title}
                />
              ))}
            </div>
          </fieldset>
        )}

        {current === "hoejde" && (
          <fieldset>
            <legend className="sr-only">{questions.hoejde.title}</legend>
            <div className="grid gap-3 sm:grid-cols-2">
              {heights.map((height) => (
                <ChoiceCard
                  key={height.id}
                  name="hoejde"
                  value={height.id}
                  checked={answers.hoejde === height.id}
                  onSelect={(value) => setAnswer("hoejde", value)}
                  title={height.title}
                  description={
                    height.sizes.length
                      ? `Typisk str. ${height.sizes.slice(0, 2).join(" / ")}`
                      : "Vi viser alle størrelser"
                  }
                />
              ))}
            </div>
          </fieldset>
        )}
      </div>

      <p className="mt-8 text-small text-ink-subtle">
        Du kan altid ændre svarene bagefter — resultatet er bare en almindelig søgning.
      </p>
    </div>
  );
}

export function RestartFinderButton() {
  const router = useRouter();
  return (
    <Button variant="secondary" onClick={() => router.push("/find-cykel")}>
      Start forfra
    </Button>
  );
}
