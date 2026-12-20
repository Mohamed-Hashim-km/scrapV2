import { readdirSync } from "node:fs";
import { join, relative, sep } from "node:path";
import type { NextConfig } from "next";
import profileChunks from "./reference/profile-chunks.json";

const runtime = "/reference-runtime";
const staticRoot = "/_next/static";

function runtimeAssets() {
  const directory = join(process.cwd(), "public", runtime, staticRoot);
  return readdirSync(directory, { withFileTypes: true, recursive: true })
    .filter((entry) => entry.isFile() && !entry.name.endsWith(".part"))
    .map((entry) => {
      const file = relative(directory, join(entry.parentPath, entry.name));
      return staticRoot + "/" + file.split(sep).join("/");
    });
}

const nextConfig: NextConfig = {
  devIndicators: false,
  outputFileTracingIncludes: {
    "/": ["./reference/documents/index.html"],
    "/license": ["./reference/documents/license.html"],
  },
  async rewrites() {
    return {
      beforeFiles: [
        ...runtimeAssets().map((source) => ({ source, destination: runtime + source })),
        // The entry point and its lazy scene loader both use the profile's content hashes.
        ...Object.entries(profileChunks).map(([original, versioned]) => ({
          source: staticRoot + "/chunks/" + versioned,
          destination: runtime + staticRoot + "/chunks/" + original,
        })),
        { source: "/license.html", destination: "/license" },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
};

export default nextConfig;
