import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  BookOpen,
  Edit2,
  Eye,
  EyeOff,
  Loader2,
  Plus,
  Settings,
  Tag,
  Trash2,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import SeoHead from "../components/SeoHead";
import {
  useDeleteArticle,
  useGetAllArticles,
  useTogglePublishArticle,
} from "../hooks/useQueries";
import type { Article } from "../hooks/useQueries";

function formatDate(ts: bigint): string {
  const ms = Number(ts);
  if (ms === 0) return "—";
  return new Date(ms).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });
}

function ArticleRow({
  article,
  index,
  onDelete,
  onToggle,
  isDeleting,
  isToggling,
}: {
  article: Article;
  index: number;
  onDelete: (id: bigint) => void;
  onToggle: (id: bigint) => void;
  isDeleting: boolean;
  isToggling: boolean;
}) {
  return (
    <tr
      className="border-b border-border hover:bg-secondary/30 transition-colors"
      data-ocid={`admin.article.row.${index}`}
    >
      <td className="py-3 px-4">
        <div>
          <Link
            to="/article/$slug"
            params={{ slug: article.slug }}
            className="font-sans font-medium text-foreground hover:text-muted-foreground transition-colors line-clamp-1"
          >
            {article.title}
          </Link>
          <div className="text-xs text-muted-foreground font-sans mt-0.5 line-clamp-1">
            {article.summary}
          </div>
        </div>
      </td>
      <td className="py-3 px-4 hidden sm:table-cell">
        <span className="text-xs text-muted-foreground font-sans">
          {article.author || "—"}
        </span>
      </td>
      <td className="py-3 px-4 hidden md:table-cell">
        <div className="flex flex-wrap gap-1">
          {article.categories.slice(0, 2).map((cat) => (
            <span
              key={cat}
              className="text-xs bg-secondary text-secondary-foreground px-1.5 py-0.5 rounded font-sans"
            >
              {cat}
            </span>
          ))}
        </div>
      </td>
      <td className="py-3 px-4 hidden lg:table-cell">
        <span className="text-xs text-muted-foreground font-sans">
          {formatDate(article.updatedAt || article.createdAt)}
        </span>
      </td>
      <td className="py-3 px-4">
        <Badge
          variant={article.isPublished ? "default" : "outline"}
          className={`text-xs font-sans ${
            article.isPublished
              ? "bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300"
              : "text-amber-600 border-amber-300 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400"
          }`}
        >
          {article.isPublished ? "Published" : "Draft"}
        </Badge>
      </td>
      <td className="py-3 px-4">
        <div className="flex items-center gap-1.5">
          <Button
            variant="ghost"
            size="icon"
            className="h-7 w-7 hover:text-foreground"
            onClick={() => onToggle(article.id)}
            disabled={isToggling}
            data-ocid={`admin.article.toggle.${index}`}
            title={article.isPublished ? "Unpublish" : "Publish"}
          >
            {isToggling ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : article.isPublished ? (
              <EyeOff className="w-3.5 h-3.5" />
            ) : (
              <Eye className="w-3.5 h-3.5" />
            )}
          </Button>
          <Link
            to="/admin/articles/edit/$id"
            params={{ id: article.id.toString() }}
          >
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 hover:text-blue-500"
              data-ocid={`admin.article.edit_button.${index}`}
            >
              <Edit2 className="w-3.5 h-3.5" />
            </Button>
          </Link>
          <AlertDialog>
            <AlertDialogTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="h-7 w-7 hover:text-destructive"
                data-ocid={`admin.article.delete_button.${index}`}
              >
                <Trash2 className="w-3.5 h-3.5" />
              </Button>
            </AlertDialogTrigger>
            <AlertDialogContent data-ocid="admin.delete.dialog">
              <AlertDialogHeader>
                <AlertDialogTitle className="font-display">
                  Delete Article?
                </AlertDialogTitle>
                <AlertDialogDescription className="font-sans">
                  This will permanently delete "{article.title}". This action
                  cannot be undone.
                </AlertDialogDescription>
              </AlertDialogHeader>
              <AlertDialogFooter>
                <AlertDialogCancel
                  className="font-sans"
                  data-ocid="admin.delete.cancel_button"
                >
                  Cancel
                </AlertDialogCancel>
                <AlertDialogAction
                  onClick={() => onDelete(article.id)}
                  className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-sans"
                  data-ocid="admin.delete.confirm_button"
                >
                  {isDeleting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    "Delete"
                  )}
                </AlertDialogAction>
              </AlertDialogFooter>
            </AlertDialogContent>
          </AlertDialog>
        </div>
      </td>
    </tr>
  );
}

