"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { toast } from "sonner";
import {
  Plus,
  Map,
  Copy,
  Check,
  ExternalLink,
  Edit,
  Globe,
  Lock,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";

interface Roadmap {
  id: string;
  name: string;
  slug: string;
  description?: string | null;
  isPublic: boolean;
  createdAt: string;
}

function slugify(str: string) {
  return str
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 60);
}

function CopyButton({ text }: { text: string }) {
  const [copied, setCopied] = useState(false);
  const handleCopy = () => {
    void navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };
  return (
    <button
      onClick={handleCopy}
      className="p-1.5 rounded text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
      title="Copy URL"
    >
      {copied ? (
        <Check className="h-3.5 w-3.5 text-green-400" />
      ) : (
        <Copy className="h-3.5 w-3.5" />
      )}
    </button>
  );
}

export default function RoadmapsPage() {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [loading, setLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [creating, setCreating] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [description, setDescription] = useState("");
  const [isPublic, setIsPublic] = useState(false);

  useEffect(() => {
    void fetchRoadmaps();
  }, []);

  async function fetchRoadmaps() {
    setLoading(true);
    try {
      const res = await fetch("/api/roadmaps");
      if (res.ok) {
        const data = (await res.json()) as Roadmap[];
        setRoadmaps(data);
      }
    } finally {
      setLoading(false);
    }
  }

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim() || !slug.trim()) {
      toast.error("Name and slug are required");
      return;
    }
    setCreating(true);
    try {
      const res = await fetch("/api/roadmaps", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug, description, isPublic }),
      });
      if (res.ok) {
        toast.success("Roadmap created!");
        setDialogOpen(false);
        setName("");
        setSlug("");
        setDescription("");
        setIsPublic(false);
        await fetchRoadmaps();
      } else {
        const data = (await res.json()) as { error?: string };
        toast.error(data.error ?? "Failed to create roadmap");
      }
    } finally {
      setCreating(false);
    }
  }

  const publicBaseUrl =
    typeof window !== "undefined" ? window.location.origin : "";

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Roadmaps</h1>
          <p className="text-slate-400 mt-1">
            Manage your product roadmaps
          </p>
        </div>
        <Button onClick={() => setDialogOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          New Roadmap
        </Button>
      </div>

      {/* List */}
      {loading ? (
        <div className="grid gap-4">
          {[1, 2, 3].map((i) => (
            <Skeleton key={i} className="h-28 w-full rounded-xl" />
          ))}
        </div>
      ) : roadmaps.length === 0 ? (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Map className="h-12 w-12 text-slate-700 mb-4" />
            <p className="text-slate-300 font-medium">No roadmaps yet</p>
            <p className="text-slate-500 text-sm mt-1">
              Create your first roadmap to get started
            </p>
            <Button className="mt-6" onClick={() => setDialogOpen(true)}>
              <Plus className="h-4 w-4 mr-2" />
              Create Roadmap
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {roadmaps.map((roadmap) => (
            <Card
              key={roadmap.id}
              className="hover:border-slate-700 transition-colors"
            >
              <CardContent className="p-5">
                <div className="flex items-start justify-between gap-4">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-3 flex-wrap">
                      <h2 className="font-semibold text-white">
                        {roadmap.name}
                      </h2>
                      <Badge
                        variant={roadmap.isPublic ? "success" : "secondary"}
                      >
                        {roadmap.isPublic ? (
                          <>
                            <Globe className="h-3 w-3 mr-1" />
                            Public
                          </>
                        ) : (
                          <>
                            <Lock className="h-3 w-3 mr-1" />
                            Private
                          </>
                        )}
                      </Badge>
                    </div>
                    {roadmap.description && (
                      <p className="text-sm text-slate-400 mt-1 line-clamp-2">
                        {roadmap.description}
                      </p>
                    )}
                    <div className="flex items-center gap-1 mt-2">
                      <span className="text-xs text-slate-500 font-mono">
                        {publicBaseUrl}/r/{roadmap.slug}
                      </span>
                      <CopyButton
                        text={`${publicBaseUrl}/r/${roadmap.slug}`}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {roadmap.isPublic && (
                      <Button variant="outline" size="sm" asChild>
                        <a
                          href={`/r/${roadmap.slug}`}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <ExternalLink className="h-3.5 w-3.5 mr-1.5" />
                          View
                        </a>
                      </Button>
                    )}
                    <Button size="sm" asChild>
                      <Link href={`/dashboard/roadmaps/${roadmap.id}`}>
                        <Edit className="h-3.5 w-3.5 mr-1.5" />
                        Edit
                      </Link>
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create dialog */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Roadmap</DialogTitle>
            <DialogDescription>
              Set up a new public product roadmap
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => void handleCreate(e)} className="space-y-4">
            <div className="space-y-1.5">
              <Label htmlFor="rm-name">Name</Label>
              <Input
                id="rm-name"
                placeholder="My Product Roadmap"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSlug(slugify(e.target.value));
                }}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rm-slug">Slug</Label>
              <Input
                id="rm-slug"
                placeholder="my-product-roadmap"
                value={slug}
                onChange={(e) => setSlug(slugify(e.target.value))}
              />
              <p className="text-xs text-slate-500">
                Public URL: /r/{slug || "my-product-roadmap"}
              </p>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="rm-desc">Description</Label>
              <Textarea
                id="rm-desc"
                placeholder="What are you building?"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={3}
              />
            </div>
            <div className="flex items-center gap-3">
              <Switch
                id="rm-public"
                checked={isPublic}
                onCheckedChange={setIsPublic}
              />
              <Label htmlFor="rm-public">Make public</Label>
              <span className="text-xs text-slate-500">
                Anyone can view this roadmap
              </span>
            </div>
            <div className="flex gap-3 justify-end pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={creating}>
                {creating ? "Creating..." : "Create Roadmap"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
