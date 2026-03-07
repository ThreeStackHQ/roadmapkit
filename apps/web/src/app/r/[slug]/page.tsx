import { notFound } from "next/navigation";
import { getDb, roadmaps, roadmapItems } from "@roadmapkit/db";
import { eq, asc } from "drizzle-orm";

interface Props {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ embed?: string }>;
}

const statusLabels: Record<string, string> = {
  planned: "Planned",
  "in-progress": "In Progress",
  shipped: "Shipped",
};

const statusColors: Record<string, string> = {
  planned: "#6366f1",
  "in-progress": "#f59e0b",
  shipped: "#10b981",
};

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

  const grouped: Record<string, typeof items> = {
    planned: items.filter((i) => i.status === "planned"),
    "in-progress": items.filter((i) => i.status === "in-progress"),
    shipped: items.filter((i) => i.status === "shipped"),
  };

  return (
    <main className="min-h-screen bg-gray-50 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        <div className="mb-10 text-center">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">{roadmap.name}</h1>
          {roadmap.description && (
            <p className="text-gray-500 text-lg">{roadmap.description}</p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(["planned", "in-progress", "shipped"] as const).map((status) => (
            <div key={status} className="bg-white rounded-xl border border-gray-200 p-4">
              <div className="flex items-center gap-2 mb-4">
                <span
                  className="w-2.5 h-2.5 rounded-full"
                  style={{ backgroundColor: statusColors[status] }}
                />
                <h2 className="font-semibold text-gray-800">
                  {statusLabels[status]}
                </h2>
                <span className="ml-auto text-xs text-gray-400 bg-gray-100 px-2 py-0.5 rounded-full">
                  {grouped[status]?.length ?? 0}
                </span>
              </div>
              <div className="space-y-3">
                {(grouped[status] ?? []).map((item) => (
                  <div
                    key={item.id}
                    className="border border-gray-100 rounded-lg p-3 hover:border-indigo-200 transition-colors"
                  >
                    <p className="font-medium text-gray-900 text-sm">{item.title}</p>
                    {item.description && (
                      <p className="text-gray-500 text-xs mt-1 line-clamp-2">
                        {item.description}
                      </p>
                    )}
                    <div className="flex items-center justify-between mt-2">
                      {item.eta && (
                        <span className="text-xs text-gray-400">ETA: {item.eta}</span>
                      )}
                      <span className="text-xs text-indigo-600 font-medium ml-auto">
                        👍 {item.voteCount}
                      </span>
                    </div>
                  </div>
                ))}
                {(grouped[status] ?? []).length === 0 && (
                  <p className="text-xs text-gray-400 text-center py-4">Nothing here yet</p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="mt-8 text-center">
          <p className="text-xs text-gray-400">
            Powered by{" "}
            <a href="https://roadmapkit.threestack.io" className="text-indigo-500 hover:underline">
              RoadmapKit
            </a>
          </p>
        </div>
      </div>
    </main>
  );
}
