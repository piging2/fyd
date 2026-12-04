import type { MetadataRoute } from "next";
import { getTenant } from "@/lib/tenant-config";
import { getAllPosts } from "@/lib/blog";
import { episodePages } from "@/lib/episodes";

/**
 * Version of the sitemap entry contract (Q-C-03): the URL set plus the
 * per-entry fields (url, lastModified, changeFrequency, priority).
 * Bump when the entry shape or the covered route set changes; inv-13
 * pins the current value so a contract change without a bump fails.
 */
export const SITEMAP_CONTRACT_VERSION = "fyd.sitemap@6";

/**
 * Site URL resolves from the tenant config. Falls back to the current Vercel
 * deployment URL until a PING domain is assigned. Never hardcode a domain here.
 */
function getSiteUrl(): string {
  return getTenant().domain ?? (process.env.VERCEL_URL ? "https://" + process.env.VERCEL_URL : "https://pingfyd.com");
}

const TECH_PAGES = [
  "/technology/continuity",
  "/technology/agents",
  "/technology/events",
  "/technology/evidence",
  "/technology/replay",
  "/technology/integrations",
  "/technology/social-objects",
  "/technology/business-automation",
  "/technology/tenantos",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const siteUrl = getSiteUrl();
  // lastModified carries only a real per-page date (W-30): blog posts
  // publish their post date and episodes their verified upload date.
  // Every other route omits the element entirely; a build or request
  // timestamp shared by dozens of URLs describes the deployment, not
  // the pages, and teaches crawlers to distrust the field.
  const staticRoutes = ["", "/technology", "/blog", "/episodes", "/products", "/about", "/contact", "/faq", "/privacy", "/newsletter", "/open", "/open/evals", "/open/costs", "/open/build-log", "/open/open-source", "/tiers", "/compare", "/cost"];

  const entries: MetadataRoute.Sitemap = staticRoutes.map((r) => ({
    url: `${siteUrl}${r}`,
    changeFrequency: r === "" ? "weekly" : "monthly",
    priority: r === "" ? 1 : 0.7,
  }));

  // Conversion routes linked from the homepage and the FYD funnel. They were
  // crawlable but missing from the sitemap until the 2026-10-26 pass.
  const conversionRoutes: { path: string; priority: number }[] = [
    { path: "/fyd", priority: 0.8 },
    { path: "/apply", priority: 0.8 },
    { path: "/nominate", priority: 0.8 },
    { path: "/assessment", priority: 0.7 },
    { path: "/build-my-fyd", priority: 0.7 },
  ];
  for (const c of conversionRoutes) {
    entries.push({
      url: `${siteUrl}${c.path}`,
      changeFrequency: "monthly",
      priority: c.priority,
    });
  }

  for (const t of TECH_PAGES) {
    entries.push({
      url: `${siteUrl}${t}`,
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  for (const ep of episodePages) {
    entries.push({
      url: siteUrl + "/episodes/" + ep.slug,
      ...(ep.video.uploadDate
        ? { lastModified: new Date(ep.video.uploadDate) }
        : {}),
      changeFrequency: "monthly",
      priority: 0.6,
    });
  }

  for (const post of getAllPosts()) {
    entries.push({
      url: `${siteUrl}/blog/${post.slug}`,
      lastModified: new Date(post.date + "T00:00:00"),
      changeFrequency: "yearly",
      priority: 0.5,
    });
  }

  return entries;
}
