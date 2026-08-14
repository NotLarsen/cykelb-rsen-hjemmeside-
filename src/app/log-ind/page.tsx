import type { Metadata } from "next";
import Link from "next/link";
import { Breadcrumbs } from "@/components/ui/breadcrumbs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/field";
import { Container } from "@/components/ui/section";
import { HeartIcon, BellIcon, ClockIcon } from "@/components/ui/icons";

export const metadata: Metadata = {
  title: "Log ind",
  description: "Log ind for at samle dine favoritter og gemte søgninger på tværs af enheder.",
  robots: { index: false },
};

const benefits = [
  { icon: HeartIcon, text: "Dine favoritter følger med på tværs af telefon og computer" },
  { icon: BellIcon, text: "Få besked når der kommer en cykel der matcher din gemte søgning" },
  { icon: ClockIcon, text: "Hold styr på dine egne annoncer og henvendelser ét sted" },
];

export default function LoginPage() {
  return (
    <div className="bg-canvas pb-20">
      <Container className="pt-6">
        <Breadcrumbs
          items={[
            { name: "Forside", href: "/" },
            { name: "Log ind", href: "/log-ind" },
          ]}
        />

        <div className="mx-auto grid max-w-4xl gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="rounded-2xl border border-line bg-surface p-6 sm:p-8">
            <h1 className="text-h2">Log ind</h1>
            <p className="mt-2 text-body text-ink-muted">
              Du kan bruge hele siden uden konto. En konto samler bare dine ting på tværs
              af enheder.
            </p>

            <form className="mt-7 space-y-4">
              <Input label="E-mail" type="email" autoComplete="email" name="email" />
              <Input
                label="Adgangskode"
                type="password"
                autoComplete="current-password"
                name="password"
              />
              <Button type="submit" fullWidth size="lg">
                Log ind
              </Button>
            </form>

            <p className="mt-5 text-small text-ink-muted">
              Har du ikke en konto?{" "}
              <Link href="/log-ind" className="text-brand underline underline-offset-2">
                Opret én gratis
              </Link>
            </p>
          </div>

          <div className="lg:pt-6">
            <h2 className="text-h3">Hvad du får</h2>
            <ul className="mt-5 space-y-4">
              {benefits.map((benefit) => (
                <li key={benefit.text} className="flex gap-3">
                  <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-brand-tint text-brand">
                    <benefit.icon size={18} />
                  </span>
                  <span className="text-body text-ink-muted">{benefit.text}</span>
                </li>
              ))}
            </ul>
            <p className="mt-8 text-small text-ink-subtle">
              I denne prototype gemmes favoritter og søgninger lokalt i din browser.
            </p>
          </div>
        </div>
      </Container>
    </div>
  );
}