export default function AdminDashboard() {
  const { data: articles, isLoading } = useGetAllArticles();
  const deleteMutation = useDeleteArticle();
  const toggleMutation = useTogglePublishArticle();
  const [deletingId, setDeletingId] = useState<bigint | null>(null);
  const [togglingId, setTogglingId] = useState<bigint | null>(null);

  async function handleDelete(id: bigint) {
    setDeletingId(id);
    deleteMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Article deleted");
        setDeletingId(null);
      },
      onError: () => {
        toast.error("Failed to delete article");
        setDeletingId(null);
      },
    });
  }

  async function handleToggle(id: bigint) {
    setTogglingId(id);
    toggleMutation.mutate(id, {
      onSuccess: (updated) => {
        toast.success(
          updated.isPublished ? "Article published" : "Article unpublished",
        );
        setTogglingId(null);
      },
      onError: () => {
        toast.error("Failed to update article");
        setTogglingId(null);
      },
    });
  }

  const published = articles?.filter((a) => a.isPublished).length ?? 0;
  const drafts = (articles?.length ?? 0) - published;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <SeoHead title="Admin Dashboard" noindex={true} />
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground font-sans text-sm mt-1">
            Manage articles, drafts, and categories
          </p>
        </div>
        <div className="flex gap-2">
          <Link to="/admin/categories">
            <Button
              variant="outline"
              className="font-sans gap-2 border-border hover:border-foreground hover:text-foreground"
            >
              <Tag className="w-4 h-4" />
              Categories
            </Button>
          </Link>
          <Link to="/admin/articles/new">
            <Button
              className="font-sans gap-2 bg-foreground text-background hover:bg-foreground/85"
              data-ocid="admin.create_article_button"
            >
              <Plus className="w-4 h-4" />
              New Article
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4 mb-8">
        {[
          {
            icon: BookOpen,
            label: "Total Articles",
            value: articles?.length ?? 0,
            color: "text-foreground",
          },
          {
            icon: Eye,
            label: "Published",
            value: published,
            color: "text-emerald-600",
          },
          {
            icon: EyeOff,
            label: "Drafts",
            value: drafts,
            color: "text-amber-600",
          },
        ].map((stat) => (
          <div
            key={stat.label}
            className="border border-border rounded-lg p-4 bg-card"
          >
            <div className="flex items-center gap-2 mb-1">
              <stat.icon className={`w-4 h-4 ${stat.color}`} />
              <span className="text-xs text-muted-foreground font-sans uppercase tracking-wide">
                {stat.label}
              </span>
            </div>
            <div className={`font-display text-2xl font-bold ${stat.color}`}>
              {isLoading ? <Skeleton className="h-7 w-8" /> : stat.value}
            </div>
          </div>
        ))}
      </div>

      {/* Articles table */}
      <div className="border border-border rounded-lg overflow-hidden bg-card">
        <div className="px-5 py-3.5 border-b border-border flex items-center justify-between">
          <h2 className="font-sans font-semibold text-sm text-foreground">
            All Articles
          </h2>
        </div>

        {isLoading ? (
          <div className="p-5 space-y-3" data-ocid="admin.articles_table">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex gap-4 items-center">
                <Skeleton className="h-10 flex-1" />
                <Skeleton className="h-6 w-16" />
                <Skeleton className="h-7 w-20" />
              </div>
            ))}
          </div>
        ) : !articles || articles.length === 0 ? (
          <div data-ocid="admin.articles_table" className="py-16 text-center">
            <BookOpen className="w-10 h-10 text-muted-foreground/30 mx-auto mb-3" />
            <p className="text-muted-foreground font-sans text-sm">
              No articles yet.
            </p>
            <Link to="/admin/articles/new" className="mt-2 inline-block">
              <Button
                size="sm"
                className="mt-2 bg-foreground text-background hover:bg-foreground/85 font-sans"
              >
                Create your first article
              </Button>
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full" data-ocid="admin.articles_table">
              <thead>
                <tr className="border-b border-border bg-secondary/30">
                  <th className="py-2.5 px-4 text-left text-xs font-sans font-semibold text-muted-foreground uppercase tracking-wide">
                    Title
                  </th>
                  <th className="py-2.5 px-4 text-left text-xs font-sans font-semibold text-muted-foreground uppercase tracking-wide hidden sm:table-cell">
                    Author
                  </th>
                  <th className="py-2.5 px-4 text-left text-xs font-sans font-semibold text-muted-foreground uppercase tracking-wide hidden md:table-cell">
                    Categories
                  </th>
                  <th className="py-2.5 px-4 text-left text-xs font-sans font-semibold text-muted-foreground uppercase tracking-wide hidden lg:table-cell">
                    Updated
                  </th>
                  <th className="py-2.5 px-4 text-left text-xs font-sans font-semibold text-muted-foreground uppercase tracking-wide">
                    Status
                  </th>
                  <th className="py-2.5 px-4 text-left text-xs font-sans font-semibold text-muted-foreground uppercase tracking-wide">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {articles.map((article, i) => (
                  <ArticleRow
                    key={article.id.toString()}
                    article={article}
                    index={i + 1}
                    onDelete={handleDelete}
                    onToggle={handleToggle}
                    isDeleting={deletingId === article.id}
                    isToggling={togglingId === article.id}
                  />
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
