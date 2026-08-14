import { categoryBySlug } from "@/lib/data/categories";
import { bikeTitle, conditionLabel } from "@/lib/format";
import type { Bicycle, Dealer } from "@/lib/types";

export const SITE_URL = "https://xn--cykelbrsen-5cb.dk";
export const SITE_NAME = "Cykelbørsen";

/** Structured data is emitted with this helper so escaping is handled once. */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      // Structured data is generated from our own data, never user input.
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}

export function organizationJsonLd() {
  return {
    "@context": "https://schema.org",
    "@type": "Organization",
    name: SITE_NAME,
    url: SITE_URL,
    description:
      "Dansk markedsplads for nye og brugte cykler fra forhandlere og private.",
    areaServed: "DK",
    potentialAction: {
      "@type": "SearchAction",
      target: {
        "@type": "EntryPoint",
        urlTemplate: `${SITE_URL}/cykler?q={search_term_string}`,
      },
      "query-input": "required name=search_term_string",
    },
  };
}

const conditionSchema: Record<string, string> = {
  ny: "https://schema.org/NewCondition",
  "som-ny": "https://schema.org/UsedCondition",
  god: "https://schema.org/UsedCondition",
  brugt: "https://schema.org/UsedCondition",
  slidt: "https://schema.org/RefurbishedCondition",
};

export function productJsonLd(bike: Bicycle) {
  const category = categoryBySlug.get(bike.category);

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: bikeTitle(bike),
    brand: { "@type": "Brand", name: bike.brand },
    model: bike.model,
    category: category?.name,
    description: bike.description,
    productionDate: String(bike.year),
    url: `${SITE_URL}/cykel/${bike.slug}`,
    offers: {
      "@type": "Offer",
      price: bike.price,
      priceCurrency: "DKK",
      itemCondition: conditionSchema[bike.condition],
      availability: "https://schema.org/InStock",
      url: `${SITE_URL}/cykel/${bike.slug}`,
      seller: {
        "@type": bike.sellerType === "forhandler" ? "Organization" : "Person",
        name: bike.sellerName,
      },
      areaServed: bike.place.city,
    },
    additionalProperty: [
      { name: "Stelstørrelse", value: bike.frameSize.label },
      { name: "Stand", value: conditionLabel(bike.condition) },
      bike.specs.frameMaterial && { name: "Stelmateriale", value: bike.specs.frameMaterial },
      bike.specs.groupset && { name: "Gruppesæt", value: bike.specs.groupset },
      bike.specs.batteryWh && { name: "Batteri", value: `${bike.specs.batteryWh} Wh` },
    ]
      .filter(Boolean)
      .map((entry) => ({ "@type": "PropertyValue", ...(entry as object) })),
  };
}

export function breadcrumbJsonLd(items: { name: string; href: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: items.map((item, index) => ({
      "@type": "ListItem",
      position: index + 1,
      name: item.name,
      item: `${SITE_URL}${item.href}`,
    })),
  };
}

export function dealerJsonLd(dealer: Dealer, bikeCount: number) {
  return {
    "@context": "https://schema.org",
    "@type": "BikeStore",
    name: dealer.name,
    url: `${SITE_URL}/forhandlere/${dealer.slug}`,
    description: dealer.specialty,
    foundingDate: String(dealer.since),
    address: {
      "@type": "PostalAddress",
      addressLocality: dealer.city,
      postalCode: dealer.postalCode,
      addressCountry: "DK",
    },
    makesOffer: {
      "@type": "OfferCatalog",
      name: "Cykler til salg",
      numberOfItems: bikeCount,
    },
  };
}

export function articleJsonLd(guide: {
  title: string;
  excerpt: string;
  slug: string;
}) {
  return {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: guide.title,
    description: guide.excerpt,
    url: `${SITE_URL}/guide/${guide.slug}`,
    publisher: { "@type": "Organization", name: SITE_NAME },
    inLanguage: "da-DK",
  };
}
