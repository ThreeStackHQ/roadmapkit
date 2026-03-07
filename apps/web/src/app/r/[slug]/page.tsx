interface PublicRoadmapPageProps {
  params: Promise<{ slug: string }>;
}

export default async function PublicRoadmapPage({
  params,
}: PublicRoadmapPageProps) {
  const { slug } = await params;

  return (
    <main className="min-h-screen bg-slate-950 py-12">
      <div className="mx-auto max-w-3xl px-4">
        <h1 className="text-4xl font-bold text-white">Public Roadmap</h1>
        <p className="mt-2 text-slate-400">Slug: {slug}</p>
        <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900 p-8 text-center text-slate-400">
          Roadmap items coming soon...
        </div>
      </div>
    </main>
  );
}
