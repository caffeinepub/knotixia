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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  Check,
  Edit2,
  Loader2,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import SeoHead from "../components/SeoHead";
import {
  useCreateCategory,
  useDeleteCategory,
  useGetAllCategories,
  useUpdateCategory,
} from "../hooks/useQueries";
import type { Category } from "../hooks/useQueries";

function slugify(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, "")
    .replace(/\s+/g, "-")
    .replace(/-+/g, "-")
    .trim();
}

function CategoryRow({
  category,
  index,
  onDelete,
  onUpdate,
  isDeleting,
}: {
  category: Category;
  index: number;
  onDelete: (id: bigint) => void;
  onUpdate: (id: bigint, name: string, slug: string) => void;
  isDeleting: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [editName, setEditName] = useState(category.name);
  const [editSlug, setEditSlug] = useState(category.slug);
  const [isSaving, setIsSaving] = useState(false);

  function handleSave() {
    if (!editName.trim()) {
      toast.error("Category name is required");
      return;
    }
    setIsSaving(true);
    onUpdate(
      category.id,
      editName.trim(),
      slugify(editSlug.trim() || editName.trim()),
    );
    setEditing(false);
    setIsSaving(false);
  }

  function handleCancel() {
    setEditName(category.name);
    setEditSlug(category.slug);
    setEditing(false);
  }

  return (
    <div
      data-ocid={`category_manager.category.item.${index}`}
      className="flex items-center gap-3 p-3.5 border border-border rounded-lg bg-card hover:bg-secondary/30 transition-colors"
    >
      {editing ? (
        <div className="flex-1 flex gap-2">
          <Input
            value={editName}
            onChange={(e) => {
              setEditName(e.target.value);
              setEditSlug(slugify(e.target.value));
            }}
            className="font-sans h-9 flex-1"
            placeholder="Category name"
            autoFocus
          />
          <Input
            value={editSlug}
            onChange={(e) => setEditSlug(e.target.value)}
            className="font-mono text-xs h-9 flex-1"
            placeholder="slug"
          />
        </div>
      ) : (
        <div className="flex-1 min-w-0">
          <span className="font-sans font-medium text-sm text-foreground">
            {category.name}
          </span>
          <span className="ml-2 text-xs text-muted-foreground font-mono">
            /{category.slug}
          </span>
        </div>
      )}

      <div className="flex items-center gap-1.5 shrink-0">
        {editing ? (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50"
              onClick={handleSave}
              disabled={isSaving}
            >
              {isSaving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
            </Button>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 text-muted-foreground hover:text-foreground"
              onClick={handleCancel}
            >
              <X className="w-3.5 h-3.5" />
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="ghost"
              size="icon"
              className="h-7 w-7 hover:text-blue-500"
              onClick={() => setEditing(true)}
              data-ocid={`category_manager.category.edit_button.${index}`}
            >
              <Edit2 className="w-3.5 h-3.5" />
            </Button>
            <AlertDialog>
              <AlertDialogTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7 hover:text-destructive"
                  data-ocid={`category_manager.category.delete_button.${index}`}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </Button>
              </AlertDialogTrigger>
              <AlertDialogContent>
                <AlertDialogHeader>
                  <AlertDialogTitle className="font-display">
                    Delete Category?
                  </AlertDialogTitle>
                  <AlertDialogDescription className="font-sans">
                    Delete "{category.name}"? Articles in this category won't be
                    deleted, but they'll lose this category tag.
                  </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                  <AlertDialogCancel className="font-sans">
                    Cancel
                  </AlertDialogCancel>
                  <AlertDialogAction
                    onClick={() => onDelete(category.id)}
                    className="bg-destructive text-destructive-foreground hover:bg-destructive/90 font-sans"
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
          </>
        )}
      </div>
    </div>
  );
}

export default function CategoryManagerPage() {
  const { data: categories, isLoading } = useGetAllCategories();
  const createMutation = useCreateCategory();
  const updateMutation = useUpdateCategory();
  const deleteMutation = useDeleteCategory();

  const [newName, setNewName] = useState("");
  const [newSlug, setNewSlug] = useState("");
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [deletingId, setDeletingId] = useState<bigint | null>(null);

  function handleNameChange(val: string) {
    setNewName(val);
    if (!slugManuallyEdited) {
      setNewSlug(slugify(val));
    }
  }

  function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!newName.trim()) {
      toast.error("Category name is required");
      return;
    }
    createMutation.mutate(
      {
        name: newName.trim(),
        slug: slugify(newSlug.trim() || newName.trim()),
      },
      {
        onSuccess: () => {
          toast.success("Category created");
          setNewName("");
          setNewSlug("");
          setSlugManuallyEdited(false);
        },
        onError: () => toast.error("Failed to create category"),
      },
    );
  }

  function handleUpdate(id: bigint, name: string, slug: string) {
    updateMutation.mutate(
      { id, name, slug },
      {
        onSuccess: () => toast.success("Category updated"),
        onError: () => toast.error("Failed to update category"),
      },
    );
  }

  function handleDelete(id: bigint) {
    setDeletingId(id);
    deleteMutation.mutate(id, {
      onSuccess: () => {
        toast.success("Category deleted");
        setDeletingId(null);
      },
      onError: () => {
        toast.error("Failed to delete category");
        setDeletingId(null);
      },
    });
  }

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <SeoHead title="Category Manager" noindex={true} />
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <Link to="/admin">
          <Button variant="ghost" size="icon" className="shrink-0">
            <ArrowLeft className="w-4 h-4" />
          </Button>
        </Link>
        <div>
          <h1 className="font-display text-2xl font-bold text-foreground">
            Category Manager
          </h1>
          <p className="text-muted-foreground font-sans text-sm mt-0.5">
            Create and manage encyclopedia categories
          </p>
        </div>
      </div>

      {/* Create new category */}
      <div className="border border-border rounded-lg p-5 bg-card mb-8">
        <h2 className="font-sans font-semibold text-sm text-foreground mb-4">
          Add New Category
        </h2>
        <form onSubmit={handleCreate} className="space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label className="text-xs font-sans font-medium">
                Name <span className="text-destructive">*</span>
              </Label>
              <Input
                value={newName}
                onChange={(e) => handleNameChange(e.target.value)}
                placeholder="Ancient History"
                className="font-sans h-10"
                required
              />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs font-sans font-medium">Slug</Label>
              <Input
                value={newSlug}
                onChange={(e) => {
                  setNewSlug(e.target.value);
                  setSlugManuallyEdited(true);
                }}
                placeholder="ancient-history"
                className="font-mono text-sm h-10"
              />
            </div>
          </div>
          <Button
            type="submit"
            disabled={createMutation.isPending}
            className="font-sans gap-2 bg-foreground text-background hover:bg-foreground/85"
            data-ocid="category_manager.create_button"
          >
            {createMutation.isPending ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Plus className="w-4 h-4" />
            )}
            Add Category
          </Button>
        </form>
      </div>

      {/* Category list */}
      <div>
        <h2 className="font-sans font-semibold text-sm text-foreground mb-3">
          All Categories ({categories?.length ?? 0})
        </h2>

        {isLoading ? (
          <div className="space-y-2">
            {[1, 2, 3, 4, 5].map((i) => (
              <Skeleton key={i} className="h-12 w-full rounded-lg" />
            ))}
          </div>
        ) : !categories || categories.length === 0 ? (
          <div className="py-12 text-center border border-dashed border-border rounded-lg">
            <p className="text-muted-foreground text-sm font-sans">
              No categories yet. Create one above.
            </p>
          </div>
        ) : (
          <div className="space-y-2">
            {categories.map((cat, i) => (
              <CategoryRow
                key={cat.id.toString()}
                category={cat}
                index={i + 1}
                onDelete={handleDelete}
                onUpdate={handleUpdate}
                isDeleting={deletingId === cat.id}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
