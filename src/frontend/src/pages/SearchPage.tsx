import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { ArrowLeft, Loader2, Search } from "lucide-react";
import { useEffect, useState } from "react";
import ArticleCard from "../components/ArticleCard";
import SeoHead from "../components/SeoHead";
import { useSearchArticles } from "../hooks/useQueries";

export default function SearchPage() {
  const { q } = useSearch({ from: "/search" });
  const navigate = useNavigate();
  const [inputVal, setInputVal] = useState(q ?? "");
  const [debouncedQuery, setDebouncedQuery] = useState(q ?? "");

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => {
      setDebouncedQuery(inputVal);
    }, 350);
    return () => clearTimeout(t);
  }, [inputVal]);

  // Sync URL with debounced query
  useEffect(() => {
    if (debouncedQuery !== q) {
      navigate({
        to: "/search",
        search: { q: debouncedQuery },
        replace: true,
      });
    }
  }, [debouncedQuery, q, navigate]);

  const {
    data: results,
    isLoading,
    isFetching,
  } = useSearchArticles(debouncedQuery);

  const publishedResults = results?.filter((a) => a.isPublished) ?? [];

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <SeoHead
        title={debouncedQuery.trim() ? `Search: ${debouncedQuery}` : "Search"}
        description={
          debouncedQuery.trim()
            ? `Search results for "${debouncedQuery}" on Knotixia — the free encyclopedia.`
            : "Search thousands of articles on Knotixia — the free encyclopedia."
        }
        noindex={true}
      />

      <Link
        to="/"
        className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors font-sans text-sm mb-6"
      >
        <ArrowLeft className="w-4 h-4" />
        Home
      </Link>

      <div className="mb-8">
        <h1 className="font-display text-3xl font-bold text-foreground mb-6">
          Search Knotixia
        </h1>
        <form onSubmit={handleSubmit} className="flex gap-3 max-w-xl">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
            <Input
              value={inputVal}
              onChange={(e) => setInputVal(e.target.value)}
              placeholder="Search articles…"
              data-ocid="search.search_input"
              className="pl-10 h-11 font-sans"
              autoFocus
            />
          </div>
          <Button
            type="submit"
            className="h-11 bg-foreground text-background hover:bg-foreground/85 font-sans"
          >
            Search
          </Button>
        </form>
      </div>

      {/* Results */}
      {debouncedQuery.trim() ? (
        <>
          <div className="flex items-center gap-2 mb-5">
            <h2 className="font-sans text-sm text-muted-foreground">
              {isLoading || isFetching ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  Searching…
                </span>
              ) : (
                <span>
                  <strong className="text-foreground">
                    {publishedResults.length}
                  </strong>{" "}
                  result{publishedResults.length !== 1 ? "s" : ""} for "
                  {debouncedQuery}"
                </span>
              )}
            </h2>
          </div>

          {isLoading ? (
            <div className="space-y-3" data-ocid="search.results_list">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="flex gap-3 p-4 border border-border rounded-lg"
                >
                  <Skeleton className="w-20 h-14 rounded shrink-0" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-3 w-20" />
                    <Skeleton className="h-5 w-full" />
                    <Skeleton className="h-3 w-2/3" />
                  </div>
                </div>
              ))}
            </div>
          ) : publishedResults.length === 0 ? (
            <div
              data-ocid="search.results_list"
              className="text-center py-16 border border-dashed border-border rounded-lg"
            >
              <p className="text-muted-foreground font-sans">
                No articles found for "{debouncedQuery}".
              </p>
              <p className="text-muted-foreground text-sm font-sans mt-1">
                Try different keywords or{" "}
                <Link
                  to="/"
                  className="text-foreground underline underline-offset-2 hover:text-muted-foreground"
                >
                  browse the homepage
                </Link>
                .
              </p>
            </div>
          ) : (
            <div
              data-ocid="search.results_list"
              className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
            >
              {publishedResults.map((article, i) => (
                <ArticleCard
                  key={article.id.toString()}
                  article={article}
                  ocid={`search.result.item.${i + 1}`}
                  featured
                />
              ))}
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-20">
          <Search className="w-12 h-12 text-muted-foreground/30 mx-auto mb-4" />
          <p className="text-muted-foreground font-sans">
            Start typing to search the encyclopedia.
          </p>
        </div>
      )}
    </div>
  );
}
