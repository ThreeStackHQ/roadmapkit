"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { toast } from "sonner";
import {
  DndContext,
  DragEndEvent,
  DragOverEvent,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  closestCorners,
  DragOverlay,
  DragStartEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import {
  Plus,
  ExternalLink,
  GripVertical,
  Calendar,
  ThumbsUp,
  MoreHorizontal,
  Pencil,
  Trash2,
  ArrowLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";

interface RoadmapItem {
  id: string;
  roadmapId: string;
  title: string;
  description?: string | null;
  status: "planned" | "in-progress" | "shipped";
  category?: string | null;
  eta?: string | null;
  voteCount: number;
  order: number;
}

interface Roadmap {
  id: string;
  name: string;
  slug: string;
  isPublic: boolean;
}

const COLUMNS = [
  { id: "planned", label: "Planned", color: "text-blue-400", dot: "bg-blue-400" },
  { id: "in-progress", label: "In Progress", color: "text-amber-400", dot: "bg-amber-400" },
  { id: "shipped", label: "Shipped", color: "text-emerald-400", dot: "bg-emerald-400" },
] as const;

type ColId = (typeof COLUMNS)[number]["id"];
type Category = "Feature" | "Bug" | "Improvement";

const categoryVariant: Record<string, "feature" | "bug" | "improvement"> = {
  Feature: "feature",
  Bug: "bug",
  Improvement: "improvement",
};

function ItemCardOverlay({ item }: { item: RoadmapItem }) {
  return (
    <div className="rounded-lg border border-violet-500/40 bg-slate-800 p-3 shadow-xl opacity-90 cursor-grabbing">
      <p className="text-sm font-medium text-white">{item.title}</p>
    </div>
  );
}

function SortableItemCard({
  item,
  onEdit,
  onDelete,
}: {
  item: RoadmapItem;
  onEdit: (item: RoadmapItem) => void;
  onDelete: (id: string) => void;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } =
    useSortable({ id: item.id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.3 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      className="group rounded-lg border border-slate-700 bg-slate-800/60 p-3 hover:border-slate-600 transition-colors"
    >
      <div className="flex items-start gap-2">
        <button
          {...attributes}
          {...listeners}
          className="mt-0.5 shrink-0 cursor-grab text-slate-600 hover:text-slate-400 focus:outline-none"
          aria-label="Drag handle"
        >
          <GripVertical className="h-4 w-4" />
        </button>
        <div className="flex-1 min-w-0">
          <div className="flex items-start justify-between gap-1">
            <p className="text-sm font-medium text-white leading-snug">
              {item.title}
            </p>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <button className="p-1 rounded text-slate-600 hover:text-white hover:bg-slate-700 transition-colors shrink-0 opacity-0 group-hover:opacity-100 focus:opacity-100">
                  <MoreHorizontal className="h-4 w-4" />
                </button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => onEdit(item)}>
                  <Pencil className="h-4 w-4 mr-2" />
                  Edit
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem
                  onClick={() => onDelete(item.id)}
                  className="text-red-400 focus:text-red-400 focus:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4 mr-2" />
                  Delete
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          {item.description && (
            <p className="text-xs text-slate-500 mt-1 line-clamp-2">
              {item.description}
            </p>
          )}
          <div className="flex items-center gap-2 mt-2 flex-wrap">
            {item.category && (
              <Badge
                variant={
                  (categoryVariant[item.category] as
                    | "feature"
                    | "bug"
                    | "improvement") ?? "secondary"
                }
                className="text-[10px] px-1.5 py-0"
              >
                {item.category}
              </Badge>
            )}
            {item.eta && (
              <span className="flex items-center gap-1 text-[10px] text-slate-500">
                <Calendar className="h-3 w-3" />
                {item.eta}
              </span>
            )}
            <span className="flex items-center gap-1 text-[10px] text-slate-500 ml-auto">
              <ThumbsUp className="h-3 w-3" />
              {item.voteCount}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

function KanbanColumn({
  colId,
  label,
  color,
  dot,
  items,
  onAdd,
  onEdit,
  onDelete,
}: {
  colId: string;
  label: string;
  color: string;
  dot: string;
  items: RoadmapItem[];
  onAdd: (status: ColId) => void;
  onEdit: (item: RoadmapItem) => void;
  onDelete: (id: string) => void;
}) {
  return (
    <div className="flex flex-col rounded-xl border border-slate-800 bg-slate-900/50 min-h-[400px]">
      <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800">
        <span className={`w-2 h-2 rounded-full ${dot}`} />
        <h3 className={`text-sm font-semibold ${color}`}>{label}</h3>
        <span className="ml-auto text-xs text-slate-500 bg-slate-800 px-2 py-0.5 rounded-full">
          {items.length}
        </span>
      </div>
      <SortableContext
        items={items.map((i) => i.id)}
        strategy={verticalListSortingStrategy}
      >
        <div className="flex-1 p-3 space-y-2">
          {items.map((item) => (
            <SortableItemCard
              key={item.id}
              item={item}
              onEdit={onEdit}
              onDelete={onDelete}
            />
          ))}
          {items.length === 0 && (
            <div className="flex items-center justify-center h-24 rounded-lg border-2 border-dashed border-slate-800 text-slate-600 text-xs">
              Drop items here
            </div>
          )}
        </div>
      </SortableContext>
      <div className="p-3 pt-0">
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-slate-500 hover:text-white border border-dashed border-slate-800 hover:border-slate-700"
          onClick={() => onAdd(colId as ColId)}
        >
          <Plus className="h-4 w-4 mr-1" />
          Add item
        </Button>
      </div>
    </div>
  );
}

interface ItemFormState {
  title: string;
  description: string;
  category: Category | "";
  eta: string;
  status: ColId;
}

export default function RoadmapEditorPage() {
  const params = useParams<{ id: string }>();
  const roadmapId = params.id;

  const [roadmap, setRoadmap] = useState<Roadmap | null>(null);
  const [items, setItems] = useState<RoadmapItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeItem, setActiveItem] = useState<RoadmapItem | null>(null);

  // Dialog state
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<RoadmapItem | null>(null);
  const [form, setForm] = useState<ItemFormState>({
    title: "",
    description: "",
    category: "",
    eta: "",
    status: "planned",
  });
  const [saving, setSaving] = useState(false);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 5 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  useEffect(() => {
    void fetchData();
  }, [roadmapId]);

  async function fetchData() {
    setLoading(true);
    try {
      const [rmRes, itemsRes] = await Promise.all([
        fetch(`/api/roadmaps/${roadmapId}`),
        fetch(`/api/roadmaps/${roadmapId}/items`),
      ]);
      if (rmRes.ok) setRoadmap((await rmRes.json()) as Roadmap);
      if (itemsRes.ok) setItems((await itemsRes.json()) as RoadmapItem[]);
    } finally {
      setLoading(false);
    }
  }

  const getItemsByStatus = (status: ColId) =>
    items
      .filter((i) => i.status === status)
      .sort((a, b) => a.order - b.order);

  function findItemContainer(id: string): ColId | null {
    const item = items.find((i) => i.id === id);
    return item ? item.status : null;
  }

  function handleDragStart(event: DragStartEvent) {
    const item = items.find((i) => i.id === event.active.id);
    setActiveItem(item ?? null);
  }

  function handleDragOver(event: DragOverEvent) {
    const { active, over } = event;
    if (!over) return;

    const activeId = String(active.id);
    const overId = String(over.id);

    const activeContainer = findItemContainer(activeId);
    // Over might be a column id or an item id
    const overContainer = (COLUMNS.find((c) => c.id === overId)?.id ??
      findItemContainer(overId)) as ColId | null;

    if (!activeContainer || !overContainer || activeContainer === overContainer)
      return;

    setItems((prev) =>
      prev.map((item) =>
        item.id === activeId ? { ...item, status: overContainer } : item
      )
    );
  }

  const handleDragEnd = useCallback(
    async (event: DragEndEvent) => {
      setActiveItem(null);
      const { active, over } = event;
      if (!over) return;

      const activeId = String(active.id);
      const overId = String(over.id);

      // Determine target status
      const targetStatus = (COLUMNS.find((c) => c.id === overId)?.id ??
        findItemContainer(overId)) as ColId | null;

      if (!targetStatus) return;

      const item = items.find((i) => i.id === activeId);
      if (!item) return;

      if (item.status !== targetStatus) {
        // Already updated in handleDragOver — persist to server
        try {
          const res = await fetch(
            `/api/roadmaps/${roadmapId}/items/${activeId}`,
            {
              method: "PATCH",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ status: targetStatus }),
            }
          );
          if (!res.ok) {
            toast.error("Failed to update item status");
            await fetchData();
          }
        } catch {
          toast.error("Failed to update item status");
          await fetchData();
        }
      }
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, roadmapId]
  );

  function openAddDialog(status: ColId) {
    setEditingItem(null);
    setForm({ title: "", description: "", category: "", eta: "", status });
    setDialogOpen(true);
  }

  function openEditDialog(item: RoadmapItem) {
    setEditingItem(item);
    setForm({
      title: item.title,
      description: item.description ?? "",
      category: (item.category as Category | "") ?? "",
      eta: item.eta ?? "",
      status: item.status,
    });
    setDialogOpen(true);
  }

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) {
      toast.error("Title is required");
      return;
    }
    setSaving(true);
    try {
      if (editingItem) {
        // Update
        const res = await fetch(
          `/api/roadmaps/${roadmapId}/items/${editingItem.id}`,
          {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              title: form.title,
              description: form.description || undefined,
              category: form.category || undefined,
              eta: form.eta || undefined,
              status: form.status,
            }),
          }
        );
        if (res.ok) {
          toast.success("Item updated");
          setDialogOpen(false);
          await fetchData();
        } else {
          const d = (await res.json()) as { error?: string };
          toast.error(d.error ?? "Failed to update item");
        }
      } else {
        // Create
        const res = await fetch(`/api/roadmaps/${roadmapId}/items`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: form.title,
            description: form.description || undefined,
            category: form.category || undefined,
            eta: form.eta || undefined,
            status: form.status,
            order: getItemsByStatus(form.status).length,
          }),
        });
        if (res.ok) {
          toast.success("Item added");
          setDialogOpen(false);
          await fetchData();
        } else {
          const d = (await res.json()) as { error?: string };
          toast.error(d.error ?? "Failed to add item");
        }
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(itemId: string) {
    if (!confirm("Delete this item?")) return;
    try {
      const res = await fetch(
        `/api/roadmaps/${roadmapId}/items/${itemId}`,
        { method: "DELETE" }
      );
      if (res.ok) {
        toast.success("Item deleted");
        setItems((prev) => prev.filter((i) => i.id !== itemId));
      } else {
        toast.error("Failed to delete item");
      }
    } catch {
      toast.error("Failed to delete item");
    }
  }

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto space-y-6">
        <Skeleton className="h-8 w-64" />
        <div className="grid grid-cols-3 gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-96 rounded-xl" />
          ))}
        </div>
      </div>
    );
  }

  if (!roadmap) {
    return (
      <div className="text-center py-20 text-slate-400">
        Roadmap not found
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link href="/dashboard/roadmaps">
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-xl font-bold text-white">{roadmap.name}</h1>
            <p className="text-sm text-slate-500">/{roadmap.slug}</p>
          </div>
        </div>
        {roadmap.isPublic && (
          <Button variant="outline" size="sm" asChild>
            <a
              href={`/r/${roadmap.slug}`}
              target="_blank"
              rel="noreferrer"
            >
              <ExternalLink className="h-4 w-4 mr-2" />
              View Public Page
            </a>
          </Button>
        )}
      </div>

      {/* Kanban board */}
      <DndContext
        sensors={sensors}
        collisionDetection={closestCorners}
        onDragStart={handleDragStart}
        onDragOver={handleDragOver}
        onDragEnd={(e) => void handleDragEnd(e)}
      >
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {COLUMNS.map((col) => (
            <KanbanColumn
              key={col.id}
              colId={col.id}
              label={col.label}
              color={col.color}
              dot={col.dot}
              items={getItemsByStatus(col.id)}
              onAdd={openAddDialog}
              onEdit={openEditDialog}
              onDelete={(id) => void handleDelete(id)}
            />
          ))}
        </div>
        <DragOverlay>
          {activeItem ? <ItemCardOverlay item={activeItem} /> : null}
        </DragOverlay>
      </DndContext>

      {/* Add/Edit Item Dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {editingItem ? "Edit Item" : "Add Item"}
            </DialogTitle>
          </DialogHeader>
          <form onSubmit={(e) => void handleSave(e)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="item-title">Title</Label>
              <Input
                id="item-title"
                placeholder="e.g. Dark mode support"
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="item-desc">Description</Label>
              <Textarea
                id="item-desc"
                placeholder="Optional details..."
                value={form.description}
                onChange={(e) =>
                  setForm((f) => ({ ...f, description: e.target.value }))
                }
                rows={3}
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <Label>Category</Label>
                <Select
                  value={form.category}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, category: v as Category }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select..." />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Feature">Feature</SelectItem>
                    <SelectItem value="Bug">Bug</SelectItem>
                    <SelectItem value="Improvement">Improvement</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-1.5">
                <Label htmlFor="item-eta">ETA</Label>
                <Input
                  id="item-eta"
                  placeholder="Q2 2025"
                  value={form.eta}
                  onChange={(e) =>
                    setForm((f) => ({ ...f, eta: e.target.value }))
                  }
                />
              </div>
            </div>
            {editingItem && (
              <div className="space-y-1.5">
                <Label>Status</Label>
                <Select
                  value={form.status}
                  onValueChange={(v) =>
                    setForm((f) => ({ ...f, status: v as ColId }))
                  }
                >
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="planned">Planned</SelectItem>
                    <SelectItem value="in-progress">In Progress</SelectItem>
                    <SelectItem value="shipped">Shipped</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="flex gap-3 justify-end pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={saving}>
                {saving ? "Saving..." : editingItem ? "Save Changes" : "Add Item"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
