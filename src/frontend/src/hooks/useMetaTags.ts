import { useEffect } from "react";

const SITE_NAME = "Knotixia";
const SITE_URL = "https://knotixia.caffeine.ai";
const DEFAULT_OG_IMAGE = `${SITE_URL}/assets/generated/hero-pattern.dim_1600x600.jpg`;
const DEFAULT_DESCRIPTION =
  "Knotixia — The Free Encyclopedia. Explore curated knowledge across science, history, technology, arts, and more.";

interface MetaTagsOptions {
  title?: string;
  description?: string;
  ogImage?: string;
  canonicalPath?: string;
  noindex?: boolean;
  ogType?: "website" | "article";
  publishedTime?: string;
  author?: string;
  keywords?: string;
  jsonLd?: object | object[];
}

function setMeta(name: string, content: string, property = false) {
  const attr = property ? "property" : "name";
  let el = document.querySelector<HTMLMetaElement>(`meta[${attr}="${name}"]`);
  if (!el) {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    document.head.appendChild(el);
  }
  el.setAttribute("content", content);
}

function setLink(rel: string, href: string) {
  let el = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (!el) {
    el = document.createElement("link");
    el.setAttribute("rel", rel);
    document.head.appendChild(el);
  }
  el.setAttribute("href", href);
}

function removeLink(rel: string) {
  const el = document.querySelector<HTMLLinkElement>(`link[rel="${rel}"]`);
  if (el) el.remove();
}

function setJsonLd(id: string, data: object) {
  let el = document.querySelector<HTMLScriptElement>(
    `script[data-jsonld="${id}"]`,
  );
  if (!el) {
    el = document.createElement("script");
    el.setAttribute("type", "application/ld+json");
    el.setAttribute("data-jsonld", id);
    document.head.appendChild(el);
  }
  el.textContent = JSON.stringify(data);
}

function removeJsonLd(id: string) {
  const el = document.querySelector<HTMLScriptElement>(
    `script[data-jsonld="${id}"]`,
  );
  if (el) el.remove();
}

export function useMetaTags(opts: MetaTagsOptions = {}) {
  const {
    title,
    description,
    ogImage,
    canonicalPath,
    noindex = false,
    ogType = "website",
    publishedTime,
    author,
    keywords,
    jsonLd,
  } = opts;

  useEffect(() => {
    const fullTitle = title
      ? `${title} | ${SITE_NAME}`
      : `${SITE_NAME} — The Free Encyclopedia`;
    const metaDesc = description ?? DEFAULT_DESCRIPTION;
    const ogImageUrl = ogImage
      ? ogImage.startsWith("http")
        ? ogImage
        : `${SITE_URL}${ogImage}`
      : DEFAULT_OG_IMAGE;
    const canonicalUrl = canonicalPath
      ? `${SITE_URL}${canonicalPath}`
      : undefined;

    // Title
    document.title = fullTitle;

    // Basic meta
    setMeta("description", metaDesc);
    if (keywords) setMeta("keywords", keywords);
    if (author) setMeta("author", author);
    setMeta(
      "robots",
      noindex
        ? "noindex, nofollow"
        : "index, follow, max-snippet:-1, max-image-preview:large, max-video-preview:-1",
    );

    // Brand signals
    setMeta("application-name", SITE_NAME);
    setMeta("brand", SITE_NAME);

    // Canonical
    if (canonicalUrl) {
      setLink("canonical", canonicalUrl);
    } else {
      removeLink("canonical");
    }

    // Open Graph
    setMeta("og:title", fullTitle, true);
    setMeta("og:description", metaDesc, true);
    setMeta("og:type", ogType, true);
    setMeta("og:site_name", SITE_NAME, true);
    setMeta("og:image", ogImageUrl, true);
    setMeta("og:image:alt", title ?? SITE_NAME, true);
    if (canonicalUrl) {
      setMeta("og:url", canonicalUrl, true);
    }
    if (publishedTime) {
      setMeta("article:published_time", publishedTime, true);
    }
    if (author) {
      setMeta("article:author", author, true);
    }

    // Twitter
    setMeta("twitter:card", "summary_large_image");
    setMeta("twitter:title", fullTitle);
    setMeta("twitter:description", metaDesc);
    setMeta("twitter:image", ogImageUrl);

    // JSON-LD
    if (jsonLd) {
      const schemas = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
      schemas.forEach((schema, i) => {
        setJsonLd(`schema-${i}`, schema);
      });
    }

    return () => {
      // Clean up JSON-LD on unmount
      if (jsonLd) {
        const schemas = Array.isArray(jsonLd) ? jsonLd : [jsonLd];
        schemas.forEach((_, i) => {
          removeJsonLd(`schema-${i}`);
        });
      }
    };
  }, [
    title,
    description,
    ogImage,
    canonicalPath,
    noindex,
    ogType,
    publishedTime,
    author,
    keywords,
    jsonLd,
  ]);
}
