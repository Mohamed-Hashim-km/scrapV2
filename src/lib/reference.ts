import { readFile } from "node:fs/promises";
import { join } from "node:path";

const documents = {
  home: "index.html",
  license: "license.html",
} as const;

export async function referenceDocument(name: keyof typeof documents) {
  const html = await readFile(join(process.cwd(), "reference", "documents", documents[name]), "utf8");
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
