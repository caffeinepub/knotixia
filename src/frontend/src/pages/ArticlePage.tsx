import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, Calendar, ChevronRight, Tag, User } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import CategoryBadge from "../components/CategoryBadge";
import SeoHead from "../components/SeoHead";
import { useGetArticleBySlug } from "../hooks/useQueries";
import { useRankSystem } from "../hooks/useRankSystem";

const SITE_URL = "https://knotixia.caffeine.ai";

interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

function parseToc(html: string): TocItem[] {
  const div = document.createElement("div");
  div.innerHTML = html;
  const headings = div.querySelectorAll("h2, h3");
  const items: TocItem[] = [];
  for (const h of Array.from(headings)) {
    const level = h.tagName === "H2" ? 2 : 3;
    const text = h.textContent?.trim() ?? "";
    const id =
      (h as HTMLElement).id ||
      text
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^\w-]/g, "");
    if (text) {
      items.push({ id, text, level: level as 2 | 3 });
    }
  }
  return items;
}

function injectHeadingIds(html: string): string {
  return html.replace(
    /<(h[23])([^>]*)>([\s\S]*?)<\/h[23]>/gi,
    (_, tag, attrs, content) => {
      const text = content.replace(/<[^>]+>/g, "").trim();
      const id = text
        .toLowerCase()
        .replace(/\s+/g, "-")
        .replace(/[^\w-]/g, "");
      if (attrs.includes("id=")) return `<${tag}${attrs}>${content}</${tag}>`;
      return `<${tag}${attrs} id="${id}">${content}</${tag}>`;
    },
  );
}

function formatDate(ts: bigint): string {
  const ms = Number(ts);
  if (ms === 0) return "";
  return new Date(ms).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}

