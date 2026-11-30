import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Container, Section } from "@/components/section";
import { SectionNavigation } from "@/components/section-navigation";
import { getAllPosts, getAllSlugs, getPost, renderMarkdown } from "@/lib/blog";
import { episodeVideos, featuredFilm } from "@/lib/longping-media";
import { getTenant } from "@/lib/tenant-config";
import { buildBreadcrumbJsonLd } from "@/lib/structured-data";
import { SocialsHub } from "@/components/socials-hub";
import { CrossSell } from "@/components/cross-sell";
import { EssayQuestions } from "@/components/essay-questions";

/** The Long Ping episodes in series order, for prev/next navigation and
 *  per-episode share images. Video entries come from the verified media
 *  inventory in @/lib/longping-media. */
const EPISODE_ORDER: { slug: string; videoId: string }[] = [
  { slug: "what-survives-10000-years", videoId: "ekJnwDb7ssw" },
  { slug: "the-water-wheel-problem", videoId: "7ljMOGuKKv8" },
  { slug: "the-grid-problem", videoId: "s3Os1RNAmeo" },
];

function episodeImage(slug: string): string {
  const entry = EPISODE_ORDER.find((e) => e.slug === slug);
  if (!entry) return "/brand/og-card.webp";
  const video =
    entry.videoId === featuredFilm.id
      ? featuredFilm
      : episodeVideos.find((v) => v.id === entry.videoId);
  return video?.thumbnail ?? "/brand/og-card.webp";
}

export const dynamic = "force-static";

