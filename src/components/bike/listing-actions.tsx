"use client";

import { useState } from "react";
import { bikeTitle, formatPrice } from "@/lib/format";
import { useTrackView } from "@/lib/storage";
import type { Bicycle } from "@/lib/types";
import { FavouriteButton } from "@/components/bike/favourite-button";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/dialog";
import { Input, Label } from "@/components/ui/field";
import { CheckIcon, ShareIcon } from "@/components/ui/icons";

/** Records the listing in "Set for nylig". Renders nothing. */
export function ViewTracker({ id }: { id: string }) {
  useTrackView(id);
  return null;
}

/* ------------------------------------------------------------------ contact */

export function ContactButton({
  bike,
  size = "lg",
  fullWidth,
}: {
  bike: Bicycle;
  size?: "md" | "lg";
  fullWidth?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [sent, setSent] = useState(false);
  const isDealer = bike.sellerType === "forhandler";
  const label = isDealer ? "Kontakt forhandler" : "Kontakt sælger";

  return (
    <>
      <Button size={size} fullWidth={fullWidth} onClick={() => setOpen(true)}>
        {label}
      </Button>

      <Modal
        open={open}
        onClose={() => {
          setOpen(false);
          setSent(false);
        }}
        title={label}
        description={`${bikeTitle(bike)} · ${formatPrice(bike.price)} · ${bike.place.city}`}
      >
        {sent ? (
          <div className="py-6 text-center">
            <span className="mx-auto flex size-12 items-center justify-center rounded-full bg-positive-tint text-positive">
              <CheckIcon size={24} />
            </span>
            <h3 className="mt-4 text-h3">Beskeden er sendt</h3>
            <p className="mt-2 text-body text-ink-muted">
              {bike.sellerName} får din besked og svarer direkte til dig.
            </p>
            <Button variant="secondary" className="mt-6" onClick={() => setOpen(false)}>
              Luk
            </Button>
          </div>
        ) : (
          <form
            className="space-y-4"
            onSubmit={(event) => {
              event.preventDefault();
              setSent(true);
            }}
          >
            <Input label="Dit navn" name="navn" autoComplete="name" required />
            <Input
              label="E-mail eller telefon"
              name="kontakt"
              autoComplete="email"
              required
              hint="Sælgeren bruger den til at svare dig. Den vises ikke offentligt."
            />
            <div className="space-y-1.5">
              <Label htmlFor="besked">Besked</Label>
              <textarea
                id="besked"
                name="besked"
                rows={4}
                defaultValue={`Hej ${bike.sellerName}, er ${bikeTitle(bike)} stadig til salg? Jeg er interesseret i at se den.`}
                className="w-full rounded-md border border-line-strong bg-surface px-3.5 py-2.5 text-body text-ink hover:border-ink-subtle focus:border-brand focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-3 pt-1">
              <Button type="submit">Send besked</Button>
              <Button variant="ghost" onClick={() => setOpen(false)}>
                Annullér
              </Button>
            </div>
            <p className="text-small text-ink-subtle">
              Handlen indgås direkte mellem dig og sælgeren. Cykelbørsen håndterer ikke
              betaling.
            </p>
          </form>
        )}
      </Modal>
    </>
  );
}

/* -------------------------------------------------------------------- share */

export function ShareButton({ bike }: { bike: Bicycle }) {
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    const title = bikeTitle(bike);

    if (navigator.share) {
      try {
        await navigator.share({ title, text: `${title} — ${formatPrice(bike.price)}`, url });
        return;
      } catch {
        // The user dismissed the share sheet; fall through to copying.
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <Button variant="secondary" onClick={share}>
      {copied ? <CheckIcon size={18} /> : <ShareIcon size={18} />}
      {copied ? "Link kopieret" : "Del"}
    </Button>
  );
}

/* --------------------------------------------------------------- mobile CTA

   Pinned to the bottom on small screens so the price and the contact button
   are always one thumb-reach away, however far down the page you scroll.   */

export function StickyContactBar({ bike }: { bike: Bicycle }) {
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-surface/95 backdrop-blur-md lg:hidden">
      {/* The price must never be the thing that gets truncated, so it sizes to
          content and the contact button takes the remaining width. */}
      <div className="flex items-center gap-2.5 px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
        <div className="shrink-0">
          <p data-numeric className="text-h4 leading-tight text-ink">
            {formatPrice(bike.price)}
          </p>
          <p className="text-small leading-tight text-ink-muted">
            {bike.sellerType === "forhandler" ? "Forhandler" : "Privat"}
          </p>
        </div>
        <FavouriteButton
          id={bike.id}
          title={bikeTitle(bike)}
          variant="inline"
          className="ml-auto"
        />
        <ContactButton bike={bike} size="md" />
      </div>
    </div>
  );
}
