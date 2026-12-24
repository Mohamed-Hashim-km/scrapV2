import { createElement } from "react";
import { renderToString } from "react-dom/server";
import { accessibleProfile } from "./profile-accessibility.mjs";
import { studioLoader } from "./studio-loader.mjs";
import { contactEmail, description, displayName, fullName, profile, site, studioCopy, title } from "./profile-content.mjs";

const { CONTACT, ENTRANCE, SOCIALS } = profile;
const inlineFlight = /<script>self\.__next_f\.push\((.*?)\)<\/script>/gs;
const preview = site + "/portfolio-preview.png";

const metadata = {
  "application-name": fullName,
  "apple-mobile-web-app-title": "H.",
  author: fullName,
  creator: fullName,
  publisher: fullName,
  description,
  keywords: [fullName, "Full Stack Developer", "Kerala", "India", ...profile.ABOUT_JOURNEY.toolbox].join(","),
  "profile:first_name": "Mohamed Hashim",
  "profile:last_name": "KM",
  "profile:username": "hashimkm",
  "og:site_name": fullName,
  "og:locale": "en_IN",
  "og:url": site + "/",
  "og:title": title,
  "og:description": description,
  "og:image": preview,
  "og:image:alt": title,
  "og:image:type": "image/png",
  "twitter:title": title,
  "twitter:description": description,
  "twitter:image": preview,
  "twitter:image:alt": title,
  "twitter:image:type": "image/png",
};
const schema = JSON.stringify({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage", "@id": site + "/#profile", url: site + "/",
      name: title, description, inLanguage: "en-IN", mainEntity: { "@id": site + "/#hashim" },
    },
    {
      "@type": "Person", "@id": site + "/#hashim", url: site + "/",
      name: fullName, jobTitle: "Full Stack Developer", email: "mailto:" + contactEmail,
      image: site + profile.ABOUT.portrait, knowsAbout: profile.ABOUT_JOURNEY.toolbox,
      worksFor: { "@type": "Organization", name: "Megamind Advertising Pvt. Ltd." },
      address: { "@type": "PostalAddress", addressLocality: "Ernakulam", addressRegion: "Kerala", addressCountry: "IN" },
      sameAs: SOCIALS.filter(link => ["LI", "GH", "IG"].includes(link.label)).map(link => link.href),
    },
  ],
});

