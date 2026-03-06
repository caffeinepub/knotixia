import { Skeleton } from "@/components/ui/skeleton";
import { Link, useParams } from "@tanstack/react-router";
import { ArrowLeft, ChevronRight } from "lucide-react";
import ArticleCard from "../components/ArticleCard";
import SeoHead from "../components/SeoHead";
import {
  useGetAllCategories,
  useGetArticlesByCategory,
} from "../hooks/useQueries";

export default function CategoryPage() {
  const { slug } = useParams({ from: "/category/$slug" });
  const { data: categories } = useGetAllCategories();

  // Convert slug back to category name
  const category = categories?.find(
    (c) =>
      c.slug === slug || c.name.toLowerCase().replace(/\s+/g, "-") === slug,
  );
  const categoryName = category?.name ?? slug.replace(/-/g, " ");

  const { data: articles, isLoading } = useGetArticlesByCategory(categoryName);

  const publishedArticles = articles?.filter((a) => a.isPublished) ?? [];

  const displayName =
    categoryName.charAt(0).toUpperCase() + categoryName.slice(1);

  const SITE_URL = "https://knotixia.caffeine.ai";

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
      {
        "@type": "ListItem",
        position: 2,
        name: displayName,
        item: `${SITE_URL}/category/${slug}`,
      },
    ],
  };

  const collectionPageJsonLd = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: `${displayName} Articles — Knotixia`,
    description: `Browse all ${displayName} articles on Knotixia — a curated free encyclopedia.`,
    url: `${SITE_URL}/category/${slug}`,
    isPartOf: {
      "@type": "WebSite",
      name: "Knotixia",
      url: SITE_URL,
    },
    inLanguage: "en",
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <SeoHead
        title={`${displayName} Articles`}
        description={`Browse all ${displayName} articles on Knotixia — a curated free encyclopedia. ${publishedArticles.length} articles available.`}
        canonicalPath={`/category/${slug}`}
        keywords={`${displayName}, encyclopedia, articles, knowledge, Knotixia`}
        jsonLd={[breadcrumbJsonLd, collectionPageJsonLd]}
      />

      {/* Breadcrumb */}
      <nav className="flex items-center gap-1.5 text-sm text-muted-foreground font-sans mb-8">
        <Link to="/" className="hover:text-foreground transition-colors">
          Home
        </Link>
        <ChevronRight className="w-3.5 h-3.5" />
        <span className="text-foreground capitalize">{categoryName}</span>
      </nav>

      {/* Header */}
      <div className="mb-10 pb-8 border-b border-border">
        <h1 className="font-display text-3xl md:text-4xl font-bold text-foreground mb-2 capitalize">
          {categoryName}
        </h1>
        <p className="text-muted-foreground font-sans">
          {isLoading
            ? "Loading articles…"
            : `${publishedArticles.length} article${publishedArticles.length !== 1 ? "s" : ""} in this category`}
        </p>
      </div>

      {/* Articles grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="rounded-lg overflow-hidden border border-border"
            >
              <Skeleton className="h-48 w-full" />
              <div className="p-5 space-y-3">
                <Skeleton className="h-4 w-20" />
                <Skeleton className="h-5 w-full" />
                <Skeleton className="h-4 w-2/3" />
              </div>
            </div>
          ))}
        </div>
      ) : publishedArticles.length === 0 ? (
        <div className="text-center py-20 border border-dashed border-border rounded-lg">
          <p className="text-muted-foreground font-sans mb-4">
            No articles in this category yet.
          </p>
          <Link
            to="/admin/articles/new"
            className="text-foreground underline underline-offset-2 hover:text-muted-foreground font-sans text-sm"
          >
            Create the first article
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {publishedArticles.map((article, i) => (
            <ArticleCard
              key={article.id.toString()}
              article={article}
              ocid={`category.article.card.${i + 1}`}
              featured
            />
          ))}
        </div>
      )}

      <div className="mt-10">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors font-sans text-sm"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Home
        </Link>
      </div>
    </div>
  );
}
