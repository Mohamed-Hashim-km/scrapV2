import { createParts, createStudioDesk } from "./studio-desk.mjs";
import { createFacadeMaterial, createStudioSet } from "./studio-models.mjs";
import { createDeveloper } from "./studio-developer.mjs";
import { createDisplay } from "./studio-display.mjs";
import { frameDesk } from "./studio-controls.mjs";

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

function createStudioComponent({ jsx, jsxs, Fragment }, React, THREE, useThree, useFrame,
  navigation, parts, makeDesk, makeSet, makeDisplay, makeDeveloper, focusDesk) {
  return function Studio() {
    const { inside, outside, fitEntrance } = React.useMemo(() => makeSet(THREE, parts), []);
    const { desk, displays, head } = React.useMemo(() => makeDesk(THREE, parts, makeDisplay, makeDeveloper), []);
    const aspect = useThree(({ size }) => size.width / Math.max(1, size.height));
    const canvas = useThree(state => state.gl.domElement);
    React.useLayoutEffect(() => fitEntrance(aspect), [aspect, fitEntrance]);
    const active = navigation.useStore(state =>
      state.insideRoom && !state.activeSection && !state.activeStory && !state.menuOpen);
    const drag = React.useRef(null);
    const hover = React.useRef(null);
    const { useStore } = navigation;
    useFrame((_, dt) => {
      if (!active) return;
      const yaw = drag.current?.yaw ?? useStore.getState().deskYaw ?? 0;
      desk.rotation.y = THREE.MathUtils.damp(desk.rotation.y, yaw, 20, dt);
      head.rotation.y = THREE.MathUtils.damp(head.rotation.y, -.38 * (hover.current ?? 0), 8, dt);
    });
    const highlight = React.useCallback(side => {
      if (hover.current === side) return;
      hover.current = side;
      for (const display of displays) {
        const lit = display.side === side;
        display.rim.material.color.set(lit ? display.accent : "#697b96");
        display.face.material.color.setScalar(lit ? 1.32 : 1);
      }
    }, [displays]);
    // Keep tracking a captured drag beyond the model's silhouette. Reserve
    // the room's drag lock at press time, before touch-look can start.
    React.useEffect(() => {
      if (!active) return;
      function move(event) {
        const press = drag.current;
        if (!press || event.pointerId !== press.id) return;
        const dx = event.clientX - press.x;
        if (!press.moved && Math.hypot(dx, event.clientY - press.y) < press.threshold) return;
        press.moved = true;
        press.yaw = THREE.MathUtils.clamp(press.start + dx * 2 / Math.min(canvas.clientWidth, 860), -.36, .36);
        canvas.style.cursor = "grabbing";
        highlight(null);
      }
      function finish(event) {
        const press = drag.current;
        if (!press || (event?.pointerId != null && press.id !== event.pointerId)) return;
        const released = event?.type === "pointerup";
        if (released) move(event);
        drag.current = null;
        if (canvas.hasPointerCapture(press.id)) canvas.releasePointerCapture(press.id);
        canvas.style.cursor = "";
        highlight(null);
        useStore.setState({ isDragging: false, deskYaw: released ? press.yaw : press.start });
        const state = useStore.getState();
        if (!released || press.moved || performance.now() - press.time > 1500 ||
          !state.insideRoom || state.menuOpen || state.activeSection || state.activeStory) return;
        if (press.monitor != null) {
          displays.find(display => display.side === press.monitor).switchFile();
          if (state.cameraPreset !== null) focusDesk(state);
        } else if (state.cameraPreset === null) navigation.exitSection();
        else focusDesk(state);
      }
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", finish);
      window.addEventListener("pointercancel", finish);
      window.addEventListener("blur", finish);
      canvas.addEventListener("lostpointercapture", finish);
      return () => {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", finish);
        window.removeEventListener("pointercancel", finish);
        window.removeEventListener("blur", finish);
        canvas.removeEventListener("lostpointercapture", finish);
        finish();
        highlight(null);
        canvas.style.cursor = "";
      };
    }, [active, canvas, displays, highlight, useStore]);
    const actions = active ? {
      onPointerDown(event) {
        const e = event.nativeEvent;
        if (!e.isPrimary || e.button !== 0 || useStore.getState().isDragging) return;
        event.stopPropagation();
        const start = desk.rotation.y;
        drag.current = { id: e.pointerId, x: e.clientX, y: e.clientY, time: performance.now(),
          threshold: e.pointerType === "touch" ? 12 : 6, monitor: event.object.userData.monitor,
          start, yaw: start, moved: false };
        canvas.setPointerCapture(e.pointerId);
        useStore.getState().setIsDragging(true);
      },
      onPointerMove(event) {
        event.stopPropagation();
        if (useStore.getState().isDragging || event.nativeEvent.pointerType === "touch") return;
        const monitor = event.object.userData.monitor;
        highlight(monitor ?? null);
        canvas.style.cursor = monitor != null ? "pointer" : "grab";
      },
      onPointerOut() {
        if (drag.current) return;
        highlight(null);
        canvas.style.cursor = "";
      },
    } : {};
    return jsxs(Fragment, {
      children: [
        jsx("primitive", { object: outside }),
        jsx("primitive", { object: inside }),
        jsx("group", {
          position: [-16.4, 0, -16.4], rotation: [0, Math.PI / 4, 0], scale: 3.23,
          children: jsx("primitive", { object: desk, ...actions }),
        }),
      ],
    });
  };
}

