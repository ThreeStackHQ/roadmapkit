import { notFound } from "next/navigation";
import { getDb, roadmaps, roadmapItems } from "@roadmapkit/db";
import { eq, asc } from "drizzle-orm";
import { RoadmapBoard } from "@/components/public/roadmap-board";
import { Globe } from "lucide-react";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const db = getDb();
  const [roadmap] = await db
    .select()
    .from(roadmaps)
    .where(eq(roadmaps.slug, slug))
    .limit(1);

  if (!roadmap) return { title: "Roadmap Not Found" };

  return {
    title: `${roadmap.name} — Roadmap`,
    description: roadmap.description ?? `Public roadmap for ${roadmap.name}`,
  };
}

export default async function PublicRoadmapPage({ params }: Props) {
  const { slug } = await params;
  const db = getDb();

  const [roadmap] = await db
    .select()
    .from(roadmaps)
    .where(eq(roadmaps.slug, slug))
    .limit(1);

  if (!roadmap || !roadmap.isPublic) {
    notFound();
  }

  const items = await db
    .select()
    .from(roadmapItems)
    .where(eq(roadmapItems.roadmapId, roadmap.id))
    .orderBy(asc(roadmapItems.order));

  return (
    <div className="min-h-screen bg-slate-950">
      {/* Header */}
      <header className="border-b border-slate-800 bg-slate-900/50 backdrop-blur-sm sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 h-14 flex items-center justify-between">
          <a
            href="/"
            className="text-lg font-bold text-white hover:text-violet-300 transition-colors"
          >
            Roadmap<span className="text-violet-500">Kit</span>
          </a>
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Globe className="h-3.5 w-3.5" />
            Public Roadmap
          </div>
        </div>
      </header>

      {/* Hero */}
      <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 sm:py-14">
        <div className="mb-8 text-center">
          <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">
            {roadmap.name}
          </h1>
          {roadmap.description && (
            <p className="text-slate-400 text-lg max-w-2xl mx-auto">
              {roadmap.description}
            </p>
          )}
          {/* Stats row */}
          <div className="flex items-center justify-center gap-6 mt-6 text-sm text-slate-500">
            <span>
              <span className="text-white font-semibold">
                {items.filter((i) => i.status === "planned").length}
              </span>{" "}
              Planned
            </span>
            <span className="text-slate-700">·</span>
            <span>
              <span className="text-white font-semibold">
                {items.filter((i) => i.status === "in-progress").length}
              </span>{" "}
              In Progress
            </span>
            <span className="text-slate-700">·</span>
            <span>
              <span className="text-white font-semibold">
                {items.filter((i) => i.status === "shipped").length}
              </span>{" "}
              Shipped
            </span>
          </div>
        </div>

        {/* Roadmap board with client interactivity */}
        <RoadmapBoard
          items={items as Parameters<typeof RoadmapBoard>[0]["items"]}
          slug={roadmap.slug}
          roadmapId={roadmap.id}
        />

        {/* Footer */}
        <div className="mt-12 text-center text-xs text-slate-700">
          Powered by{" "}
          <a
            href="https://roadmapkit.threestack.io"
            className="text-violet-500/60 hover:text-violet-400 transition-colors"
          >
            RoadmapKit
          </a>
        </div>
      </div>
    </div>
  );
}
