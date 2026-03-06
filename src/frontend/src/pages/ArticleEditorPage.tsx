import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Link,
  useNavigate,
  useParams,
  useRouterState,
} from "@tanstack/react-router";
import { ArrowLeft, Eye, EyeOff, Loader2, Save } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";
import SeoHead from "../components/SeoHead";
import {
  useCreateArticle,
  useGetAllArticles,
  useUpdateArticle,
} from "../hooks/useQueries";

type EditorMode = "edit" | "preview";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

export default function ArticleEditorPage() {
  // Get id from params if on edit route
  const routerState = useRouterState();
  const currentPath = routerState.location.pathname;
  const isEditRoute = currentPath.includes("/admin/articles/edit/");

  // Only call useParams when on the edit route
  const params = useParams({ strict: false });
  const rawId = isEditRoute ? (params as { id?: string }).id : undefined;
  const articleId: bigint | null = rawId ? BigInt(rawId) : null;

  const isEditing = isEditRoute && articleId !== null;
  const navigate = useNavigate();
  const { data: allArticles, isLoading: loadingArticles } = useGetAllArticles();
  const createMutation = useCreateArticle();
  const updateMutation = useUpdateArticle();

  const existingArticle = isEditing
    ? allArticles?.find((a) => a.id === articleId)
    : null;

  const [mode, setMode] = useState<EditorMode>("edit");
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [body, setBody] = useState("");
  const [categoriesStr, setCategoriesStr] = useState("");
  const [tagsStr, setTagsStr] = useState("");
  const [coverImageUrl, setCoverImageUrl] = useState("");
  const [author, setAuthor] = useState("");
  const [isPublished, setIsPublished] = useState(false);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  // Populate form when editing
  useEffect(() => {
    if (existingArticle) {
      setTitle(existingArticle.title);
      setSlug(existingArticle.slug);
      setSummary(existingArticle.summary);
      setBody(existingArticle.body);
      setCategoriesStr(existingArticle.categories.join(", "));
      setTagsStr(existingArticle.tags.join(", "));
      setCoverImageUrl(existingArticle.coverImageUrl);
      setAuthor(existingArticle.author);
      setIsPublished(existingArticle.isPublished);
      setSlugManuallyEdited(true);
    }
  }, [existingArticle]);

  // Auto-generate slug from title
  function handleTitleChange(val: string) {
    setTitle(val);
    if (!slugManuallyEdited) {
      setSlug(slugify(val));
    }
  }

  function handleSlugChange(val: string) {
    setSlug(val);
    setSlugManuallyEdited(true);
  }

  function parseCommaList(str: string): string[] {
    return str
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);
  }

  const isPending = createMutation.isPending || updateMutation.isPending;

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!title.trim() || !slug.trim()) {
      toast.error("Title and slug are required");
      return;
    }

    const data = {
      title: title.trim(),
      slug: slugify(slug.trim()),
      summary: summary.trim(),
      body: body.trim(),
      categories: parseCommaList(categoriesStr),
      tags: parseCommaList(tagsStr),
      coverImageUrl: coverImageUrl.trim(),
      author: author.trim(),
      isPublished,
    };

    if (isEditing && articleId !== null) {
      updateMutation.mutate(
        { id: articleId, ...data },
        {
          onSuccess: (updated) => {
            toast.success("Article updated!");
            navigate({ to: "/article/$slug", params: { slug: updated.slug } });
          },
          onError: () => toast.error("Failed to update article"),
        },
      );
    } else {
      createMutation.mutate(data, {
        onSuccess: (created) => {
          toast.success("Article created!");
          navigate({ to: "/article/$slug", params: { slug: created.slug } });
        },
        onError: () => toast.error("Failed to create article"),
      });
    }
  }

  if (isEditing && loadingArticles) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-4">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-12 w-full" />
        <Skeleton className="h-32 w-full" />
        <Skeleton className="h-64 w-full" />
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <SeoHead
        title={isEditing ? "Edit Article" : "New Article"}
        noindex={true}
      />
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link to="/admin">
          <Button
            variant="ghost"
            size="icon"
            className="shrink-0"
            data-ocid="article_editor.cancel_button"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            {isEditing ? "Edit Article" : "New Article"}
          </h1>
          <p className="text-muted-foreground text-sm font-sans">
            {isEditing
              ? "Update the article details below"
              : "Fill in the details to create a new article"}
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* Title */}
        <div className="space-y-1.5">
          <Label htmlFor="title" className="font-sans font-medium text-sm">
            Title <span className="text-destructive">*</span>
          </Label>
          <Input
            id="title"
            value={title}
            onChange={(e) => handleTitleChange(e.target.value)}
            placeholder="The Byzantine Empire: A Complete History"
            data-ocid="article_editor.title_input"
            className="font-sans h-11"
            required
          />
        </div>

        {/* Slug */}
        <div className="space-y-1.5">
          <Label htmlFor="slug" className="font-sans font-medium text-sm">
            Slug <span className="text-destructive">*</span>
          </Label>
          <Input
            id="slug"
            value={slug}
            onChange={(e) => handleSlugChange(e.target.value)}
            placeholder="the-byzantine-empire"
            data-ocid="article_editor.slug_input"
            className="font-sans h-11 font-mono text-sm"
            required
          />
          <p className="text-xs text-muted-foreground font-sans">
            URL path: /article/{slug || "your-slug"}
          </p>
        </div>

        {/* Author */}
        <div className="space-y-1.5">
          <Label htmlFor="author" className="font-sans font-medium text-sm">
            Author
          </Label>
          <Input
            id="author"
            value={author}
            onChange={(e) => setAuthor(e.target.value)}
            placeholder="Dr. Elena Marchetti"
            data-ocid="article_editor.author_input"
            className="font-sans h-11"
          />
        </div>

        {/* Summary */}
        <div className="space-y-1.5">
          <Label htmlFor="summary" className="font-sans font-medium text-sm">
            Summary
          </Label>
          <Textarea
            id="summary"
            value={summary}
            onChange={(e) => setSummary(e.target.value)}
            placeholder="A concise summary of the article (shown in cards and search results)…"
            data-ocid="article_editor.summary_textarea"
            className="font-sans resize-none h-20"
          />
        </div>

        {/* Cover Image URL */}
        <div className="space-y-1.5">
          <Label
            htmlFor="coverImageUrl"
            className="font-sans font-medium text-sm"
          >
            Cover Image URL
          </Label>
          <Input
            id="coverImageUrl"
            value={coverImageUrl}
            onChange={(e) => setCoverImageUrl(e.target.value)}
            placeholder="https://example.com/image.jpg"
            className="font-sans h-11"
          />
          {coverImageUrl && (
            <div className="mt-2 h-32 rounded overflow-hidden border border-border">
              <img
                src={coverImageUrl}
                alt="Cover preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
          )}
        </div>

        {/* Categories & Tags */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1.5">
            <Label
              htmlFor="categories"
              className="font-sans font-medium text-sm"
            >
              Categories
            </Label>
            <Input
              id="categories"
              value={categoriesStr}
              onChange={(e) => setCategoriesStr(e.target.value)}
              placeholder="History, Ancient Rome"
              data-ocid="article_editor.categories_input"
              className="font-sans h-11"
            />
            <p className="text-xs text-muted-foreground font-sans">
              Comma-separated list
            </p>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="tags" className="font-sans font-medium text-sm">
              Tags
            </Label>
            <Input
              id="tags"
              value={tagsStr}
              onChange={(e) => setTagsStr(e.target.value)}
              placeholder="empire, byzantine, medieval"
              data-ocid="article_editor.tags_input"
              className="font-sans h-11"
            />
            <p className="text-xs text-muted-foreground font-sans">
              Comma-separated list
            </p>
          </div>
        </div>

        <Separator />

        {/* Body Editor */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label className="font-sans font-medium text-sm">
              Article Body (HTML)
            </Label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setMode(mode === "edit" ? "preview" : "edit")}
              data-ocid="article_editor.preview_toggle"
              className="font-sans gap-1.5 text-xs h-8"
            >
              {mode === "edit" ? (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  Preview
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  Edit
                </>
              )}
            </Button>
          </div>

          {mode === "edit" ? (
            <Textarea
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder={
                "<h2>Introduction</h2>\n<p>Write your article content here using HTML...</p>\n<h2>Background</h2>\n<p>...</p>"
              }
              data-ocid="article_editor.body_editor"
              className="font-mono text-sm min-h-[400px] resize-y"
            />
          ) : (
            <div className="min-h-[400px] border border-border rounded-lg p-6 bg-card">
              {body ? (
                <div
                  className="article-prose"
                  // biome-ignore lint/security/noDangerouslySetInnerHtml: preview of admin-authored HTML, not user input
                  dangerouslySetInnerHTML={{ __html: body }}
                />
              ) : (
                <p className="text-muted-foreground text-sm font-sans italic">
                  No content to preview yet.
                </p>
              )}
            </div>
          )}
        </div>

        <Separator />

        {/* Publish toggle + Submit */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Switch
              checked={isPublished}
              onCheckedChange={setIsPublished}
              id="isPublished"
              data-ocid="article_editor.publish_checkbox"
            />
            <Label
              htmlFor="isPublished"
              className="font-sans text-sm cursor-pointer"
            >
              {isPublished ? "Published" : "Save as Draft"}
            </Label>
          </div>

          <div className="flex gap-2">
            <Link to="/admin">
              <Button
                type="button"
                variant="outline"
                className="font-sans"
                data-ocid="article_editor.cancel_button"
              >
                Cancel
              </Button>
            </Link>
            <Button
              type="submit"
              disabled={isPending}
              className="font-sans gap-2 bg-foreground text-background hover:bg-foreground/85"
              data-ocid="article_editor.submit_button"
            >
              {isPending ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Save className="w-4 h-4" />
              )}
              {isPending
                ? "Saving…"
                : isEditing
                  ? "Update Article"
                  : "Create Article"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  );
}