// Bound edits by stable module landmarks. Running --profile-only again replaces
// the previous generated component, including any changes to the model builders.
function replaceBetween(text, start, end, replacement) {
  const left = text.indexOf(start);
  const right = text.indexOf(end, left + start.length);
  if (left < 0 || right < 0) throw new Error("Missing studio scene boundary " + start + " … " + end);
  return text.slice(0, left + start.length) + replacement + text.slice(right);
}

function updateStudio(text) {
  const studio = `const Studio=(${createStudioComponent})(R,X,v,w.A,w.C,Cp,${createParts},${createStudioDesk},${createStudioSet},${createDisplay},${createDeveloper},${frameDesk});`;
  let result = replaceBetween(text, 'eS.setDecoderPath("/draco/")', "let ci=(0,X.memo)",
    ';eS.preload("/models/palm-plant/scene.gltf");' + studio);
  result = replaceBetween(result, 'defaultContactMaterial:CK,children:(0,R.jsxs)(X.Suspense,{fallback:null,children:[',
    "(0,R.jsx)(n0,{position:", "(0,R.jsx)(Studio,{}),");
  result = replaceBetween(result, "(0,R.jsx)(nE,{}),", '(0,R.jsx)(cs,{position:[14.5,3,-22.5],id:"palm-plant"', "");
  result = replaceBetween(result, 'id:"palm-plant",modelPath:"/models/palm-plant/scene.gltf",',
    "(0,R.jsx)(sC,{}),", 'scale:3.5,mass:5}),(0,R.jsx)(ci,{position:[21,1,-21.5],id:"turntable-box",size:[10,2,7],draggable:!1,material:{color:"#34445e"}}),');
  // Retire the hanging lamp and falling fruit, including their pointer listeners.
  result = result.replace(/let sl="#ffe2b8"[\s\S]*?(?=function sh\(\{position:)/, "")
    .replace(/let n2=\{lemon:[\s\S]*?(?=var f=w;function cg\(\))/, "")
    .replace(/let nH="\/models\/lemon\/scene.gltf"[\s\S]*?eS\.preload\(nH\);/, "")
    .replace("(0,R.jsx)(nf,{}),", "")
    .replace("(0,R.jsx)(sm,{position:[-10.6,30,-15.4]}),", "");

  // Short, mirrored arcs keep both navigation labels beside the monitors.
  result = replaceBetween(result, "sS=oP.WORKS_TABS[1],", "sx=[[",
    "sN=[[-4,11],[-1.4,11.7],[1.4,11.7],[4,11]],sz=sN,");
  result = result
    // Fade the wall and floor labels (and disable their tap targets) during desk inspection.
    .replace("a=(0,Cp.useStore)(g=>g.insideRoom),n=(0,Cp.useStore)(g=>g.activeSection),c=null!==n",
      "a=(0,Cp.useStore)(g=>g.insideRoom&&null!==g.cameraPreset),n=(0,Cp.useStore)(g=>g.activeSection),c=null!==n")
    .replace("let w=u.get(),X=B.get(),Y=p.get()", "let w=u.get()*(o===null ? .22 : 1),X=B.get()*(o===null ? .22 : 1),Y=p.get()")
    .replace("path:sN,size:1.75,position:[-24.9,-1,-5.4]", "path:sN,size:1.32,position:[-24.9,0,-9.55]")
    .replace("tracking:.16},path:sz,size:1.45,position:[-3,0,-24.9]", "tracking:.06},path:sz,size:1.32,position:[-9.55,0,-24.9]")
    .replace("z=v.MathUtils.clamp(N+R.fov,16,86)", 'z=v.MathUtils.clamp(N+R.fov,16,"roomMainMenu"===o?98:"frontDoor"===o?90:86)')
    .replace('S>=1?t:Math.min(88,2*Math.atan', 'S>=1?t:Math.min("roomMainMenu"===o?98:90,2*Math.atan')
    .replace('color:"#e72d3a",emissive:"#ff6a3a"', 'color:"#ffcb39",emissive:"#ffb01a"');

  // Keep the arched opening and the inside of the wall on their own materials.
  result = replaceBetween(result, "c.anisotropy=8,c.needsUpdate=!0,", "),[c,25,30])",
    `(${createFacadeMaterial})(v,c)`);
  return result
    .replace('n=(0,eX.F)(eM,"/images/ground-texture-front.webp"),', "")
    .replace(/r=\(0,X\.useMemo\)\(\(\)=>\(n\.wrapS=[^;]+?\),\[n\]\)/, "r={width:220,depth:25,y:.02,z:37.5}")
    .replace(/map:n,color:"#ffffff"|color:"#ddd9cf",roughness:\.94/, 'color:"#dce1e6",roughness:.94')
    .replace('color:"#d8c5a2",roughness:1.92', 'color:"#fff7e4",roughness:.78')
    .replace('new v.Color("#a6241a")', 'new v.Color("#1a2d46")')
    .replaceAll('color:"#8f1d15",roughness:.5', 'color:"#304863",roughness:.5')
    .replace('new v.CylinderGeometry(.22*p,.22*p,y,32)', 'new v.CylinderGeometry(.1,.1,1.64,16)')
    .replaceAll(/rotation:\[Math.PI\/2,0,0\],position:\[(-?)p\/2,1,i\/2\+y\/2\],geometry:V/g,
      'position:[$1(p-.36),.15,i/2+.13],geometry:V')
    .replaceAll('geometry:V,children:(0,R.jsx)("meshStandardMaterial",{color:"#304863",roughness:.5}',
      'geometry:V,children:(0,R.jsx)("meshStandardMaterial",{color:"#ffc452",metalness:.35,roughness:.35}')
    .replace("let cl=[2.1,4.4,25.4]", "let cl=[0,3.67,25.4]")
    .replace('color:"#D50513"', 'color:"#465673",roughness:.72')
    .replace('color:"#1E6993"', 'color:"#324764"')
    .replaceAll('color:"#016ba7"', 'color:"#243955"')
    .replace('color:"#636363",roughness:15', 'color:"#414c68",roughness:.82')
    .replace('color:"#FFD683",roughness:.05', 'color:"#455770",roughness:.8')
    .replace('aP={ambient:.6,hemi:0', 'aP={ambient:.92,hemi:.22')
    .replace('aq={ambient:.32,hemi:.55,key:105,fill:38,lamp:60', 'aq={ambient:.56,hemi:.8,key:128,fill:57,lamp:95')
    .replace('position:[-15,6.6,-9]', 'position:[-12.3,10,-12.3]')
    .replace('a0=new v.Color("#ffd5a1")', 'a0=new v.Color("#fff5dc")')
    .replace('a2=new v.Color("#ffc977")', 'a2=new v.Color("#ffdfac")')
    .replace('a5=new v.Color("#ff9a52")', 'a5=new v.Color("#ffe4bd")')
    .replace('a3=new v.Color("#ffe0bd")', 'a3=new v.Color("#e2edff")')
    .replace('a4=new v.Color("#ffe2bd")', 'a4=new v.Color("#f3f7ff")')
    .replace('a7=new v.Color("#5a2a1e")', 'a7=new v.Color("#566a92")')
    .replace('a8=new v.Color("#3a2418")', 'a8=new v.Color("#111e30")')
    .replaceAll("o4.style.fontFamily", "o1.style.fontFamily")
    .replaceAll("o8.style.fontFamily", "o1.style.fontFamily");
}

export function updateSceneRuntime(text) {
  return updateStudio(replaceGallery(text))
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
