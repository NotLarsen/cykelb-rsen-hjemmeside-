import type { MetadataRoute } from "next";
import { bikes } from "@/lib/data/bikes";
import { categories } from "@/lib/data/categories";
import { dealers } from "@/lib/data/dealers";
import { guides } from "@/lib/data/guides";
import { SITE_URL } from "@/lib/seo";

/**
 * Only genuinely distinct pages are listed. Filtered marketplace URLs live
 * behind query strings and are deliberately absent — indexing them would
 * create thousands of near-identical pages.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => `${SITE_URL}${path}`;

  return [
    { url: url("/"), changeFrequency: "daily", priority: 1 },
    { url: url("/cykler"), changeFrequency: "hourly", priority: 0.9 },
    { url: url("/find-cykel"), changeFrequency: "monthly", priority: 0.8 },
    { url: url("/forhandlere"), changeFrequency: "weekly", priority: 0.7 },
    { url: url("/saelg"), changeFrequency: "monthly", priority: 0.7 },
    { url: url("/guide"), changeFrequency: "monthly", priority: 0.6 },

    ...categories.map((category) => ({
      url: url(`/cykler/${category.slug}`),
      changeFrequency: "daily" as const,
      priority: 0.9,
    })),
    ...dealers.map((dealer) => ({
      url: url(`/forhandlere/${dealer.slug}`),
      changeFrequency: "weekly" as const,
      priority: 0.6,
    })),
    ...guides.map((guide) => ({
      url: url(`/guide/${guide.slug}`),
      changeFrequency: "monthly" as const,
      priority: 0.6,
    })),
    ...bikes.map((bike) => ({
      url: url(`/cykel/${bike.slug}`),
      lastModified: new Date(bike.listedAt),
      changeFrequency: "weekly" as const,
      priority: 0.5,
    })),
  ];
}