function updateRows(text) {
  return text
    // Skip the old Jost and Playfair preloads in both the Flight data and HTML.
    .replace(/^:HL\["\/_next\/static\/media\/(?:2a65768255d6b625|70e3db2de7f94926|81cef6a21128489e)[^\n]*\n/gm, "")
    .replace(/("title","[^"]+",\{"children":)"[^"]+"/g, "$1" + JSON.stringify(title))
    .replace(/\["\$","meta","[^"]+",\{"name":"twitter:(?:creator|site)","content":"[^"]*"\}\],?/g, "")
    .replace(/("(?:name|property)":"([^"]+)","content":)"[^"]*"/g,
      (entry, prefix, key) => Object.hasOwn(metadata, key) ? prefix + JSON.stringify(metadata[key]) : entry)
    .replace(/"rel":"canonical","href":"[^"]*"/g, '"rel":"canonical","href":"' + site + '/"')
    .replace(/"rel":"author","href":"[^"]*"/g, '"rel":"author","href":"/#about"');
}

export function updateIdentityFlight(text) {
  // The JSON-LD row is byte-length prefixed and can span several script tags.
  const frame = /(^|\n)([\da-f]+):T([\da-f]+),(?=\{"@context":"https:\/\/schema\.org")/.exec(text);
  if (!frame) return updateRows(text);
  const remaining = Buffer.from(text.slice(frame.index + frame[0].length));
  const header = frame[1] + frame[2] + ":T" + Buffer.byteLength(schema).toString(16) + ",";
  return updateRows(text.slice(0, frame.index)) + header + schema +
    updateRows(remaining.subarray(Number.parseInt(frame[3], 16)).toString("utf8"));
}

function updateDocumentFlight(markup) {
  const entries = Array.from(markup.matchAll(inlineFlight), ([, argument]) => JSON.parse(argument));
  const payload = entries.filter(([kind]) => kind === 1).map(([, part]) => part).join("");
  const updated = updateIdentityFlight(payload);
  if (updated === payload) return markup;
  let emitted = false;
  return markup.replace(inlineFlight, (script, argument) => {
    if (JSON.parse(argument)[0] !== 1) return script;
    if (emitted) return "";
    emitted = true;
    const flight = JSON.stringify([1, updated]).replaceAll("<", "\\u003c");
    return "<script>self.__next_f.push(" + flight + ")</script>";
  });
}

function menuLinks() {
  return renderToString(createElement("ul", { className: "site-menu-socials", "aria-label": "Elsewhere" },
    SOCIALS.map(link => createElement("li", { key: link.label },
      createElement("a", { href: link.href, target: "_blank", rel: "noreferrer", tabIndex: -1 },
        link.name, createElement("span", { "aria-hidden": true }, "↗"))))));
}

function html(text) {
  return text.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll('"', "&quot;");
}

function updateHero(content) {
  const glyph = letter => '<span class="hero-char"><span class="hero-echo">' + letter +
    '</span><span class="hero-glyph">' + letter + "</span></span>";
  const roleText = ENTRANCE.roles.map(role => [role.lead, role.mark, role.tail].join(" ")).join(", ");
  let roleNumber = 0;
  return content
    .replace('aria-label="Arsh Khachatrian"', 'aria-label="' + displayName + '"')
    .replace('<span>Arsh</span><span>Khachatrian</span>', "<span>" + displayName + "</span><span></span>")
    .replace([..."ARSH"].map(glyph).join(""), [...displayName.toUpperCase()].map(glyph).join(""))
    .replace([..."KHACHATRIAN"].map(glyph).join(""), "")
    .replace(/<span class="site-mark-text">.*?(?=<span class="site-mark-dot")/,
      '<span class="site-mark-text">H<span class="site-mark-long"><span>ashim<!-- --> </span></span><span class="site-mark-long"><span></span></span>')
    .replaceAll("Photographs &amp; interfaces", html(ENTRANCE.kicker))
    .replace(/(<p class="hero-role"><span class="sr-only">).*?<\/span>/, "$1" + html(roleText) + "</span>")
    .replace(/(<span class="hero-word[^"]*" style="--wi:\d"><span>)[^<]*/g, (_, prefix) => {
      const role = ENTRANCE.roles[Math.floor(roleNumber / 3) % ENTRANCE.roles.length];
      return prefix + html([role.lead, role.mark, role.tail][roleNumber++ % 3]);
    })
    .replace("Based in Valencia // Working worldwide", ENTRANCE.based)
    .replace(">Explore the entrance</span>", ">" + ENTRANCE.explore + "</span>")
    .replaceAll("39.474444° N, 0.375478° W", ENTRANCE.coords)
    .replaceAll("Valencia", ENTRANCE.city)
    .replace("--:--</span></span><span>Paradiso</span>", "--:--</span></span><span>India</span>")
    .replaceAll("Paradiso", "Leadership");
}

export function updateIdentityDocument(markup) {
  const [content, suffix = ""] = markup.split(/(?=<script>\(self\.__next_f=)/, 2);
  const updated = studioCopy(content)
    .replace(/<link rel="preload" href="\/_next\/static\/media\/(?:2a65768255d6b625|70e3db2de7f94926|81cef6a21128489e)[^>]*>/g, "")
    .replace(/<div class="(?:il|studio-loader)" [\s\S]*?(?=<div class="entrance" )/,
      () => renderToString(studioLoader(createElement, ENTRANCE.firstName)))
    .replace(/(<span class="rhint-text"><em>)[^<]*<\/em><strong>[^<]*/,
      "$1" + html(profile.ROOM_HINT.kicker) + "</em><strong>" + html(profile.ROOM_HINT.body))
    .replace(/<script type="application\/ld\+json">[^<]*<\/script>/, () =>
      '<script type="application/ld+json">' + schema + "</script>")
    .replace(/<title>.*?<\/title>/, "<title>" + html(title) + "</title>")
    .replace(/<meta name="twitter:(?:site|creator)" content="[^"]*"\/>/g, "")
    .replace(/(<meta (?:name|property)="([^"]+)" content=")[^"]*/g,
      (entry, prefix, key) => Object.hasOwn(metadata, key) ? prefix + html(metadata[key]) : entry)
    .replace(/<link rel="author" href="[^"]*"/, '<link rel="author" href="/#about"')
    .replace(/<link rel="canonical" href="[^"]*"/, '<link rel="canonical" href="' + site + '/"')
    .replace(/<article class="sr-only" aria-label="About this site">.*?<\/article>/s, () =>
      renderToString(accessibleProfile(createElement, profile)))
    .replace(/<ul class="site-menu-socials".*?<\/ul>/s, menuLinks)
    .replaceAll(/arshak\.kh\.work@gmail\.com|connect\.hashimkm@gmail\.com/g, contactEmail)
    .replaceAll("Open to a frontend lead role", CONTACT.status)
    .replaceAll("Replies within two days", CONTACT.replies)
    .replace('aria-label="Play music"', 'aria-label="Play preview"')
    .replace(">Image license</a>", ">Credits</a>")
    .replace(">Photography</span>", ">Skills</span>")
    .replace(">Web</span>", ">Projects</span>");
  return updateDocumentFlight(updateHero(updated) + suffix);
}
