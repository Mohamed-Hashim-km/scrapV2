// Render this same text alternative in the static document and in the client
// bundle so screen readers can navigate the portfolio without using WebGL.
export function accessibleProfile(h, data) {
  const { ABOUT, ABOUT_JOURNEY, WEB_PROJECTS, PHOTOS, CONTACT, SOCIALS, PLAYLISTS } = data;
  return h("article", { className: "sr-only", "aria-label": "About this site" },
    h("h2", null, ABOUT.title, " · ", ABOUT.line),
    h("p", null, ABOUT.detail),
    h("section", null, h("h2", null, "Experience and projects"),
      h("ul", null, WEB_PROJECTS.map(project =>
        h("li", { key: project.id },
          h("h3", null, project.title, " (", project.year, ")"),
          h("p", null, project.detail),
          project.href && h("a", { href: project.href, tabIndex: -1 }, project.hrefLabel),
        )))),
    h("section", null, h("h2", null, "Skills"),
      h("ul", null, PHOTOS.map(skill =>
        h("li", { key: skill.id }, skill.caption, " · ", skill.tags.join(", "))))),
    h("section", null, h("h2", null, "Background"),
      h("ol", null, ABOUT_JOURNEY.path.map(step =>
        h("li", { key: step.title }, h("h3", null, step.mark, " · ", step.title), h("p", null, step.body))))),
    h("section", null, h("h2", null, "Team leadership"),
      h("p", null, ABOUT_JOURNEY.leadership.lede), h("p", null, ABOUT_JOURNEY.leadership.series.body)),
    h("section", null, h("h2", null, "Listening"),
      h("ul", null, PLAYLISTS.map(track =>
        h("li", { key: track.id }, h("a", { href: track.href, tabIndex: -1 }, track.title, " by ", track.artist))))),
    h("section", null,
      h("h2", null, "Contact"),
      h("p", null, CONTACT.lede),
      h("a", { href: "mailto:" + CONTACT.email, tabIndex: -1 }, CONTACT.email),
      h("ul", null, SOCIALS.map(link =>
        h("li", { key: link.label }, h("a", { href: link.href, tabIndex: -1 }, link.name, " ", link.handle))))),
  );
}
