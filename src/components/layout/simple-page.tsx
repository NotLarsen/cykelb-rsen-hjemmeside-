import type { ReactNode } from "react";
import { Breadcrumbs, type Crumb } from "@/components/ui/breadcrumbs";
import { Container } from "@/components/ui/section";

/**
 * Layout for the short text pages — about, contact, policies. Keeps the
 * measure narrow so long-form copy stays readable.
 */
export function SimplePage({
  title,
  lead,
  crumbs,
  children,
}: {
  title: string;
  lead?: string;
  crumbs: Crumb[];
  children: ReactNode;
}) {
  return (
    <div className="bg-canvas pb-20">
      <Container className="pt-6">
        <Breadcrumbs items={crumbs} />
        <div className="mx-auto max-w-2xl">
          <h1 className="text-h1">{title}</h1>
          {lead && <p className="mt-4 text-body-lg text-ink-muted">{lead}</p>}
          <div className="mt-10 space-y-8">{children}</div>
        </div>
      </Container>
    </div>
  );
}

export function TextSection({
  heading,
  children,
}: {
  heading: string;
  children: ReactNode;
}) {
  return (
    <section>
      <h2 className="text-h3">{heading}</h2>
      <div className="mt-3 space-y-3 text-body-lg text-ink-muted">{children}</div>
    </section>
  );
}
