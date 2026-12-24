import { profile, studioCopy } from "./profile-content.mjs";
import { accessibleProfile } from "./profile-accessibility.mjs";
import { createDeskControls, frameDesk } from "./studio-controls.mjs";
import { studioLoader } from "./studio-loader.mjs";

// The build ships a Turbopack content module shared by the UI and Three.js.
// Replace its data as one unit while keeping its public module interface.
function projectById(id) {
  return projects.find(project => project.id === id);
}

function nextWebProject(id) {
  const index = projects.findIndex(project => project.id === id);
  if (index >= 0) return projects[(index + 1) % projects.length];
}

function storyFromProject(project) {
  const { id, kicker, title, detail, href, year, role, tags } = project;
  return {
    kind: "project", id, kicker, title, body: detail,
    action: href ? "Open case" : "Case study", year, role, tags,
  };
}

const projects = profile.WEB_PROJECTS;

export function updateContentModule(source) {
  const start = source.indexOf("76116,e=>{");
  const end = source.indexOf(",8560,e=>", start);
  if (start < 0 || end < 0) throw new Error("Missing walkthrough content module");
  const fields = Object.entries(profile).map(([key, value]) =>
    JSON.stringify(key) + ",0," + (key === "WEB_PROJECTS" ? "projects" : JSON.stringify(value)));
  for (const helper of [projectById, nextWebProject, storyFromProject]) {
    fields.push(JSON.stringify(helper.name) + ",()=>" + helper.name);
  }
  return source.slice(0, start) + `76116,e=>{
    "use strict";
    const projects = ${JSON.stringify(projects)};
    ${projectById}
    ${nextWebProject}
    ${storyFromProject}
    e.s([${fields.join(",")}])
  }` + source.slice(end);
}

function replaceLoader(source) {
  // Retain b(), the original load tracker and entrance transition controller.
  const start = source.search(/let h=\[9,17,25\],u=|function p\(loaderProps\)/);
  const end = source.indexOf('function b(){var e,t;let[s,a]=(0,i.useState)("loading")', start);
  if (start < 0 || end < start) throw new Error("Missing studio loader in the interface bundle");
  const component = "function p(loaderProps){return (" + studioLoader +
    ")(i.createElement,o.ENTRANCE.firstName,loaderProps)}";
  return source.slice(0, start) + component + source.slice(end);
}

export function updateProfileInterface(source) {
  return replaceLoader(studioCopy(source))
    .replace(/("aria-label":`\$\{e\} \$\{t\}`)(?!\.trim\(\))/, "$1.trim()")
    .replace(/(`\$\{o\.ENTRANCE\.firstName\} \$\{o\.ENTRANCE\.lastName\}`)(?!\.trim\(\))/g, "$1.trim()")
    .replace(/src:o\.ABOUT\.portrait2,alt:(?:"Profile portrait placeholder"|`[^`]+`\.trim\(\))/, "src:o.ABOUT.portrait2,alt:o.ABOUT.title")
    .replace('s("timeZoneName")||"GMT"', '"IST"')
    .replace('timeZoneName:"shortOffset"', 'timeZoneName:"short"')
    .replace('\\xb7 Paradiso`:"Paradiso"', '\\xb7 India`:"India"')
    .replaceAll('"Paradiso"', '"Leadership"')
    .replace('paradiso:"paradiso"},ta=', 'paradiso:"leadership"},ta=')
    .replace('path:"/paradiso"', 'path:"/leadership"')
    .replace('photos:"photography"', 'photos:"skills"')
    .replace('path:"/photography",title:"Works - Photography"', 'path:"/skills",title:"Skills"')
    .replace('title:"Works - Web"', 'title:"Projects"')
    .replace('t?.kind==="photo"?{path:`/photography/${t.id}`,title:`Photography - ${t.title}`}:', "")
    .replace('href:"/license",children:"Image license"', 'href:"/license",children:"Credits"')
    .replace('className:"astory-bar-brand",children:["AK",(0,n.jsx)("sup",{children:"®"})', 'className:"astory-bar-brand",children:["H."')
    // Retire the reference's interactive case demos and jury badges.
    .replace(/function en\(\{project:e\}\)[\s\S]*?(?=function eF\(\{project:e,onClose:t\}\))/, "")
    .replace('if(e.id in eB)return(0,n.jsx)(en,{project:e});', "")
    .replace("e.awards&&e.awards.length>0&&(0,n.jsx)(eW,{awards:e.awards}),", "")
    .replace(/function eW\(\{awards:e\}\)[\s\S]*?(?=function eq\(\))/, "")
    .replaceAll("Two hands", "Development")
    .replace("One with a camera, one in the browser.", "How I build web applications")
    .replaceAll("The camera", "Team leadership")
    .replaceAll('"camera"', '"leadership"')
    .replace('"leadership"===e.id?"◎":"</>"', '"server"===e.id?"{ }":"</>"')
    .replace("Cameras, first to now", "How I lead a feature")
    .replace("o.ABOUT_JOURNEY.camera,v=o.PHOTOS.slice(0,6)", "o.ABOUT_JOURNEY.leadership")
    .replace(/,\(0,n\.jsxs\)\("div",\{className:"astory-photos"[\s\S]*?(?=\]\}\),\(0,n\.jsxs\)\("section",\{className:"astory-section astory-work")/, "")
    .replace(",y=f?Number(f.hours):null;", ";")
    .replace('null===y||y>=8&&y<22?` - ${o.CONTACT.replies.toLowerCase()}.`:" - asleep for now, replies in the morning."', '" (IST)."')
    .replace(/function ti\(\)\{[\s\S]*?(?=let tl=\(0,r\.default\))/,
      () => `function ti(){return (${accessibleProfile})(i.createElement,o)}const DeskControls=(${createDeskControls})(i,l,${frameDesk});`)
    .replace(/(?:\(0,n\.jsx\)\(DeskControls,\{\}\),)?\(0,n\.jsx\)\(ti,\{\}\)/,
      "(0,n.jsx)(DeskControls,{}),(0,n.jsx)(ti,{})");
}
