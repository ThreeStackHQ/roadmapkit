import * as esbuild from "esbuild";
import { mkdirSync } from "fs";

mkdirSync("dist", { recursive: true });

await esbuild.build({
  entryPoints: ["src/index.ts"],
  bundle: true,
  outfile: "dist/roadmapkit.js",
  format: "iife",
  globalName: "RoadmapKit",
  minify: process.env.NODE_ENV === "production",
  target: "es2017",
  platform: "browser",
});

console.log("Widget built to dist/roadmapkit.js");
