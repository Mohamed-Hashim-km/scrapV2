import { createWriteStream } from "node:fs";
import { createHash } from "node:crypto";
import { access, mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { displayName, updateIdentityDocument, updateIdentityFlight, updateIdentityRuntime } from "./profile-identity.mjs";

const origin = "https://arshkhachatrian.com";
const project = fileURLToPath(new URL("../", import.meta.url));
const manifest = resolve(project, "reference/urls.txt");
const concurrency = 8;
const onlyMissing = process.argv.includes("--missing");
const profileChunkManifest = resolve(project, "reference/profile-chunks.json");
const previousProfileChunks = JSON.parse(await readFile(profileChunkManifest, "utf8"));
let profileChunks = Object.entries(previousProfileChunks);

const originalName = "Arsh Khachatrian";
const localImages = new Set([
  "/images/portrait.webp",
  "/images/portrait2.jpg",
  "/opengraph-image.jpg",
]);
const originalPreviewUrl = /https:\/\/arshkhachatrian\.com\/opengraph-image\.jpg(?:\?[^"\\\s]*)?/g;
const profilePaths = new Set([
  "/",
  "/index.txt",
  "/__next.__PAGE__.txt",
  "/__next._full.txt",
  "/__next._head.txt",
  "/__next._index.txt",
  "/manifest.webmanifest",
  "/_next/static/chunks/c42963eee32ec5c1.js",
  "/_next/static/chunks/4881949fc213495e.js",
]);
const licensePaths = new Set([
  "/license.html",
  "/license.txt",
  "/license/__next._full.txt",
  "/license/__next._head.txt",
  "/license/__next._index.txt",
  "/license/__next.license.__PAGE__.txt",
]);

function versionProfileChunks(text) {
  return profileChunks.reduce((updated, [original, versioned]) => {
    return updated.replaceAll(original, versioned).replaceAll(previousProfileChunks[original], versioned);
  }, text);
}

function updateFlightName(text) {
  return text.split("\n").map((line) => {
    // Length-prefixed Flight text can span script tags. Only edit JSON rows.
    if (!/^[0-9a-f]+:[\[{]/.test(line)) return line;
    return line
      .replaceAll(originalName + " · Creative Frontend Engineer", displayName + " · Creative Frontend Engineer")
      .replace(/("(?:name|property)":"(?:application-name|og:site_name)","content":")Arsh Khachatrian/g, "$1" + displayName)
      .replace(originalPreviewUrl, "/opengraph-image.jpg")
      .replace(/("property":"profile:first_name","content":")Arsh"/g, "$1" + displayName + '"')
      .replace(/("property":"profile:last_name","content":")Khachatrian"/g, '$1"')
      .replace(/("(?:name|property)":"(?:og|twitter):image:alt","content":")Arsh Khachatrian/g, "$1" + displayName)
      .replace(/("name":"apple-mobile-web-app-title","content":")AK\./g, "$1" + displayName[0] + ".");
  }).join("\n");
}

function updateHomeName(markup) {
  const glyph = (letter) => '<span class="hero-char"><span class="hero-echo">' + letter +
    '</span><span class="hero-glyph">' + letter + "</span></span>";

  return markup
    .replaceAll('aria-label="' + originalName + '"', 'aria-label="' + displayName + '"')
    .replace('<span>Arsh</span><span>Khachatrian</span>', "<span>" + displayName + "</span><span></span>")
    .replace([..."ARSH"].map(glyph).join(""), [...displayName.toUpperCase()].map(glyph).join(""))
    .replace([..."KHACHATRIAN"].map(glyph).join(""), "")
    .replace(
      '<span class="site-mark-text">A<span class="site-mark-long"><span>rsh<!-- --> </span></span>K<span class="site-mark-long"><span>hachatrian</span></span>',
      '<span class="site-mark-text">' + displayName[0] + '<span class="site-mark-long"><span>' +
      displayName.slice(1) + '<!-- --> </span></span><span class="site-mark-long"><span></span></span>',
    )
    .replace("<h2>" + originalName + "<!-- -->", "<h2>" + displayName + "<!-- -->")
    .replace(/<title>Arsh Khachatrian(?= ·)/, "<title>" + displayName)
    .replace(/(<meta (?:name|property)="(?:application-name|og:title|og:site_name|twitter:title)" content=")Arsh Khachatrian/g, "$1" + displayName)
    .replace(/(<meta (?:property|name)="(?:og|twitter):image" content=")[^"]+/g, "$1/opengraph-image.jpg")
    .replace('property="profile:first_name" content="Arsh"', 'property="profile:first_name" content="' + displayName + '"')
    .replace('property="profile:last_name" content="Khachatrian"', 'property="profile:last_name" content=""')
    .replace(/(<meta (?:name|property)="(?:og|twitter):image:alt" content=")Arsh Khachatrian/g, "$1" + displayName)
    .replace('name="apple-mobile-web-app-title" content="AK."', 'name="apple-mobile-web-app-title" content="' + displayName[0] + '."')
    .replace(/<script>self\.__next_f\.push\((.*?)\)<\/script>/gs, (script, argument) => {
      if (!argument.includes(originalName) && !argument.includes("apple-mobile-web-app-title")) return script;
      const [kind, text] = JSON.parse(argument);
      const updated = updateFlightName(text);
      if (updated === text) return script;
      const flight = JSON.stringify([kind, updated]).replaceAll("<", "\\u003c");
      return "<script>self.__next_f.push(" + flight + ")</script>";
    });
}

function updateProfile(pathname, text) {
  switch (pathname) {
    case "/":
      return versionProfileChunks(updateIdentityDocument(updateHomeName(text)));
    case "/license.html":
      return updateIdentityDocument(text, true);
    case "/manifest.webmanifest":
      return text
        .replace('"name":"Arsh Khachatrian -', '"name":"' + displayName + ' -')
        .replace('"short_name":"AK."', '"short_name":"' + displayName[0] + '."');
    case "/_next/static/chunks/c42963eee32ec5c1.js":
      return updateIdentityRuntime(text)
        .replace('title:"' + originalName + '"', 'title:"' + displayName + '"')
        .replace('firstName:"Arsh",lastName:"Khachatrian"', 'firstName:"' + displayName + '",lastName:""')
        .replaceAll("Hi Arsh,", "Hi " + displayName + ",");
    case "/_next/static/chunks/4881949fc213495e.js":
      return text
        .replace(/("aria-label":`\$\{e\} \$\{t\}`)(?!\.trim\(\))/, "$1.trim()")
        .replace(/(`\$\{o\.ENTRANCE\.firstName\} \$\{o\.ENTRANCE\.lastName\}`)(?!\.trim\(\))/g, "$1.trim()")
        .replace(/src:o\.ABOUT\.portrait2,alt:`[^\x60]+`\.trim\(\)/, 'src:o.ABOUT.portrait2,alt:"Profile portrait placeholder"');
    default:
      return licensePaths.has(pathname)
        ? updateIdentityFlight(text, true)
        : versionProfileChunks(updateIdentityFlight(updateFlightName(text)));
  }
}

const analyticsOrigin = /(?:www\.googletagmanager\.com|region1\.google-analytics\.com)/;
const runtimePatches = new Map([
  // Keep gesture haptics while respecting Chromium's user activation requirement.
  ["/_next/static/chunks/c42963eee32ec5c1.js", [
    '"function"==typeof navigator.vibrate&&window.matchMedia',
    '"function"==typeof navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive)&&window.matchMedia',
  ]],
  // The reference SVG renderer retains the default color for these gradient fills.
  ["/_next/static/chunks/aef356c78dd7cad3.js", [
    'g.startsWith("url")&&console.warn("SVGLoader: url access in attributes is not implemented."),g',
    "g",
  ]],
  ["/_next/static/chunks/339881357e68efda.js", [
    'default:console.warn("THREE.Color: Unknown color model "+t)',
    'default:!t.startsWith("url(")&&console.warn("THREE.Color: Unknown color model "+t)',
  ]],
]);

function stripFlightAnalytics(text) {
  return text
    .replace(/^:HC"https:\/\/(?:www\.googletagmanager\.com|region1\.google-analytics\.com)"\n/gm, "")
    .replace(/^([a-f\d]+):\[\[.*"https:\/\/www\.googletagmanager\.com\/gtag\/js[^\n]*$/gm, "$1:[]");
}

function stripDocumentAnalytics(markup) {
  return markup
    .replace(/<link rel="preconnect" href="https:\/\/(?:www\.googletagmanager\.com|region1\.google-analytics\.com)"\/>/g, "")
    .replace(/<script>self\.__next_f\.push\((.*?)\)<\/script>/gs, (script, argument) => {
      if (!analyticsOrigin.test(argument)) return script;
      const [kind, text] = JSON.parse(argument);
      const flight = JSON.stringify([kind, stripFlightAnalytics(text)]).replaceAll("<", "\\u003c");
      return "<script>self.__next_f.push(" + flight + ")</script>";
    });
}

function destination(url) {
  if (url.origin !== origin || url.username || url.password) {
    throw new Error("Unrecognized reference origin: " + url.href);
  }
  const pathname = decodeURIComponent(url.pathname);
  if (pathname.split("/").some((part) => part === ".." || part.includes("\\"))) {
    throw new Error("Invalid reference path: " + pathname);
  }

  switch (pathname) {
    case "/":
      return resolve(project, "reference/documents/index.html");
    case "/license.html":
      return resolve(project, "reference/documents/license.html");
    default:
      return resolve(project, "public/" + (pathname.startsWith("/_next/static/") ? "reference-runtime" : "") + pathname);
  }
}

async function download(url, file) {
  if (localImages.has(url.pathname)) {
    await access(file);
    return;
  }
  const html = file.endsWith(".html");
  const flight = file.endsWith(".txt");
  const patch = runtimePatches.get(url.pathname);
  const profile = profilePaths.has(url.pathname) || licensePaths.has(url.pathname);
  if (onlyMissing && !html && !flight && !patch && !profile) {
    try {
      await access(file);
      return;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
  }
  for (let attempt = 1; ; attempt++) {
    try {
      const response = await fetch(url, { redirect: "error", signal: AbortSignal.timeout(90000) });
      const isHtml = response.headers.get("content-type")?.startsWith("text/html") ?? false;
      if (!response.ok || !response.body || html !== isHtml) {
        await response.body?.cancel();
        throw new Error("Unexpected HTTP response: " + response.status + " " + response.headers.get("content-type"));
      }

      await mkdir(dirname(file), { recursive: true });
      if (html || flight || patch || profile) {
        const text = await response.text();
        let cleaned = text;
        if (html) cleaned = stripDocumentAnalytics(text);
        if (flight) cleaned = stripFlightAnalytics(text);
        if (patch) cleaned = text.replace(...patch);
        if (profile) cleaned = updateProfile(url.pathname, cleaned);
        await pipeline(Readable.from([cleaned]), createWriteStream(file + ".part"));
      } else {
        await pipeline(Readable.fromWeb(response.body), createWriteStream(file + ".part"));
      }
      await rename(file + ".part", file);
      return;
    } catch (error) {
      await rm(file + ".part", { force: true });
      if (attempt >= 3) throw new Error("Could not download " + url.href, { cause: error });
    }
  }
}

const sources = (await readFile(manifest, "utf8")).split(/\r?\n/).map((line) => line.trim())
  .filter((line) => line && !line.startsWith("#"));
const destinations = new Map();
for (const source of sources) {
  const url = new URL(source, origin);
  destinations.set(destination(url), url);
}

const queue = [...destinations.entries()];
async function applyLocalProfile() {
  async function apply(path, url) {
    const source = await readFile(path, "utf8");
    const updated = updateProfile(url.pathname, source);
    if (source !== updated) await writeFile(path, updated);
  }

  profileChunks = await Promise.all(Object.keys(previousProfileChunks).map(async (filename) => {
    const url = new URL("/_next/static/chunks/" + filename, origin);
    const path = destination(url);
    await apply(path, url);
    const hash = createHash("sha256").update(await readFile(path)).digest("hex").slice(0, 16);
    return [filename, hash + ".js"];
  }));

  for (const [path, url] of queue) {
    if (url.pathname.endsWith(".js")) continue;
    if (profilePaths.has(url.pathname) || licensePaths.has(url.pathname)) await apply(path, url);
  }

  const manifestText = JSON.stringify(Object.fromEntries(profileChunks), null, 2) + "\n";
  if (manifestText !== await readFile(profileChunkManifest, "utf8")) await writeFile(profileChunkManifest, manifestText);
}

if (process.argv.includes("--profile-only")) {
  await applyLocalProfile();
  console.log("Updated the local display name to " + displayName + ".");
  process.exit(0);
}
const errors = [];
await Promise.all(Array.from({ length: concurrency }, async () => {
  for (let file = queue.pop(); file; file = queue.pop()) {
    try {
      await download(file[1], file[0]);
    } catch (error) {
      errors.push(error);
    }
  }
}));
if (errors.length) throw new AggregateError(errors, "Reference asset sync failed");

await applyLocalProfile();
console.log("Synced " + destinations.size + " reference files.");
