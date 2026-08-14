import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        // Personal pages and raw filter permutations have no crawl value.
        disallow: ["/favoritter", "/log-ind", "/cykler?", "/find-cykel?"],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}