export default function ArticlePage() {
  const { slug } = useParams({ from: "/article/$slug" });
  const { data: article, isLoading, error } = useGetArticleBySlug(slug);
  const [activeId, setActiveId] = useState<string>("");
  const contentRef = useRef<HTMLDivElement>(null);
  const adRef = useRef<HTMLDivElement>(null);
  const { markArticleRead, incrementAdView } = useRankSystem();

  // Mark article as read once loaded
  useEffect(() => {
    if (article?.slug) {
      markArticleRead(article.slug);
    }
  }, [article?.slug, markArticleRead]);

  // Increment ad view when the ad banner enters the viewport (once per article)
  const articleIdForAd = article?.id;
  useEffect(() => {
    if (!articleIdForAd) return;
    const el = adRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            incrementAdView();
            observer.disconnect();
          }
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [incrementAdView, articleIdForAd]);

  const toc = useMemo(() => {
    if (!article?.body) return [];
    return parseToc(article.body);
  }, [article?.body]);

  const processedBody = useMemo(() => {
    if (!article?.body) return "";
    return injectHeadingIds(article.body);
  }, [article?.body]);

  // Highlight active TOC item on scroll
  useEffect(() => {
    if (!contentRef.current || toc.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setActiveId(entry.target.id);
          }
        }
      },
      { rootMargin: "-80px 0px -60% 0px", threshold: 0.1 },
    );
    const headings = contentRef.current.querySelectorAll("h2, h3");
    for (const h of Array.from(headings)) {
      observer.observe(h);
    }
    return () => observer.disconnect();
  }, [toc]);

  if (isLoading) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex gap-8">
          <div className="flex-1 space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-64 w-full" />
            <div className="space-y-3">
              {[1, 2, 3, 4, 5].map((i) => (
                <Skeleton key={i} className="h-4 w-full" />
              ))}
            </div>
          </div>
          <div className="hidden lg:block w-56 space-y-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-5 w-full" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error || !article) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
        <h1 className="font-display text-2xl font-bold text-foreground mb-3">
          Article Not Found
        </h1>
        <p className="text-muted-foreground font-sans mb-6">
          The article you're looking for doesn't exist or has been removed.
        </p>
        <Link to="/">
          <button
            type="button"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground font-sans"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </button>
        </Link>
      </div>
    );
  }

  const publishedDate =
    article.createdAt > 0n
      ? new Date(Number(article.createdAt)).toISOString()
      : undefined;

  const articleJsonLd = {
    "@context": "https://schema.org",
    "@type": "Article",
    headline: article.title,
    description: article.summary,
    image: article.coverImageUrl
      ? article.coverImageUrl.startsWith("http")
        ? article.coverImageUrl
        : `${SITE_URL}${article.coverImageUrl}`
      : undefined,
    author: article.author
      ? { "@type": "Person", name: article.author }
      : undefined,
    publisher: {
      "@type": "Organization",
      name: "Knotixia",
      url: SITE_URL,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_URL}/assets/generated/knotixia-logo-transparent.dim_400x100.png`,
      },
    },
    datePublished: publishedDate,
    dateModified: publishedDate,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": `${SITE_URL}/article/${article.slug}`,
    },
    keywords: article.tags.join(", "),
    inLanguage: "en",
    isPartOf: {
      "@type": "WebSite",
      name: "Knotixia",
      url: SITE_URL,
    },
  };

  // BreadcrumbList for rich results in Google
  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: SITE_URL,
      },
      ...(article.categories[0]
        ? [
            {
              "@type": "ListItem",
              position: 2,
              name: article.categories[0],
              item: `${SITE_URL}/category/${article.categories[0].toLowerCase().replace(/\s+/g, "-")}`,
            },
            {
              "@type": "ListItem",
              position: 3,
              name: article.title,
              item: `${SITE_URL}/article/${article.slug}`,
            },
          ]
        : [
            {
              "@type": "ListItem",
              position: 2,
              name: article.title,
              item: `${SITE_URL}/article/${article.slug}`,
            },
          ]),
    ],
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <SeoHead
        title={article.title}
        description={
          article.summary ||
          `Read about ${article.title} on Knotixia — the free encyclopedia.`
        }
        ogImage={article.coverImageUrl || undefined}
        canonicalPath={`/article/${article.slug}`}
        ogType="article"
        publishedTime={publishedDate}
        author={article.author || undefined}
        keywords={article.tags.join(", ")}
        jsonLd={[articleJsonLd, breadcrumbJsonLd]}
      />

      {/* Breadcrumb */}
      <nav
        aria-label="Breadcrumb"
        className="flex items-center gap-1.5 text-sm text-muted-foreground font-sans mb-6"
      >
        <ol className="flex items-center gap-1.5 list-none p-0 m-0">
          <li>
            <Link to="/" className="hover:text-foreground transition-colors">
              Home
            </Link>
          </li>
          {article.categories[0] && (
            <>
              <li aria-hidden="true">
                <ChevronRight className="w-3.5 h-3.5" />
              </li>
              <li>
                <Link
                  to="/category/$slug"
                  params={{
                    slug: article.categories[0]
                      .toLowerCase()
                      .replace(/\s+/g, "-"),
                  }}
                  className="hover:text-foreground transition-colors"
                >
                  {article.categories[0]}
                </Link>
              </li>
            </>
          )}
          <li aria-hidden="true">
            <ChevronRight className="w-3.5 h-3.5" />
          </li>
          <li aria-current="page">
            <span className="text-foreground line-clamp-1">
              {article.title}
            </span>
          </li>
        </ol>
      </nav>

      <div className="flex gap-8 lg:gap-12">
        {/* Main content */}
        <article className="flex-1 min-w-0">
          {/* Cover image */}
          {article.coverImageUrl && (
            <div className="w-full h-64 md:h-80 rounded overflow-hidden mb-6 bg-secondary">
              <img
                src={article.coverImageUrl}
                alt={article.title}
                width={1200}
                height={400}
                fetchPriority="high"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
          )}

          {/* Title + Meta */}
          <div className="mb-6 pb-6 border-b border-border">
            <div className="flex flex-wrap gap-2 mb-3">
              {article.categories.map((cat, i) => (
                <CategoryBadge
                  key={cat}
                  category={cat}
                  size="sm"
                  asLink
                  {...({ "data-ocid": `article.category.${i + 1}` } as object)}
                />
              ))}
            </div>
            <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-3 leading-tight">
              {article.title}
            </h1>
            {article.summary && (
              <p className="text-lg text-muted-foreground font-serif-body leading-relaxed">
                {article.summary}
              </p>
            )}
            <div className="flex flex-wrap items-center gap-5 mt-4 text-sm text-muted-foreground font-sans">
              {article.author && (
                <span className="flex items-center gap-1.5">
                  <div className="w-6 h-6 rounded-full bg-secondary border border-border flex items-center justify-center">
                    <User className="w-3 h-3" />
                  </div>
                  <span className="font-medium text-foreground">
                    {article.author}
                  </span>
                </span>
              )}
              {article.createdAt > 0n && (
                <span className="flex items-center gap-1">
                  <Calendar className="w-3.5 h-3.5" />
                  {formatDate(article.createdAt)}
                </span>
              )}
              {!article.isPublished && (
                <Badge
                  variant="outline"
                  className="text-amber-600 border-amber-300 bg-amber-50"
                >
                  Draft
                </Badge>
              )}
            </div>
          </div>

          {/* Article body */}
          <div ref={contentRef}>
            <div
              className="article-prose"
              // biome-ignore lint/security/noDangerouslySetInnerHtml: article body is admin-authored HTML, not user input
              dangerouslySetInnerHTML={{ __html: processedBody }}
            />
          </div>

          {/* Tags */}
          {article.tags.length > 0 && (
            <div className="mt-8 pt-6 border-t border-border">
              <div className="flex flex-wrap items-center gap-2">
                <Tag className="w-4 h-4 text-muted-foreground shrink-0" />
                {article.tags.map((tag, i) => (
                  <Link
                    key={tag}
                    to="/search"
                    search={{ q: tag }}
                    data-ocid={`article.tag.${i + 1}`}
                  >
                    <Badge
                      variant="outline"
                      className="font-sans text-xs cursor-pointer hover:border-foreground hover:text-foreground transition-colors"
                    >
                      #{tag}
                    </Badge>
                  </Link>
                ))}
              </div>
            </div>
          )}

          {/* Ad banner */}
          <div
            ref={adRef}
            data-ocid="article.ad_banner"
            className="mt-8 rounded-lg border border-dashed border-border bg-secondary/30 px-6 py-5 text-center"
            aria-label="Advertisement"
          >
            <p className="text-xs uppercase tracking-widest text-muted-foreground font-sans mb-1">
              Advertisement
            </p>
            <p className="font-sans text-sm text-muted-foreground">
              Support Knotixia — explore our sponsors and partners.
            </p>
            <Link
              to="/profile"
              className="inline-block mt-2 text-xs font-sans text-muted-foreground underline underline-offset-2 hover:text-foreground transition-colors"
            >
              Viewing ads earns you rank points
            </Link>
          </div>

          {/* Edit link */}
          <div className="mt-6 pt-4 border-t border-border">
            <Link
              to="/admin/articles/edit/$id"
              params={{ id: article.id.toString() }}
              className="text-sm text-muted-foreground hover:text-foreground transition-colors font-sans underline underline-offset-2"
            >
              Edit this article
            </Link>
          </div>
        </article>

        {/* Table of Contents sidebar */}
        {toc.length > 0 && (
          <aside
            aria-label="Table of contents"
            className="hidden lg:block w-56 shrink-0"
          >
            <div
              data-ocid="article.toc_panel"
              className="sticky top-24 border border-border rounded p-4 bg-card"
            >
              <h2 className="text-xs uppercase tracking-widest text-muted-foreground font-sans font-medium mb-3">
                Contents
              </h2>
              <nav aria-label="Article sections" className="space-y-0.5">
                {toc.map((item) => (
                  <a
                    key={item.id}
                    href={`#${item.id}`}
                    className={`block text-sm font-sans py-1 px-2 rounded transition-colors
                      ${item.level === 3 ? "ml-3 text-xs" : ""}
                      ${
                        activeId === item.id
                          ? "text-foreground bg-secondary font-medium"
                          : "text-muted-foreground hover:text-foreground"
                      }`}
                  >
                    {item.text}
                  </a>
                ))}
              </nav>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
