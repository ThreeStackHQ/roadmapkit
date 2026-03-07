interface RoadmapKitConfig {
  workspaceId: string;
  slug: string;
  container?: string;
}

function init(config: RoadmapKitConfig): void {
  const container = config.container
    ? document.querySelector(config.container)
    : document.body;

  if (!container) {
    console.error("[RoadmapKit] Container not found");
    return;
  }

  const iframe = document.createElement("iframe");
  iframe.src = `https://roadmapkit.com/r/${config.slug}?embed=1`;
  iframe.style.width = "100%";
  iframe.style.border = "none";
  iframe.style.minHeight = "600px";
  container.appendChild(iframe);
}

export { init };
