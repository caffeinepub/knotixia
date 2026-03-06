import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate } from "@tanstack/react-router";
import { ChevronRight, Search } from "lucide-react";
import { useState } from "react";
import ArticleCard from "../components/ArticleCard";
import CategoryBadge from "../components/CategoryBadge";
import SeoHead from "../components/SeoHead";
import {
  useGetAllCategories,
  useGetPublishedArticles,
} from "../hooks/useQueries";

const SITE_URL = "https://knotixia.caffeine.ai";

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Knotixia",
  alternateName: "Knotixia Encyclopedia",
  url: SITE_URL,
  description:
    "Knotixia — The Free Encyclopedia. Explore curated knowledge across science, history, technology, arts, and more.",
  potentialAction: {
    "@type": "SearchAction",
    target: {
      "@type": "EntryPoint",
      urlTemplate: `${SITE_URL}/search?q={search_term_string}`,
    },
    "query-input": "required name=search_term_string",
  },
};

const orgJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: "Knotixia",
  alternateName: "Knotixia Encyclopedia",
  url: SITE_URL,
  logo: `${SITE_URL}/assets/generated/knotixia-logo-transparent.dim_400x100.png`,
  description:
    "Knotixia — The Free Encyclopedia. Explore curated knowledge across science, history, technology, arts, and more.",
  sameAs: [],
};

