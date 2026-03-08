"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { Map, BarChart3, ThumbsUp, Users, Plus, Clock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";

interface Roadmap {
  id: string;
  name: string;
  slug: string;
  isPublic: boolean;
  createdAt: string;
}

interface RoadmapItem {
  id: string;
  title: string;
  status: string;
  createdAt: string;
  roadmapId: string;
}

function StatCard({
  label,
  value,
  icon: Icon,
  loading,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  loading: boolean;
}) {
  return (
    <Card>
      <CardContent className="p-5">
        <div className="flex items-center justify-between mb-3">
          <p className="text-sm text-slate-400">{label}</p>
          <div className="h-8 w-8 rounded-lg bg-violet-500/10 flex items-center justify-center">
            <Icon className="h-4 w-4 text-violet-400" />
          </div>
        </div>
        {loading ? (
          <Skeleton className="h-8 w-16" />
        ) : (
          <p className="text-3xl font-bold text-white">{value}</p>
        )}
      </CardContent>
    </Card>
  );
}

export default function DashboardPage() {
  const [roadmaps, setRoadmaps] = useState<Roadmap[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalItems, setTotalItems] = useState(0);

  useEffect(() => {
    async function fetchData() {
      try {
        const res = await fetch("/api/roadmaps");
        if (res.ok) {
          const data = (await res.json()) as Roadmap[];
          setRoadmaps(data);

          // Fetch items for each roadmap to get totals
          let items = 0;
          await Promise.all(
            data.map(async (rm) => {
              const r = await fetch(`/api/roadmaps/${rm.id}/items`);
              if (r.ok) {
                const its = (await r.json()) as RoadmapItem[];
                items += its.length;
              }
            })
          );
          setTotalItems(items);
        }
      } finally {
        setLoading(false);
      }
    }
    void fetchData();
  }, []);

  const recentRoadmaps = roadmaps.slice(0, 5);

  return (
    <div className="max-w-5xl mx-auto space-y-8">
      {/* Page header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 mt-1">
            Overview of your roadmaps and activity
          </p>
        </div>
        <Button asChild>
          <Link href="/dashboard/roadmaps">
            <Plus className="h-4 w-4 mr-2" />
            New Roadmap
          </Link>
        </Button>
      </div>

      {/* Stats grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          label="Total Roadmaps"
          value={roadmaps.length}
          icon={Map}
          loading={loading}
        />
        <StatCard
          label="Total Items"
          value={totalItems}
          icon={BarChart3}
          loading={loading}
        />
        <StatCard
          label="Total Votes"
          value={0}
          icon={ThumbsUp}
          loading={loading}
        />
        <StatCard
          label="Subscribers"
          value={0}
          icon={Users}
          loading={loading}
        />
      </div>

      {/* Recent roadmaps */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-base">Recent Roadmaps</CardTitle>
            <Button variant="ghost" size="sm" asChild>
              <Link href="/dashboard/roadmaps">View all</Link>
            </Button>
          </div>
        </CardHeader>
        <CardContent className="divide-y divide-slate-800">
          {loading ? (
            <div className="space-y-3 py-2">
              {[1, 2, 3].map((i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))}
            </div>
          ) : recentRoadmaps.length === 0 ? (
            <div className="text-center py-10">
              <Map className="h-10 w-10 text-slate-700 mx-auto mb-3" />
              <p className="text-slate-400 text-sm">No roadmaps yet</p>
              <Button asChild className="mt-4">
                <Link href="/dashboard/roadmaps">
                  <Plus className="h-4 w-4 mr-2" />
                  Create your first roadmap
                </Link>
              </Button>
            </div>
          ) : (
            recentRoadmaps.map((roadmap) => (
              <div
                key={roadmap.id}
                className="flex items-center justify-between py-3 first:pt-0 last:pb-0"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="h-8 w-8 rounded-lg bg-violet-500/10 flex items-center justify-center shrink-0">
                    <Map className="h-4 w-4 text-violet-400" />
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-white truncate">
                      {roadmap.name}
                    </p>
                    <p className="text-xs text-slate-500">
                      /{roadmap.slug}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-3 shrink-0 ml-4">
                  <Badge variant={roadmap.isPublic ? "success" : "secondary"}>
                    {roadmap.isPublic ? "Public" : "Private"}
                  </Badge>
                  <div className="flex items-center gap-1 text-xs text-slate-500">
                    <Clock className="h-3 w-3" />
                    {new Date(roadmap.createdAt).toLocaleDateString()}
                  </div>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href={`/dashboard/roadmaps/${roadmap.id}`}>
                      Edit
                    </Link>
                  </Button>
                </div>
              </div>
            ))
          )}
        </CardContent>
      </Card>
    </div>
  );
}
