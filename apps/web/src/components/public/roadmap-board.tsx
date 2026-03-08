"use client";

import React, { useState } from "react";
import { toast } from "sonner";
import { ThumbsUp, Calendar, Mail, X, Filter, Bell } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";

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

interface RoadmapBoardProps {
  items: RoadmapItem[];
  slug: string;
  roadmapId: string;
}

const COLUMNS = [
  {
    id: "planned" as const,
    label: "Planned",
    dot: "bg-blue-400",
    border: "border-blue-400/20",
    text: "text-blue-400",
  },
  {
    id: "in-progress" as const,
    label: "In Progress",
    dot: "bg-amber-400",
    border: "border-amber-400/20",
    text: "text-amber-400",
  },
  {
    id: "shipped" as const,
    label: "Shipped",
    dot: "bg-emerald-400",
    border: "border-emerald-400/20",
    text: "text-emerald-400",
  },
];

type Category = "Feature" | "Bug" | "Improvement";

const categoryVariantMap: Record<string, "feature" | "bug" | "improvement"> = {
  Feature: "feature",
  Bug: "bug",
  Improvement: "improvement",
};

function VoteButton({
  itemId,
  voteCount,
  slug,
}: {
  itemId: string;
  voteCount: number;
  slug: string;
}) {
  const [count, setCount] = useState(voteCount);
  const [voted, setVoted] = useState(false);
  const [open, setOpen] = useState(false);
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleVote(e: React.FormEvent) {
    e.preventDefault();
    if (!email.trim()) {
      toast.error("Please enter your email");
      return;
    }
    setLoading(true);
    try {
      const res = await fetch(`/api/vote`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, itemId }),
      });
      if (res.ok) {
        toast.success("Check your email to confirm your vote!");
        setVoted(true);
        setCount((c) => c + 1);
        setOpen(false);
      } else {
        const d = (await res.json()) as { error?: string };
        toast.error(d.error ?? "Failed to vote");
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <button
        onClick={() => !voted && setOpen(true)}
        className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-all ${
          voted
            ? "bg-violet-500/20 text-violet-400 border border-violet-500/40 cursor-default"
            : "bg-slate-800 text-slate-400 border border-slate-700 hover:bg-violet-500/10 hover:text-violet-400 hover:border-violet-500/30"
        }`}
        title={voted ? "You voted!" : "Upvote this item"}
      >
        <ThumbsUp className="h-3 w-3" />
        {count}
      </button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="max-w-sm">
          <DialogHeader>
            <DialogTitle>Upvote this item</DialogTitle>
            <DialogDescription>
              Enter your email to vote. We&apos;ll send you a confirmation link.
              No account needed.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={(e) => void handleVote(e)} className="space-y-3">
            <Input
              type="email"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <Button type="submit" className="w-full" disabled={loading}>
              {loading ? "Sending..." : "Send confirmation"}
            </Button>
          </form>
        </DialogContent>
      </Dialog>
    </>
  );
}

function ItemCard({
  item,
  slug,
}: {
  item: RoadmapItem;
  slug: string;
}) {
  return (
    <div className="rounded-lg border border-slate-800 bg-slate-900/80 p-4 hover:border-slate-700 transition-colors">
      <div className="flex items-start justify-between gap-2">
        <h3 className="text-sm font-medium text-white leading-snug">
          {item.title}
        </h3>
        <VoteButton itemId={item.id} voteCount={item.voteCount} slug={slug} />
      </div>
      {item.description && (
        <p className="text-xs text-slate-500 mt-2 line-clamp-3">
          {item.description}
        </p>
      )}
      <div className="flex items-center gap-2 mt-3 flex-wrap">
        {item.category && (
          <Badge
            variant={categoryVariantMap[item.category] ?? "secondary"}
            className="text-[10px]"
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
      </div>
    </div>
  );
}

export function RoadmapBoard({ items, slug, roadmapId }: RoadmapBoardProps) {
  const [categoryFilter, setCategoryFilter] = useState<Category | "all">("all");
  const [activeTab, setActiveTab] = useState<"planned" | "in-progress" | "shipped">("planned");
  const [subscribeEmail, setSubscribeEmail] = useState("");
  const [subscribing, setSubscribing] = useState(false);

  const filteredItems = items.filter((item) =>
    categoryFilter === "all" ? true : item.category === categoryFilter
  );

  const getColItems = (status: string) =>
    filteredItems.filter((i) => i.status === status);

  async function handleSubscribe(e: React.FormEvent) {
    e.preventDefault();
    if (!subscribeEmail.trim()) return;
    setSubscribing(true);
    try {
      const res = await fetch(`/api/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: subscribeEmail, roadmapId }),
      });
      if (res.ok) {
        toast.success("Subscribed! Check your email.");
        setSubscribeEmail("");
      } else {
        const d = (await res.json()) as { error?: string };
        toast.error(d.error ?? "Failed to subscribe");
      }
    } finally {
      setSubscribing(false);
    }
  }

  const categories: Category[] = ["Feature", "Bug", "Improvement"];

  return (
    <div>
      {/* Filter bar */}
      <div className="flex items-center gap-3 mb-6 flex-wrap">
        <div className="flex items-center gap-2 text-slate-400">
          <Filter className="h-4 w-4" />
          <span className="text-sm font-medium">Filter:</span>
        </div>
        <button
          onClick={() => setCategoryFilter("all")}
          className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
            categoryFilter === "all"
              ? "bg-violet-500/20 text-violet-400 border border-violet-500/30"
              : "bg-slate-800 text-slate-400 border border-slate-700 hover:text-white"
          }`}
        >
          All
        </button>
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() =>
              setCategoryFilter((prev) => (prev === cat ? "all" : cat))
            }
            className={`px-3 py-1 rounded-full text-xs font-medium transition-colors ${
              categoryFilter === cat
                ? "bg-violet-500/20 text-violet-400 border border-violet-500/30"
                : "bg-slate-800 text-slate-400 border border-slate-700 hover:text-white"
            }`}
          >
            {cat}
          </button>
        ))}
        <div className="ml-auto text-xs text-slate-500">
          {filteredItems.length} items
        </div>
      </div>

      {/* Mobile tabs */}
      <div className="md:hidden flex rounded-lg border border-slate-800 overflow-hidden mb-4">
        {COLUMNS.map((col) => (
          <button
            key={col.id}
            onClick={() => setActiveTab(col.id)}
            className={`flex-1 py-2 text-xs font-medium transition-colors ${
              activeTab === col.id
                ? `${col.text} bg-slate-800`
                : "text-slate-500 hover:text-slate-300"
            }`}
          >
            {col.label}
            <span className="ml-1 text-slate-600">
              ({getColItems(col.id).length})
            </span>
          </button>
        ))}
      </div>

      {/* Desktop 3-col grid / Mobile single col */}
      <div className="hidden md:grid grid-cols-3 gap-6">
        {COLUMNS.map((col) => (
          <div key={col.id}>
            <div className="flex items-center gap-2 mb-3">
              <span className={`w-2 h-2 rounded-full ${col.dot}`} />
              <h2 className={`text-sm font-semibold ${col.text}`}>
                {col.label}
              </h2>
              <span className="ml-auto text-xs text-slate-600 bg-slate-800 px-2 py-0.5 rounded-full">
                {getColItems(col.id).length}
              </span>
            </div>
            <div className="space-y-3">
              {getColItems(col.id).map((item) => (
                <ItemCard key={item.id} item={item} slug={slug} />
              ))}
              {getColItems(col.id).length === 0 && (
                <div className="rounded-lg border border-dashed border-slate-800 p-6 text-center">
                  <p className="text-xs text-slate-600">Nothing here yet</p>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Mobile single column */}
      <div className="md:hidden space-y-3">
        {getColItems(activeTab).map((item) => (
          <ItemCard key={item.id} item={item} slug={slug} />
        ))}
        {getColItems(activeTab).length === 0 && (
          <div className="rounded-lg border border-dashed border-slate-800 p-6 text-center">
            <p className="text-xs text-slate-600">Nothing here yet</p>
          </div>
        )}
      </div>

      {/* Subscribe widget */}
      <div className="mt-10 rounded-xl border border-slate-800 bg-slate-900/50 p-6 max-w-md mx-auto text-center">
        <Bell className="h-8 w-8 text-violet-400 mx-auto mb-3" />
        <h3 className="text-sm font-semibold text-white mb-1">
          Stay in the loop
        </h3>
        <p className="text-xs text-slate-500 mb-4">
          Get notified when new features ship or items are updated
        </p>
        <form
          onSubmit={(e) => void handleSubscribe(e)}
          className="flex gap-2"
        >
          <Input
            type="email"
            placeholder="you@example.com"
            value={subscribeEmail}
            onChange={(e) => setSubscribeEmail(e.target.value)}
            className="flex-1"
          />
          <Button type="submit" size="sm" disabled={subscribing}>
            <Mail className="h-4 w-4 mr-1.5" />
            {subscribing ? "..." : "Subscribe"}
          </Button>
        </form>
      </div>
    </div>
  );
}