export default function HomePage() {
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { data: articles, isLoading: articlesLoading } =
    useGetPublishedArticles();
  const { data: categories, isLoading: catsLoading } = useGetAllCategories();

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      navigate({ to: "/search", search: { q: query.trim() } });
    }
  }

  const featured = articles?.slice(0, 3) ?? [];
  const recent = articles?.slice(3, 9) ?? [];

  return (
    <div className="w-full">
      <SeoHead
        description="Knotixia — The Free Encyclopedia. Explore curated knowledge across science, history, technology, arts, and more."
        canonicalPath="/"
        keywords="Knotixia, Knotixia encyclopedia, free encyclopedia, knowledge base, science articles, history articles, technology articles"
        jsonLd={[websiteJsonLd, orgJsonLd]}
      />

      {/* Hero Section */}
      <section
        aria-label="Hero — search the encyclopedia"
        className="bg-background border-b border-border py-16 md:py-24"
      >
        <div className="max-w-3xl mx-auto px-4 sm:px-6 text-center">
          <div className="inline-flex items-center gap-2 border border-border text-muted-foreground rounded-full px-4 py-1.5 mb-6 text-xs font-sans uppercase tracking-widest">
            The Free Encyclopedia
          </div>
          <h1 className="font-display text-4xl sm:text-5xl md:text-6xl font-bold mb-4 text-balance leading-tight text-foreground">
            Knowledge, <span className="text-foreground">Curated</span> &
            Connected
          </h1>
          <p className="text-muted-foreground text-lg mb-10 font-sans leading-relaxed max-w-xl mx-auto">
            Explore a thoughtfully organized encyclopedia of articles across
            science, history, arts, and beyond.
          </p>

          <form
            onSubmit={handleSearch}
            aria-label="Search encyclopedia articles"
            className="flex gap-3 max-w-xl mx-auto"
          >
            <div className="relative flex-1">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <label htmlFor="hero-search" className="sr-only">
                Search articles, topics, people
              </label>
              <Input
                id="hero-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search articles, topics, people…"
                data-ocid="home.search_input"
                className="pl-11 h-12 bg-background border-border text-foreground placeholder:text-muted-foreground focus:border-foreground/30 font-sans text-base"
              />
            </div>
            <Button
              type="submit"
              data-ocid="home.search_button"
              className="h-12 px-6 bg-foreground text-background hover:bg-foreground/85 font-sans font-semibold"
            >
              Search
            </Button>
          </form>

          {/* Quick category links */}
          {!catsLoading && categories && categories.length > 0 && (
            <nav
              aria-label="Browse by category"
              className="mt-6 flex flex-wrap justify-center gap-2"
            >
              {categories.slice(0, 6).map((cat) => (
                <CategoryBadge
                  key={cat.id.toString()}
                  category={cat.name}
                  size="sm"
                  asLink
                />
              ))}
            </nav>
          )}
        </div>
      </section>

      {/* Featured Articles */}
      <section
        aria-labelledby="featured-heading"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14"
      >
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2
              id="featured-heading"
              className="font-display text-2xl font-bold text-foreground"
            >
              Featured Articles
            </h2>
            <p className="text-muted-foreground text-sm font-sans mt-1">
              Explore our top curated knowledge entries
            </p>
          </div>
          <Link
            to="/admin"
            className="text-sm font-sans text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
          >
            All Articles <ChevronRight className="w-4 h-4" />
          </Link>
        </div>

        {articlesLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="rounded-lg overflow-hidden border border-border"
              >
                <Skeleton className="h-52 w-full" />
                <div className="p-5 space-y-3">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-4 w-3/4" />
                </div>
              </div>
            ))}
          </div>
        ) : featured.length === 0 ? (
          <div
            data-ocid="home.articles_list"
            className="text-center py-16 border border-dashed border-border rounded-lg"
          >
            <p className="text-muted-foreground font-sans">
              No articles yet.{" "}
              <Link
                to="/admin/articles/new"
                className="text-foreground underline underline-offset-2"
              >
                Create the first one
              </Link>
            </p>
          </div>
        ) : (
          <div
            data-ocid="home.articles_list"
            className="grid grid-cols-1 md:grid-cols-3 gap-5"
          >
            {featured.map((article, i) => (
              <ArticleCard
                key={article.id.toString()}
                article={article}
                ocid={`home.article.card.${i + 1}`}
                featured
              />
            ))}
          </div>
        )}
      </section>

      {/* Categories + Recent Articles */}
      <section
        aria-label="Browse categories and recent articles"
        className="bg-secondary/40 border-y border-border py-14"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
            {/* Category Browser */}
            <div>
              <h2 className="font-display text-xl font-bold text-foreground mb-4">
                Browse by Category
              </h2>
              {catsLoading ? (
                <div className="space-y-2">
                  {[1, 2, 3, 4].map((i) => (
                    <Skeleton key={i} className="h-10 w-full rounded-lg" />
                  ))}
                </div>
              ) : (
                <div data-ocid="home.categories_list" className="space-y-1.5">
                  {categories && categories.length > 0 ? (
                    categories.map((cat) => (
                      <Link
                        key={cat.id.toString()}
                        to="/category/$slug"
                        params={{ slug: cat.slug }}
                        className="flex items-center justify-between px-3 py-2.5 rounded-lg hover:bg-background border border-transparent hover:border-border transition-all group"
                      >
                        <span className="font-sans text-sm font-medium text-foreground">
                          {cat.name}
                        </span>
                        <ChevronRight className="w-3.5 h-3.5 text-muted-foreground group-hover:text-foreground group-hover:translate-x-0.5 transition-all" />
                      </Link>
                    ))
                  ) : (
                    <p className="text-sm text-muted-foreground font-sans px-2">
                      No categories yet.
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Recent Articles */}
            <div className="lg:col-span-2">
              <h2 className="font-display text-xl font-bold text-foreground mb-4">
                Recent Articles
              </h2>
              {articlesLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3, 4].map((i) => (
                    <div key={i} className="flex gap-3 p-3">
                      <Skeleton className="w-20 h-14 rounded shrink-0" />
                      <div className="flex-1 space-y-2">
                        <Skeleton className="h-3 w-20" />
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-3 w-3/4" />
                      </div>
                    </div>
                  ))}
                </div>
              ) : recent.length > 0 ? (
                <div className="divide-y divide-border">
                  {recent.map((article) => (
                    <ArticleCard
                      key={article.id.toString()}
                      article={article}
                    />
                  ))}
                </div>
              ) : featured.length === 0 ? (
                <div
                  data-ocid="home.articles_list"
                  className="py-8 text-center"
                >
                  <p className="text-muted-foreground text-sm font-sans">
                    No recent articles available.
                  </p>
                </div>
              ) : null}
            </div>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section
        aria-label="Site statistics"
        className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10"
      >
        <div className="grid grid-cols-3 gap-4 text-center">
          {[
            { label: "Articles", value: articles?.length ?? 0 },
            { label: "Categories", value: categories?.length ?? 0 },
            {
              label: "Authors",
              value: [
                ...new Set(
                  articles?.map((a) => a.author).filter(Boolean) ?? [],
                ),
              ].length,
            },
          ].map((stat) => (
            <div key={stat.label} className="py-5 px-4 text-center">
              <div className="font-display text-3xl font-bold text-foreground">
                {stat.value}
              </div>
              <div className="text-sm text-muted-foreground font-sans mt-1">
                {stat.label}
              </div>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
}