export async function generateStaticParams() {
  return getAllSlugs().map((slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const post = getPost(slug);
  if (!post) return { title: "Article Not Found" };

  const image = episodeImage(slug);
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/blog/${slug}` },
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      url: `/blog/${slug}`,
      publishedTime: post.date,
      modifiedTime: post.date,
      tags: post.tags,
      images: [{ url: image, alt: post.title, ...(image === "/brand/og-card.webp" ? { width: 1200, height: 630 } : {}) }],
    },
    twitter: {
      card: "summary_large_image",
      title: post.title,
      description: post.excerpt,
      images: [image],
    },
  };
}

function formatDate(d: string) {
  return new Date(d + "T00:00:00").toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = getPost(slug);

  if (!post) {
    notFound();
  }

  const tenant = getTenant();
  const siteUrl =
    tenant.domain ??
    (process.env.VERCEL_URL
      ? "https://" + process.env.VERCEL_URL
      : "https://pingfyd.com");
  const shareImage = episodeImage(slug);
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    dateModified: post.date,
    url: `${siteUrl}/blog/${slug}`,
    mainEntityOfPage: { "@type": "WebPage", "@id": `${siteUrl}/blog/${slug}` },
    image: shareImage.startsWith("http") ? shareImage : siteUrl + shareImage,
    author: { "@type": "Organization", name: tenant.siteName, url: siteUrl },
    publisher: { "@type": "Organization", name: tenant.siteName, url: siteUrl },
  };

  const breadcrumbJsonLd = buildBreadcrumbJsonLd([
    { name: "Home", url: siteUrl },
    { name: "Blog", url: siteUrl + "/blog" },
    { name: post.title, url: `${siteUrl}/blog/${slug}` },
  ]);

  const { html, headings } = renderMarkdown(post.body);
  const sectionHeadings = headings.filter(({ level, label }) => level > 1 && label);
  const episodeIndex = EPISODE_ORDER.findIndex((e) => e.slug === slug);
  const prevEpisode =
    episodeIndex > 0 ? getPost(EPISODE_ORDER[episodeIndex - 1].slug) : null;
  const nextEpisode =
    episodeIndex >= 0 && episodeIndex < EPISODE_ORDER.length - 1
      ? getPost(EPISODE_ORDER[episodeIndex + 1].slug)
      : null;

  const allPosts = getAllPosts().filter((p) => p.slug !== slug);
  const sharedTagCount = (p: (typeof allPosts)[number]) =>
    p.tags.filter((t) => post.tags.includes(t)).length;
  const related = allPosts
    .sort((a, b) => sharedTagCount(b) - sharedTagCount(a))
    .slice(0, 2);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <Section className="bg-deep">
        <Container className="max-w-4xl">
          <Link href="/blog" className="text-honey-text hover:underline text-sm font-semibold">
            Back to all articles
          </Link>
          <div className="mt-4 mb-4 flex flex-wrap items-center gap-3">
            {post.tags.map((tag) => (
              <span
                key={tag}
                className="inline-block px-3 py-1 bg-honey/10 text-honey-text rounded text-sm font-semibold"
              >
                {tag}
              </span>
            ))}
          </div>
          <h1 className="font-display text-4xl font-bold text-text-on-dark sm:text-5xl">
            {post.title}
          </h1>
          <div className="mt-4 text-text-on-dark/80">{formatDate(post.date)}</div>
          {episodeIndex >= 0 && (
            <Link href={"/episodes/" + slug} className="mt-2 inline-flex min-h-11 items-center font-semibold text-honey underline underline-offset-4">
              Watch the episode
            </Link>
          )}
        </Container>
      </Section>

      <Section>
        <Container className="max-w-4xl">
          {sectionHeadings.length >= 3 && <SectionNavigation items={sectionHeadings} />}
          <article className="max-w-[72ch]" dangerouslySetInnerHTML={{ __html: html }} />

          <EssayQuestions slug={slug} />

          {(prevEpisode || nextEpisode) && (
            <nav
              aria-label="More episodes of The Long Ping"
              className="mt-12 grid gap-4 sm:grid-cols-2"
            >
              {prevEpisode ? (
                <Link
                  href={`/blog/${prevEpisode.slug}`}
                  className="rounded-lg border border-border-soft p-5 hover:border-honey"
                >
                  <span className="text-sm font-semibold text-text-muted">
                    Previous episode
                  </span>
                  <span className="mt-1 block font-bold text-text">
                    {prevEpisode.title}
                  </span>
                </Link>
              ) : (
                <span />
              )}
              {nextEpisode && (
                <Link
                  href={`/blog/${nextEpisode.slug}`}
                  className="rounded-lg border border-border-soft p-5 text-right hover:border-honey"
                >
                  <span className="text-sm font-semibold text-text-muted">
                    Next episode
                  </span>
                  <span className="mt-1 block font-bold text-text">
                    {nextEpisode.title}
                  </span>
                </Link>
              )}
            </nav>
          )}

          {related.length > 0 && (
            <div className="mt-12">
              <h2 className="text-xl font-bold text-text mb-4">Keep reading</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                {related.map((rel) => (
                  <Link
                    key={rel.slug}
                    href={`/blog/${rel.slug}`}
                    className="rounded-lg border border-border-soft p-5 hover:border-honey"
                  >
                    <span className="block font-bold text-text">{rel.title}</span>
                    <span className="mt-2 block text-sm text-text-muted">
                      {rel.excerpt}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          )}

          <div className="mt-12">
            <CrossSell />
          </div>

          <div className="mt-12">
            <Link
              href="/tiers"
              className="block rounded-lg border border-border-soft p-5 hover:border-honey"
            >
              <span className="block font-bold text-text">Prefer it done for you?</span>
              <span className="mt-2 block text-sm text-text-muted">
                This library is free, and the self-hosted tier stays free. If you would rather
                hand the work over, the tiers page shows what each level costs, priced in the
                open.
              </span>
            </Link>
          </div>

          <div className="mt-12">
            <SocialsHub />
          </div>

          <div className="mt-12 pt-8 border-t border-border-soft">
            <h3 className="text-xl font-bold text-text mb-4">Questions about PING?</h3>
            <p className="text-text-muted mb-6">
              These notes document real architecture and real implementation. If
              something here is useful for your business, get in touch.
            </p>
            <Link
              href="/contact"
              className="inline-flex items-center justify-center rounded-lg bg-honey px-6 py-3 font-semibold text-deep transition-colors hover:bg-honey/90"
            >
              Contact PING
            </Link>
          </div>
        </Container>
      </Section>
    </>
  );
}
