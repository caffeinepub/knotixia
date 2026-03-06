import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { Menu, Search, Settings, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";

export default function Navbar() {
  const [query, setQuery] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);

  // Close menu on route change
  useEffect(() => {
    const unsub = router.subscribe("onResolved", () => setMenuOpen(false));
    return unsub;
  }, [router]);

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    if (query.trim()) {
      navigate({ to: "/search", search: { q: query.trim() } });
      setQuery("");
    }
  }

  return (
    <header className="sticky top-0 z-50 bg-background text-foreground border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            data-ocid="nav.home_link"
            aria-label="Knotixia — Home"
            className="flex items-center"
          >
            <img
              src="/assets/generated/knotixia-logo-transparent.dim_400x100.png"
              alt="Knotixia"
              width={160}
              height={40}
              className="h-9 w-auto object-contain"
              loading="eager"
              fetchPriority="high"
            />
          </Link>

          {/* Desktop search */}
          <form
            onSubmit={handleSearch}
            aria-label="Search the encyclopedia"
            className="hidden md:flex flex-1 max-w-lg mx-8"
          >
            <div className="relative w-full">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
                aria-hidden="true"
              />
              <label htmlFor="nav-search" className="sr-only">
                Search articles
              </label>
              <Input
                id="nav-search"
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search the encyclopedia…"
                data-ocid="nav.search_input"
                className="pl-9 bg-background border-border text-foreground placeholder:text-muted-foreground focus:border-foreground/30 font-sans text-sm h-9"
              />
            </div>
          </form>

          {/* Desktop nav */}
          <nav
            aria-label="Main navigation"
            className="hidden md:flex items-center gap-1"
          >
            <Link
              to="/"
              data-ocid="nav.home_tab"
              className="px-3 py-1.5 text-sm font-sans text-muted-foreground hover:text-foreground transition-colors"
            >
              Home
            </Link>
            <Link
              to="/admin"
              data-ocid="nav.admin_link"
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-sans text-muted-foreground hover:text-foreground transition-colors"
            >
              <Settings className="w-3.5 h-3.5" aria-hidden="true" />
              Admin
            </Link>
          </nav>

          {/* Mobile menu toggle */}
          <Button
            variant="ghost"
            size="icon"
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            aria-controls="mobile-menu"
            data-ocid="nav.menu_toggle"
            className="md:hidden text-foreground hover:text-foreground hover:bg-secondary"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? (
              <X className="w-5 h-5" aria-hidden="true" />
            ) : (
              <Menu className="w-5 h-5" aria-hidden="true" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <nav
          id="mobile-menu"
          aria-label="Mobile navigation"
          className="md:hidden bg-background border-t border-border px-4 py-3 space-y-3"
        >
          <form
            onSubmit={handleSearch}
            aria-label="Search the encyclopedia"
            className="flex gap-2"
          >
            <div className="relative flex-1">
              <Search
                className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
                aria-hidden="true"
              />
              <label htmlFor="mobile-search" className="sr-only">
                Search articles
              </label>
              <Input
                id="mobile-search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search…"
                data-ocid="nav.search_input"
                className="pl-9 bg-background border-border text-foreground placeholder:text-muted-foreground focus:border-foreground/30 font-sans text-sm h-9"
              />
            </div>
            <Button
              type="submit"
              size="sm"
              className="bg-foreground text-background hover:bg-foreground/85 font-sans"
            >
              Search
            </Button>
          </form>
          <div className="flex flex-col gap-1">
            <Link
              to="/"
              className="px-2 py-2 text-muted-foreground hover:text-foreground text-sm font-sans"
            >
              Home
            </Link>
            <Link
              to="/admin"
              className="px-2 py-2 text-muted-foreground hover:text-foreground text-sm font-sans flex items-center gap-1.5"
            >
              <Settings className="w-3.5 h-3.5" aria-hidden="true" />
              Admin
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
