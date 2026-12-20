// The reference scene positions and animates both lanes together. Reuse its
// scroll handler and tab navigation while replacing the second lane's content.
function createSkillsPanel({ jsx, jsxs }, useTouchScroll, profile) {
  return function SkillsPanel() {
    const scrollRef = useTouchScroll();
    const practice = profile.WORKS_PRACTICES.photos;
    return jsxs("section", {
      ref: scrollRef,
      className: "work-index skill-index",
      "aria-label": practice.title,
      tabIndex: 0,
      children: [
        jsx("p", {
          className: "work-index-cue",
          children: jsx("span", { children: practice.cue }),
        }),
        jsx("ul", {
          className: "work-index-list",
          children: profile.PHOTOS.map((group, index) => jsxs("li", {
            className: "skill-row",
            style: { "--i": index },
            children: [
              jsx("span", { className: "work-index-no", "aria-hidden": true, children: group.index }),
              jsxs("div", {
                className: "work-index-main",
                children: [
                  jsx("h3", { className: "work-index-title", children: group.caption }),
                  jsx("p", { className: "work-index-excerpt", children: group.detail }),
                ],
              }),
              jsx("div", {
                className: "work-index-tags",
                children: group.tags.map(tag => jsx("span", { children: tag }, tag)),
              }),
            ],
          }, group.id)),
        }),
      ],
    });
  };
}

function replaceGallery(text) {
  const start = text.indexOf(text.includes("const SkillsPanel=") ? "const SkillsPanel=" : "let ab={balcony:");
  const end = text.indexOf("function aS(){", start);
  if (start < 0 || end < 0) throw new Error("Could not locate the works gallery in the reference scene.");

  // R is the JSX runtime, ar handles touch scrolling, and oP is the profile.
  const panel = `const SkillsPanel=(${createSkillsPanel.toString()})(R,ar,oP);`;
  return (text.slice(0, start) + panel + text.slice(end))
    .replace("var f=w,ad=g.i(74080);", "var f=w;")
    .replace("peek:oP.PHOTOS.flatMap(g=>g.thumb??g.src??[]).slice(0,3),", "")
    .replace("children:(0,R.jsx)(aw,{})", "children:(0,R.jsx)(SkillsPanel,{})")
    .replace('className:"works-lane-body",onScrollCapture:', 'className:"works-lane-body",inert:!I,onScrollCapture:')
    .replace(/function ct\(\)\{let g=\(0,Cp\.useStore\)\(g=>g\.introDone\)[\s\S]*?(?=let cl=\[2\.1,4\.4,25\.4\])/, "")
    .replace("(0,R.jsx)(ct,{}),", "")
    .replace('eS.preload("/models/camera-fujifilm/scene.gltf"),', "")
    .replace(/\(0,R\.jsx\)\(cs,\{position:\[[^\]]+\],id:"camera-fujifilm",[^}]+\}\),/, "");
}

export function updateSceneRuntime(text) {
  return replaceGallery(text)
    // Keep the decorative sun while removing the old guesthouse wordmark.
    .replace('nj("/images/par.svg")', "nj()")
    .replace("  \\xb7  BJNI  →", "  →")
    // The original Instagram glyph is drawn directly onto the CTA texture.
    .replace(
      /e\.strokeStyle="#16120e",e\.lineWidth=9,e\.beginPath\(\),e\.roundRect\(96,98,104,104,30\).*?e\.textBaseline="middle",/,
      'e.fillStyle="#16120e",e.textBaseline="middle",e.font=`700 104px ${A}`,e.fillText("in",92,150),',
    )
    // Use the scene's canvas text fitter for the longer leadership labels.
    .replace('l.font=`italic 400 132px ${i}`,nt(l,0),l.fillStyle=iA,l.fillText(oP.PARADISO.line,6,c)',
      'nt(l,0),no(l,oP.PARADISO.line,size=>`italic 400 ${size}px ${i}`,132,2028),l.fillStyle=iA,l.fillText(oP.PARADISO.line,6,c)')
    .replace('l.font=`700 128px ${o}`,nt(l,2.56),l.fillStyle=iA,l.fillText(g.title.toUpperCase(),C+112,e)',
      'nt(l,2.56),no(l,g.title.toUpperCase(),size=>`700 ${size}px ${o}`,128,874),l.fillStyle=iA,l.fillText(g.title.toUpperCase(),C+112,e)')
    .replace('e.font=A(700,38),ic(e,2.28),e.fillStyle=io,e.fillText(I.name.toUpperCase(),170+t,g)',
      'ic(e,2.28),no(e,I.name.toUpperCase(),size=>A(700,size),38,1220-t),e.fillStyle=io,e.fillText(I.name.toUpperCase(),170+t,g)');
}
