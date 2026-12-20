import { readFile } from "node:fs/promises";
import { join } from "node:path";

const documents = {
  home: "index.html",
  license: "license.html",
} as const;
const presentation =
  '<link rel="stylesheet" href="/portfolio-typography.css">' +
  '<link rel="stylesheet" href="/portfolio-theme.css">' +
  '<link rel="stylesheet" href="/portfolio-skills.css">';

export async function referenceDocument(name: keyof typeof documents) {
  const html = await readFile(join(process.cwd(), "reference", "documents", documents[name]), "utf8");
  // The home document already loads this stylesheet with Inter's font faces.
  const fonts = name === "license" ? '<link rel="stylesheet" href="/_next/static/chunks/c1342fee119bb3cc.css">' : "";
  return new Response(html.replace("</head>", fonts + presentation + "</head>"), {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
