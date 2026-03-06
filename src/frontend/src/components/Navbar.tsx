import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Link, useNavigate, useRouter } from "@tanstack/react-router";
import { BookOpen, Menu, Search, Settings, X } from "lucide-react";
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
    <header className="sticky top-0 z-50 bg-navy-deep text-parchment shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link
            to="/"
            data-ocid="nav.home_link"
            className="flex items-center gap-2.5 group"
          >
            <div className="w-8 h-8 rounded-sm bg-gold/20 border border-gold/40 flex items-center justify-center">
              <BookOpen className="w-4 h-4 text-gold" />
            </div>
            <span className="font-display text-xl font-bold tracking-wide text-parchment group-hover:text-gold transition-colors">
              Knotixia
            </span>
          </Link>

          {/* Desktop search */}
          <form
            onSubmit={handleSearch}
            className="hidden md:flex flex-1 max-w-lg mx-8"
          >
            <div className="relative w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-parchment/50" />
              <Input
                ref={inputRef}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search the encyclopedia…"
                data-ocid="nav.search_input"
                className="pl-9 bg-white/10 border-white/20 text-parchment placeholder:text-parchment/40 focus:bg-white/15 focus:border-gold/50 focus:ring-gold/30 font-sans text-sm h-9"
              />
            </div>
          </form>

          {/* Desktop nav */}
          <nav className="hidden md:flex items-center gap-1">
            <Link
              to="/"
              data-ocid="nav.home_link"
              className="px-3 py-1.5 text-sm font-sans text-parchment/80 hover:text-gold transition-colors nav-link-hover"
            >
              Home
            </Link>
            <Link
              to="/admin"
              data-ocid="nav.admin_link"
              className="flex items-center gap-1.5 px-3 py-1.5 text-sm font-sans text-parchment/80 hover:text-gold transition-colors"
            >
              <Settings className="w-3.5 h-3.5" />
              Admin
            </Link>
          </nav>

          {/* Mobile menu toggle */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden text-parchment hover:text-gold hover:bg-white/10"
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className="md:hidden bg-navy-deep border-t border-white/10 px-4 py-3 space-y-3">
          <form onSubmit={handleSearch} className="flex gap-2">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-parchment/50" />
              <Input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search…"
                data-ocid="nav.search_input"
                className="pl-9 bg-white/10 border-white/20 text-parchment placeholder:text-parchment/40 focus:border-gold/50 font-sans text-sm h-9"
              />
            </div>
            <Button
              type="submit"
              size="sm"
              className="bg-gold text-navy-deep hover:bg-gold/80 font-sans"
            >
              Search
            </Button>
          </form>
          <div className="flex flex-col gap-1">
            <Link
              to="/"
              className="px-2 py-2 text-parchment/80 hover:text-gold text-sm font-sans"
            >
              Home
            </Link>
            <Link
              to="/admin"
              className="px-2 py-2 text-parchment/80 hover:text-gold text-sm font-sans flex items-center gap-1.5"
            >
              <Settings className="w-3.5 h-3.5" />
              Admin
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
