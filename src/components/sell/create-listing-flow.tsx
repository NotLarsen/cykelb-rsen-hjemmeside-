"use client";

import { useState } from "react";
import { cn } from "@/lib/cn";
import { conditionLabels, conditionOrder, formatPrice } from "@/lib/format";
import type { Condition } from "@/lib/types";
import { Button, ButtonLink } from "@/components/ui/button";
import { Input, Label, Select } from "@/components/ui/field";
import { CameraIcon, CheckIcon, TagIcon } from "@/components/ui/icons";

const steps = [
  { id: 1, title: "Billeder", icon: CameraIcon },
  { id: 2, title: "Oplysninger", icon: TagIcon },
  { id: 3, title: "Pris og publicering", icon: CheckIcon },
];

/**
 * Listing creation, as an interactive prototype.
 *
 * The flow is designed around the two things that actually stop private
 * sellers: not knowing what to photograph, and not knowing what to charge.
 * Both get concrete help inline rather than in a help centre.
 */
export function CreateListingFlow({
  brands,
  categories,
}: {
  brands: string[];
  categories: { slug: string; name: string }[];
}) {
  const [step, setStep] = useState(1);
  const [published, setPublished] = useState(false);
  const [price, setPrice] = useState("");
  const [photos, setPhotos] = useState<string[]>([]);

  if (published) {
    return (
      <div className="rounded-2xl border border-line bg-surface p-8 text-center">
        <span className="mx-auto flex size-14 items-center justify-center rounded-full bg-positive-tint text-positive">
          <CheckIcon size={28} />
        </span>
        <h2 className="mt-5 text-h2">Annoncen er publiceret</h2>
        <p className="mx-auto mt-3 max-w-md text-body-lg text-ink-muted">
          Den er nu synlig på markedspladsen. Du får en mail hver gang en køber skriver
          til dig.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <ButtonLink href="/cykler?sortering=nyeste">Se markedspladsen</ButtonLink>
          <Button variant="secondary" onClick={() => {
            setPublished(false);
            setStep(1);
            setPhotos([]);
            setPrice("");
          }}>
            Opret en mere
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div>
      {/* ------------------------------------------------------------ steps */}
      <ol className="mb-8 flex items-center gap-2" aria-label="Trin i oprettelsen">
        {steps.map((entry, index) => {
          const state = entry.id === step ? "current" : entry.id < step ? "done" : "todo";
          return (
            <li key={entry.id} className="flex flex-1 items-center gap-2">
              <span
                className={cn(
                  "flex size-9 shrink-0 items-center justify-center rounded-md text-small font-semibold",
                  state === "current" && "bg-brand text-ink-inverse",
                  state === "done" && "bg-brand-tint text-brand",
                  state === "todo" && "bg-surface-sunken text-ink-subtle",
                )}
                aria-current={state === "current" ? "step" : undefined}
              >
                {state === "done" ? <CheckIcon size={17} /> : entry.id}
              </span>
              <span
                className={cn(
                  "hidden text-small sm:block",
                  state === "todo" ? "text-ink-subtle" : "text-ink",
                )}
              >
                {entry.title}
              </span>
              {index < steps.length - 1 && (
                <span aria-hidden className="h-px flex-1 bg-line" />
              )}
            </li>
          );
        })}
      </ol>

      <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
        {step === 1 && (
          <div>
            <h2 className="text-h2">Tag billeder af cyklen</h2>
            <p className="mt-3 text-body text-ink-muted">
              Annoncer med tre eller flere billeder får markant flere henvendelser. Du
              behøver ikke et godt kamera — du behøver dagslys.
            </p>

            <ul className="mt-6 grid grid-cols-3 gap-3">
              {["Hele cyklen fra siden", "Gear og kranksæt", "Eventuelle skrammer"].map(
                (label, index) => {
                  const added = photos.includes(label);
                  return (
                    <li key={label}>
                      <button
                        type="button"
                        onClick={() =>
                          setPhotos((current) =>
                            added
                              ? current.filter((entry) => entry !== label)
                              : [...current, label],
                          )
                        }
                        className={cn(
                          "flex aspect-4/3 w-full flex-col items-center justify-center gap-2 rounded-lg border-2 border-dashed p-3 text-center transition-colors",
                          added
                            ? "border-brand bg-brand-tint text-brand"
                            : "border-line-strong bg-canvas text-ink-muted hover:border-ink-subtle",
                        )}
                      >
                        {added ? <CheckIcon size={22} /> : <CameraIcon size={22} />}
                        <span className="text-small">
                          {added ? "Tilføjet" : `Billede ${index + 1}`}
                        </span>
                        <span className="text-label uppercase">{label}</span>
                      </button>
                    </li>
                  );
                },
              )}
            </ul>

            <p className="mt-4 text-small text-ink-subtle">
              Dette er en prototype — der uploades ikke rigtige filer.
            </p>

            <div className="mt-8 flex justify-end">
              <Button onClick={() => setStep(2)}>Næste: oplysninger</Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div>
            <h2 className="text-h2">Fortæl om cyklen</h2>
            <p className="mt-3 text-body text-ink-muted">
              Kender vi modellen, udfylder vi selv specifikationerne. Du retter bare til.
            </p>

            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <Select label="Cykeltype" defaultValue="">
                <option value="" disabled>
                  Vælg type
                </option>
                {categories.map((category) => (
                  <option key={category.slug} value={category.slug}>
                    {category.name}
                  </option>
                ))}
              </Select>

              <Select label="Mærke" defaultValue="">
                <option value="" disabled>
                  Vælg mærke
                </option>
                {brands.map((brand) => (
                  <option key={brand} value={brand}>
                    {brand}
                  </option>
                ))}
                <option value="andet">Andet mærke</option>
              </Select>

              <Input label="Model" placeholder="Fx Domane AL 3" />
              <Input label="Årgang" inputMode="numeric" placeholder="Fx 2022" />
              <Input label="Stelstørrelse" placeholder="Fx 56 cm eller M" />

              <Select label="Stand" defaultValue="god">
                {conditionOrder.map((condition: Condition) => (
                  <option key={condition} value={condition}>
                    {conditionLabels[condition]}
                  </option>
                ))}
              </Select>

              <Input label="Postnummer" inputMode="numeric" maxLength={4} placeholder="Fx 8000" />
              <Input label="Kørt (ca. km)" inputMode="numeric" placeholder="Valgfrit" />
            </div>

            <div className="mt-5 space-y-1.5">
              <Label htmlFor="beskrivelse">Beskrivelse</Label>
              <textarea
                id="beskrivelse"
                rows={4}
                placeholder="Hvorfor sælger du den? Hvad er blevet skiftet? Hvad skal en køber vide?"
                className="w-full rounded-md border border-line-strong bg-surface px-3.5 py-2.5 text-body text-ink placeholder:text-ink-subtle hover:border-ink-subtle focus:border-brand focus:outline-none"
              />
            </div>

            <div className="mt-8 flex flex-wrap justify-between gap-3">
              <Button variant="ghost" onClick={() => setStep(1)}>
                Tilbage
              </Button>
              <Button onClick={() => setStep(3)}>Næste: pris</Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div>
            <h2 className="text-h2">Sæt prisen</h2>
            <p className="mt-3 text-body text-ink-muted">
              Du kan altid ændre prisen bagefter. Annoncer med en realistisk pris fra
              starten sælger hurtigst.
            </p>

            <div className="mt-6 max-w-xs">
              <Input
                label="Pris i kroner"
                inputMode="numeric"
                value={price}
                onChange={(event) => setPrice(event.target.value.replace(/\D/g, ""))}
                placeholder="Fx 6500"
                hint={price ? `Vises som ${formatPrice(Number(price))}` : undefined}
              />
            </div>

            <div className="mt-6 rounded-lg border border-line bg-canvas p-4">
              <h3 className="text-h4">Få hjælp til prisen</h3>
              <p className="mt-2 text-body text-ink-muted">
                Vi sammenligner med tilsvarende cykler på markedspladsen — samme type,
                årgang og stand — og foreslår et interval. Du bestemmer stadig selv.
              </p>
              <ButtonLink href="/cykler?sortering=pris-lav" variant="secondary" className="mt-4">
                Se hvad tilsvarende koster
              </ButtonLink>
            </div>

            <div className="mt-8 flex flex-wrap justify-between gap-3">
              <Button variant="ghost" onClick={() => setStep(2)}>
                Tilbage
              </Button>
              <Button onClick={() => setPublished(true)}>Publicér annonce</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
