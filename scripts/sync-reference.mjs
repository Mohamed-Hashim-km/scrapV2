import { createWriteStream } from "node:fs";
import { createHash } from "node:crypto";
import { access, mkdir, readFile, rename, rm, writeFile } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";
import { fileURLToPath } from "node:url";
import { description, displayName, fullName } from "./profile-content.mjs";
import { updateIdentityDocument, updateIdentityFlight } from "./profile-identity.mjs";
import { updateProfileInterface, updateContentModule } from "./profile-runtime.mjs";
import { updateMusicRuntime } from "./profile-music.mjs";
import { updateSceneRuntime } from "./profile-scene.mjs";

const origin = "https://arshkhachatrian.com";
const project = fileURLToPath(new URL("../", import.meta.url));
const manifest = resolve(project, "reference/urls.txt");
const concurrency = 8;
const onlyMissing = process.argv.includes("--missing");
const profileChunkManifest = resolve(project, "reference/profile-chunks.json");
const previousProfileChunks = JSON.parse(await readFile(profileChunkManifest, "utf8"));
let profileChunks = Object.entries(previousProfileChunks);

const sceneFile = "aef356c78dd7cad3.js";
const loaderFile = "f960fd8ba81269ab.js";
const chunkRoot = "/_next/static/chunks/";
const profileFiles = [sceneFile, loaderFile, "c42963eee32ec5c1.js", "4881949fc213495e.js"];
const profilePaths = new Set([
  "/",
  "/index.txt",
  "/__next.__PAGE__.txt",
  "/__next._full.txt",
  "/__next._head.txt",
  "/__next._index.txt",
  "/manifest.webmanifest",
  ...profileFiles.map(name => chunkRoot + name),
]);

function versionProfileChunks(text) {
  return profileChunks.reduce((updated, [original, versioned]) => {
    const previous = previousProfileChunks[original] ?? original;
    return updated.replaceAll(original, versioned).replaceAll(previous, versioned);
  }, text);
}

function updateProfile(pathname, text) {
  switch (pathname) {
    case "/":
      return versionProfileChunks(updateIdentityDocument(text));
    case "/manifest.webmanifest":
      return JSON.stringify({
        ...JSON.parse(text),
        name: fullName + " - Full Stack Developer",
        short_name: "Hashim",
        description,
        categories: ["portfolio", "productivity"],
      });
    case chunkRoot + "c42963eee32ec5c1.js":
      return updateContentModule(text);
    case chunkRoot + "4881949fc213495e.js":
      return updateMusicRuntime(updateProfileInterface(text), pathname);
    case chunkRoot + sceneFile:
      return updateMusicRuntime(updateSceneRuntime(text), pathname);
    case chunkRoot + loaderFile:
      return versionProfileChunks(text);
    default:
      return versionProfileChunks(updateIdentityFlight(text));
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
    default:
      return resolve(project, "public/" + (pathname.startsWith("/_next/static/") ? "reference-runtime" : "") + pathname);
  }
}

async function download(url, file) {
  const html = file.endsWith(".html");
  const flight = file.endsWith(".txt");
  const patch = runtimePatches.get(url.pathname);
  const profile = profilePaths.has(url.pathname);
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

  // The lazy loader embeds the scene filename. Hash the scene before its loader.
  profileChunks = [];
  for (const filename of profileFiles) {
    const url = new URL(chunkRoot + filename, origin);
    const path = destination(url);
    await apply(path, url);
    const hash = createHash("sha256").update(await readFile(path)).digest("hex").slice(0, 16);
    profileChunks.push([filename, hash + ".js"]);
  }

  for (const [path, url] of destinations) {
    if (url.pathname.endsWith(".js")) continue;
    if (profilePaths.has(url.pathname)) await apply(path, url);
  }

  const manifestText = JSON.stringify(Object.fromEntries(profileChunks), null, 2) + "\n";
  if (manifestText !== await readFile(profileChunkManifest, "utf8")) await writeFile(profileChunkManifest, manifestText);
}

if (process.argv.includes("--profile-only")) {
  await applyLocalProfile();
  console.log("Updated the local portfolio for " + displayName + ".");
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
