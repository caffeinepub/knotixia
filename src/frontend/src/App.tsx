import { Toaster } from "@/components/ui/sonner";
import { RouterProvider, createRouter } from "@tanstack/react-router";
import { Outlet, createRootRoute, createRoute } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { useActor } from "./hooks/useActor";
import { seedArticles, seedCategories } from "./lib/seedData";

import Footer from "./components/Footer";
import Navbar from "./components/Navbar";
import AdminDashboard from "./pages/AdminDashboard";
import ArticleEditorPage from "./pages/ArticleEditorPage";
import ArticlePage from "./pages/ArticlePage";
import CategoryManagerPage from "./pages/CategoryManagerPage";
import CategoryPage from "./pages/CategoryPage";
// Pages
import HomePage from "./pages/HomePage";
import ProfilePage from "./pages/ProfilePage";
import SearchPage from "./pages/SearchPage";

// Root layout component
function RootLayout() {
  const { actor } = useActor();
  const seeding = useRef(false);

  useEffect(() => {
    if (!actor || seeding.current) return;
    // Use a versioned key so new articles are seeded even if old key exists
    const key = "knotixia_seed_v2";
    if (localStorage.getItem(key)) return;
    seeding.current = true;

    (async () => {
      try {
        // Seed categories first
        for (const cat of seedCategories) {
          try {
            await actor.createCategory(cat.name, cat.slug);
          } catch {
            // category may already exist — ignore
          }
        }
        // Seed articles
        const now = BigInt(Date.now());
        for (const art of seedArticles) {
          try {
            await actor.createArticle(
              art.title,
              art.slug,
              art.summary,
              art.body,
              art.categories,
              art.tags,
              art.coverImageUrl,
              art.author,
              art.isPublished,
              now,
            );
          } catch {
            // article may already exist — ignore
          }
        }
        localStorage.setItem(key, "true");
      } catch {
        seeding.current = false;
      }
    })();
  }, [actor]);

  return (
    <div className="min-h-screen flex flex-col bg-background">
      <Navbar />
      <main id="main-content" className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <Toaster richColors position="bottom-right" />
    </div>
  );
}

// Route definitions
const rootRoute = createRootRoute({
  component: RootLayout,
});

const homeRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/",
  component: HomePage,
});

const articleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/article/$slug",
  component: ArticlePage,
});

const categoryRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/category/$slug",
  component: CategoryPage,
});

const searchRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/search",
  component: SearchPage,
  validateSearch: (search: Record<string, unknown>) => ({
    q: (search.q as string) ?? "",
  }),
});

const adminRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin",
  component: AdminDashboard,
});

const newArticleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/articles/new",
  component: ArticleEditorPage,
});

const editArticleRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/articles/edit/$id",
  component: ArticleEditorPage,
});

const categoryManagerRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/admin/categories",
  component: CategoryManagerPage,
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: "/profile",
  component: ProfilePage,
});

const routeTree = rootRoute.addChildren([
  homeRoute,
  articleRoute,
  categoryRoute,
  searchRoute,
  adminRoute,
  newArticleRoute,
  editArticleRoute,
  categoryManagerRoute,
  profileRoute,
]);

const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
  interface Register {
    router: typeof router;
  }
}

export default function App() {
  return <RouterProvider router={router} />;
}
