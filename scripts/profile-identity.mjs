export const displayName = "Hashim";
export const contactEmail = "connect.hashimkm@gmail.com";

const oldEmail = "arshak.kh.work@gmail.com";
const sourceSite = "https://arshkhachatrian.com";
const sourcePerson = sourceSite + "/#person";
const sourceLicense = sourceSite + "/license.html#acquire";
const profileId = "/#hashim";
const inlineFlight = /<script>self\.__next_f\.push\((.*?)\)<\/script>/gs;

const legacySocialPath = "(?:www\\.instagram\\.com/arsh\\.khachatrian|www\\.linkedin\\.com/in/arshak-khachatrian)";
const legacySocialItem = new RegExp('<li><a href="https://' + legacySocialPath + '"[^>]*>.*?</a></li>', "g");

function updateSchema(text) {
  const schema = JSON.parse(text);
  const graph = schema["@graph"];
  const original = graph.findIndex((entry) => entry["@id"] === sourcePerson);

  if (original !== -1) {
    const { name } = graph[original];
    // The source person remains the rights holder for the original works.
    graph[original] = { "@type": "Person", "@id": sourcePerson, name, url: sourceSite };
  }
  if (!graph.some((entry) => entry["@id"] === profileId)) {
    graph.push({
      "@type": "Person",
      "@id": profileId,
      name: displayName,
      givenName: displayName,
      url: "/",
      email: "mailto:" + contactEmail,
      image: {
        "@type": "ImageObject",
        "@id": "/#hashim-portrait",
        url: "/images/portrait2.jpg",
        caption: "Profile portrait placeholder",
      },
    });
  }

  const profile = graph.find((entry) => entry["@type"] === "ProfilePage");
  if (profile) {
    profile["@id"] = "/#profile";
    profile.url = "/";
    profile.name = profile.name.replace(/^Arsh Khachatrian/, displayName);
    profile.mainEntity = { "@id": profileId };
    profile.isPartOf = { "@id": "/#website" };
    profile.primaryImageOfPage = { "@id": "/#hashim-portrait" };
  }

  const website = graph.find((entry) => entry["@type"] === "WebSite");
  if (website) {
    website["@id"] = "/#website";
    website.url = "/";
    website.name = displayName;
    website.author = { "@id": profileId };
    website.publisher = { "@id": profileId };
  }

  return JSON.stringify(schema);
}

function updateSchemaFrame(text, updateRows) {
  const frame = /(^|\n)([\da-f]+):T([\da-f]+),(?=\{"@context":"https:\/\/schema\.org","@graph":)/.exec(text);
  if (!frame) return updateRows(text);

  const dataOffset = frame.index + frame[0].length;
  const remaining = Buffer.from(text.slice(dataOffset));
  const originalLength = Number.parseInt(frame[3], 16);
  const updated = updateSchema(remaining.subarray(0, originalLength).toString("utf8"));
  const header = frame[1] + frame[2] + ":T" + Buffer.byteLength(updated).toString(16) + ",";

  return updateRows(text.slice(0, frame.index)) + header + updated + updateRows(remaining.subarray(originalLength).toString("utf8"));
}

export function updateIdentityFlight(text, license = false) {
  if (license) {
    return updateSchemaFrame(text, rows => rows.replaceAll(
      '"href":"mailto:' + oldEmail + '","children":"' + oldEmail + '"',
      '"href":"' + sourceLicense + '","children":"the original licensing contact"',
    ).replaceAll("Image license - Arsh Khachatrian", "Image license - " + displayName)
      .replace(/("(?:name|property)":"(?:application-name|og:site_name)","content":")Arsh Khachatrian/g, "$1" + displayName));
  }

  return updateSchemaFrame(text, rows => rows
    .replaceAll(oldEmail, contactEmail)
    .replace(/("name":"(?:author|creator|publisher)","content":")Arsh Khachatrian/g, "$1" + displayName)
    .replaceAll("Arsh Khachatrian,Arshak Khachatrian,", displayName + ",")
    .replaceAll('"rel":"author","href":"' + sourceSite + '"', '"rel":"author","href":"/#about"')
    .replaceAll('"rel":"canonical","href":"' + sourceSite + '"', '"rel":"canonical","href":"/"')
    .replaceAll('"property":"og:url","content":"' + sourceSite + '"', '"property":"og:url","content":"/"')
    .replaceAll('"property":"profile:username","content":"dreammmr"', '"property":"profile:username","content":""'));
}

function updateDocumentFlight(markup, license) {
  const entries = Array.from(markup.matchAll(inlineFlight), ([, argument]) => JSON.parse(argument));
  const payload = entries.filter(([kind]) => kind === 1).map(([, part]) => part).join("");
  const updated = updateIdentityFlight(payload, license);
  if (updated === payload) return markup;

  // Flight text frames can span multiple inline scripts. Emit the rewritten stream as one chunk.
  let emitted = false;
  return markup.replace(inlineFlight, (script, argument) => {
    if (JSON.parse(argument)[0] !== 1) return script;
    if (emitted) return "";
    emitted = true;
    const flight = JSON.stringify([1, updated]).replaceAll("<", "\\u003c");
    return "<script>self.__next_f.push(" + flight + ")</script>";
  });
}

export function updateIdentityDocument(markup, license = false) {
  const document = markup.replace(
    /<script type="application\/ld\+json">([^<]*)<\/script>/,
    (_, data) => '<script type="application/ld+json">' + updateSchema(data).replaceAll("<", "\\u003c") + "</script>",
  );
  const [content, suffix = ""] = document.split(/(?=<script>\(self\.__next_f=)/, 2);
  const updated = license
    ? content
      .replaceAll('<a href="mailto:' + oldEmail + '">' + oldEmail + "</a>", '<a href="' + sourceLicense + '">the original licensing contact</a>')
      .replaceAll("Image license - Arsh Khachatrian", "Image license - " + displayName)
      .replace(/(<meta (?:name|property)="(?:application-name|og:site_name)" content=")Arsh Khachatrian/g, "$1" + displayName)
    : content
      .replaceAll(oldEmail, contactEmail)
      .replace(legacySocialItem, "")
      .replace(/(<meta name="(?:author|creator|publisher)" content=")Arsh Khachatrian/g, "$1" + displayName)
      .replaceAll("Arsh Khachatrian,Arshak Khachatrian,", displayName + ",")
      .replaceAll('<link rel="author" href="' + sourceSite + '"', '<link rel="author" href="/#about"')
      .replaceAll('<link rel="canonical" href="' + sourceSite + '"', '<link rel="canonical" href="/"')
      .replaceAll('<meta property="og:url" content="' + sourceSite + '"', '<meta property="og:url" content="/"')
      .replaceAll('property="profile:username" content="dreammmr"', 'property="profile:username" content=""');

  return updateDocumentFlight(updated + suffix, license);
}

export function updateIdentityRuntime(text) {
  return text
    .replaceAll(oldEmail, contactEmail)
    .replace(/,\{label:"(?:IG|LI)",name:"[^"]+",handle:"[^"]+",href:"[^"]+"\}/g, "");
}
