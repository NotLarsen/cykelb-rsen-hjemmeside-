import Link from "next/link";
import { ButtonLink } from "@/components/ui/button";
import { Container } from "@/components/ui/section";
import { categories } from "@/lib/data/categories";

export default function NotFound() {
  return (
    <div className="bg-canvas">
      <Container className="flex min-h-[60vh] flex-col justify-center py-20">
        <div className="max-w-xl">
          <p className="text-label uppercase text-ink-subtle">404</p>
          <h1 className="mt-3 text-h1">Den side findes ikke</h1>
          <p className="mt-4 text-body-lg text-ink-muted">
            Annoncen kan være solgt og fjernet. Prøv at søge igen, eller start fra en
            cykeltype.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink href="/cykler">Se alle cykler</ButtonLink>
            <ButtonLink href="/find-cykel" variant="secondary">
              Hjælp mig med at vælge
            </ButtonLink>
          </div>

          <ul className="mt-10 flex flex-wrap gap-2">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link
                  href={`/cykler/${category.slug}`}
                  className="inline-flex h-9 items-center rounded-sm border border-line bg-surface px-3.5 text-small text-ink-muted transition-colors hover:border-line-strong hover:text-ink"
                >
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </Container>
    </div>
  );
}
