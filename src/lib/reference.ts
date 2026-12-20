import { readFile } from "node:fs/promises";
import { join } from "node:path";

const documents = {
  home: "index.html",
  license: "license.html",
} as const;
const presentation =
  '<link rel="preload" href="/fonts/syne-latin.woff2" as="font" type="font/woff2" crossorigin="">' +
  '<link rel="stylesheet" href="/portfolio-typography.css">' +
  '<link rel="stylesheet" href="/portfolio-theme.css">' +
  '<link rel="stylesheet" href="/portfolio-skills.css">';

export async function referenceDocument(name: keyof typeof documents) {
  const html = await readFile(join(process.cwd(), "reference", "documents", documents[name]), "utf8");
  return new Response(html.replace("</head>", presentation + "</head>"), {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
