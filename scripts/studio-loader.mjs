// Render the same first frame in the static document and the client bundle.
// Keep this function self-contained because profile-runtime serializes it.
export function studioLoader(h, name, { percent = 0, opening = false } = {}) {
  const value = opening ? 100 : Math.max(0, Math.min(99, Math.round(percent)));
  const gradient = (id, start, end) => h("linearGradient", {
    id, x1: "25%", y1: "0%", x2: "75%", y2: "100%",
  }, h("stop", { stopColor: start }), h("stop", { offset: "100%", stopColor: end }));

  // Each layer has its own beveled edge and lifts independently.
  const face = "M13 45 73 15Q80 11 87 15L147 45Q155 49 147 53L87 83Q80 87 73 83L13 53Q5 49 13 45Z";
  const edge = "M9 49V58Q9 61 13 63L73 93Q80 97 87 93L147 63Q151 61 151 58V49Z";
  function layer(y, top = false) {
    return h("g", { transform: "translate(0 " + y + ")" },
      h("g", { className: "studio-loader-layer" },
        h("path", { d: edge, fill: top ? "url(#loader-amber)" : "#152336",
          stroke: top ? "#e09a16" : "#46617b", strokeWidth: 1.2 }),
        h("path", { d: face, fill: top ? "url(#loader-gold)" : "url(#loader-steel)",
          stroke: top ? "#ffe898" : "#7895ae", strokeWidth: 1.5 }),
        top
          ? h("path", { d: "M66 37 46 47 66 57M94 41 114 51 94 61M90 33 70 65",
            fill: "none", stroke: "#182233", strokeWidth: 6, strokeLinecap: "round", strokeLinejoin: "round" })
          : h("path", { d: "M119 72 126 68.5M132 65.5 137 63",
            fill: "none", stroke: "#ffd062", strokeWidth: 2.4, strokeLinecap: "round" })));
  }

  return h("div", { className: "studio-loader", "data-opening": opening },
    h("div", { className: "studio-loader-content" },
      h("svg", { className: "studio-loader-stack", viewBox: "0 0 160 160", "aria-hidden": true },
        h("defs", null,
          gradient("loader-steel", "#48617e", "#1d2c43"),
          gradient("loader-gold", "#ffe589", "#ffb414"),
          gradient("loader-amber", "#ffcc46", "#bc6b08")),
        layer(48), layer(24), layer(0, true)),
      h("p", { className: "studio-loader-brand", "aria-hidden": true }, name, h("span", null, ".")),
      h("div", { className: "studio-loader-meter", role: "progressbar", "aria-label": "Loading studio",
        "aria-valuenow": value, "aria-valuemin": 0, "aria-valuemax": 100 },
        h("div", { className: "studio-loader-track" },
          h("div", { style: { transform: "scaleX(" + value / 100 + ")" } })),
        h("div", { className: "studio-loader-caption" },
          h("span", null, opening ? "Studio ready" : "Loading studio"),
          h("span", null, value + "%")))));
}
