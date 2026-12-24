import { projects } from "./profile-projects.mjs";
import { tracks } from "./profile-music.mjs";

export const displayName = "Hashim";
export const fullName = "Mohamed Hashim KM";
export const contactEmail = "hashimkm.connect@gmail.com";
export const site = "https://hashimkm.in";
export const title = fullName + " · Full Stack Developer in Kerala, India";
export const description = "Full Stack Developer based in Kerala, India. Explore Mohamed Hashim KM’s work with React, Next.js, Node.js and databases, and his approach to team leadership.";

// Shared by the pre-rendered entrance and its interactive menu.
export function studioCopy(text) {
  return text
    .replaceAll(/The whole house at once: every wall, the crate and the sun\.|Select the desk for projects, or explore the studio using the wall signs\.|Turn the desk and select a screen for skills, projects or my background\./g,
      "Explore the coding desk or choose a section from the studio walls.")
    .replaceAll("Through the red door", "Through the studio door")
    .replaceAll("Getting the house ready", "Getting the studio ready")
    .replaceAll("The house", "The studio");
}

const socials = [
  { label: "LI", name: "LinkedIn", handle: "Hashim KM", href: "https://www.linkedin.com/in/hashim-km" },
  { label: "GH", name: "GitHub", handle: "Mohamed-Hashim-km", href: "https://github.com/Mohamed-Hashim-km" },
  { label: "CV", name: "Resume", handle: "Download PDF", href: "/mohamed-hashim-km.pdf" },
  { label: "PH", name: "Phone", handle: "+91 98952 89512", href: "tel:+919895289512" },
  { label: "WA", name: "WhatsApp", handle: "Message me", href: "https://wa.me/919895289512" },
  { label: "IG", name: "Instagram", handle: "@hashim_hx", href: "https://www.instagram.com/hashim_hx/" },
];

const entrance = {
  firstName: displayName,
  lastName: "",
  kicker: "React · Next.js · Node.js",
  roles: [
    { lead: "Full", mark: "Stack", tail: "Developer" },
    { lead: "Team", mark: "Leadership", tail: "& Mentoring" },
  ],
  based: "Based in Kerala, India",
  city: "Kerala",
  timeZone: "Asia/Kolkata",
  coords: "9.98° N, 76.28° E",
  explore: "Look around",
  enter: "Enter the space",
  back: "Back to the door",
  exploreHint: "Move to look around",
};

const about = {
  kicker: "About",
  title: fullName,
  line: "Full Stack Developer based in Kerala, India.",
  body: "I build web applications at Megamind Advertising, from the interfaces people use to the APIs and databases behind them.",
  detail: "I’m Mohamed Hashim KM, a Full Stack Developer in Ernakulam, Kerala. I build e-commerce platforms, college websites and tools for the teams that manage them. I work with React, Next.js and Node.js, and I help teammates plan features and review code.",
  skills: "React & Next.js · Node.js · REST APIs · Databases · Team leadership",
  contactTitle: "Say hello",
  contact: "Reach me at " + contactEmail + " to discuss a project or a role on your team.",
  portrait: "/images/hashim.jpg",
  portrait2: "/images/hashim.jpg",
  quote: "I like building the tools behind a website as much as the pages people see.",
  based: "Kerala, India",
  reach: "Working worldwide",
  credits: [
    { tag: "Now", lead: "Developer at", name: "Megamind Advertising" },
    { tag: "Team", lead: "Focus on", name: "Review & mentoring" },
  ],
  marquee: ["Full stack development", "React and Next.js", "Node.js and NestJS", "Team leadership"],
};

const skills = [
  {
    id: "frontend", kicker: "Interface", caption: "Frontend",
    detail: "I build responsive pages and reusable components for storefronts, dashboards and college websites.",
    tags: ["React", "Next.js", "TypeScript", "JavaScript", "Redux", "Tailwind CSS", "Three.js"],
  },
  {
    id: "backend", kicker: "Services", caption: "Backend & APIs",
    detail: "I design REST APIs, connect third-party services and control who can view or update each resource.",
    tags: ["Node.js", "NestJS", "Express", "REST", "JWT", "NextAuth"],
  },
  {
    id: "data", kicker: "Storage", caption: "Databases",
    detail: "I model products, users and content around the queries each screen needs to run.",
    tags: ["MongoDB", "MySQL", "PostgreSQL", "Firebase"],
  },
  {
    id: "delivery", kicker: "Delivery", caption: "Cloud & tooling",
    detail: "I test API requests, track changes in Git and deploy applications to the cloud.",
    tags: ["AWS", "Azure", "Git", "GitHub", "Postman", "Insomnia"],
  },
  {
    id: "team", kicker: "Collaboration", caption: "Team leadership",
    detail: "I break features into reviewable changes, pair with teammates on tricky bugs and explain the reasoning behind code reviews.",
    tags: ["Planning", "Code review", "Mentoring", "Documentation"],
  },
].map((skill, index) => ({ ...skill, index: String(index + 1).padStart(2, "0") }));

const journey = {
  kicker: fullName + " · Full Stack Developer",
  title: ["From the", "interface", "to the API."],
  lede: "I’m Mohamed Hashim KM. I work at Megamind Advertising in Kerala, India. I build websites, online stores and the admin tools people use to keep them up to date.",
  hands: [
    {
      id: "browser", index: "01", label: "Frontend", kicker: "In the browser",
      body: "I start with what someone needs to do, whether that’s finding a course or checking out a cart. Then I build the screens and interactions around that task.",
      tags: ["React", "Next.js", "TypeScript", "Tailwind CSS"],
    },
    {
      id: "server", index: "02", label: "Backend", kicker: "On the server",
      body: "I design APIs around the data each screen needs. I handle validation, authentication and database queries on the server.",
      tags: ["Node.js", "NestJS", "MongoDB", "MySQL"],
    },
  ],
  path: [
    { mark: "2021–2024", title: "Computer engineering", body: "I earned a diploma in Computer Engineering at Madin College of Engineering and Management, graduating with an 8.4 out of 10." },
    { mark: "Training", title: "Edure Training Institute", body: "During seven months of MERN training, I learned how a React interface, an Express API and a MongoDB database fit together." },
    { mark: "2023", title: "Dexpro Innovations", body: "As a MERN stack intern, I applied those skills to web applications and worked with other developers on shared code." },
    { mark: "2023–Present", title: "Megamind Advertising", body: "As a Full Stack Developer at Megamind Advertising Pvt. Ltd., I build and maintain web applications across the frontend, backend and database." },
    { mark: "Selected work", title: "College websites and real estate", body: "At Canara Engineering College, the public website and the admin panel serve different audiences. For Vitu Realty, the challenge was making property information easy to browse.", href: "#works/canara", linkLabel: "Explore the Canara project" },
  ],
  leadership: {
    title: "How I work with a team",
    lede: "I start by asking what the user should be able to do when a feature ships.",
    body: "For an admin panel, that might mean a staff member can publish a notice without asking a developer. That gives the team a concrete way to check the interface, the API and the permissions together.",
    bodies: [
      { era: "Plan", name: "Define the task", note: "Agree on the user flow and decide how to handle errors." },
      { era: "Build", name: "Share ownership", note: "Agree on the API contract so frontend and backend work can move together." },
      { era: "Review", name: "Explain the trade-offs", note: "Give specific feedback and pair up when a change needs a second look." },
      { era: "Release", name: "Check the whole flow", note: "Test real scenarios, document the handover and follow up after launch." },
    ],
    series: {
      mark: "Mentoring", title: "Making code reviews useful",
      body: "I explain what could go wrong, show a way to reproduce it and invite the author to suggest a fix. That gives the next person who reads the change a record of why it works.",
    },
  },
  toolbox: ["TypeScript", "React", "Next.js", "Node.js", "NestJS", "Express", "MongoDB", "MySQL", "Firebase", "AWS", "Team leadership"],
  outro: "What would you like to build?",
};

const leadership = {
  name: "Leadership", kicker: "Team leadership", line: "How I work with a team",
  body: "I help teammates turn a feature into small tasks, agree on API contracts and review each other’s code before release.",
  practices: [
    { index: "01", title: "Plan", note: "Define the scope" },
    { index: "02", title: "Build", note: "Share ownership" },
    { index: "03", title: "Review", note: "Mentor teammates" },
    { index: "04", title: "Ship", note: "Check the release" },
  ],
  offer: "Full stack development", house: "Kerala, India",
  instagram: { ...socials[0], label: "Connect on LinkedIn" },
};

const contact = {
  kicker: "Contact", title: ["Let’s build", "something together."],
  lede: "Tell me about your project, the people who will use it and where you need help. I’m happy to discuss full-stack roles and team leadership opportunities.",
  email: contactEmail, status: "Open to opportunities", replies: "Based in Kerala, India",
  topics: [
    { id: "web", label: "Web application", subject: "Web application", opener: "Hi Hashim, I’d like to discuss a web application." },
    { id: "store", label: "E-commerce", subject: "E-commerce project", opener: "Hi Hashim, I’m planning an online store." },
    { id: "api", label: "Backend & APIs", subject: "Backend development", opener: "Hi Hashim, I’d like your help with a backend project." },
    { id: "team", label: "Team leadership", subject: "Team leadership", opener: "Hi Hashim, I’d like to discuss a leadership opportunity." },
    { id: "role", label: "Hiring", subject: "Full stack role", opener: "Hi Hashim, I’d like to talk about a full-stack developer role." },
  ],
};

const wallSigns = {
  work: { kicker: "Works", title: "Projects", hint: "Experience and projects" },
  about: { kicker: "Back wall", title: "About", hint: "Tap to enter" },
  listening: { kicker: "The shelf", title: "Listening", hint: "Put a record on" },
  photos: { kicker: "Works", title: "Skills", hint: "My development toolkit" },
  back: { kicker: "Return", title: "The room" },
};
const tabs = [{ section: "projects", title: wallSigns.work.title }, { section: "photos", title: wallSigns.photos.title }];

// Keep the walkthrough's existing camera and export keys for the repurposed walls.
export const profile = {
  ABOUT: about,
  ABOUT_JOURNEY: journey,
  ABOUT_STORY: { kind: "about", id: "about", kicker: about.kicker, title: fullName, body: about.detail },
  CHAPTERS: ["Entrance", "Room", "Projects", "Skills", "About", "Listening"],
  CONTACT: contact,
  CONTACT_STORY: { kind: "contact", id: "contact", kicker: "Contact", title: about.contactTitle, body: about.contact },
  ENTRANCE: entrance,
  PARADISO: leadership,
  PARADISO_PLAYLISTS: tracks.slice(0, 3),
  PARADISO_STORY: { kind: "project", id: "paradiso", kicker: leadership.kicker, title: leadership.name, body: leadership.body },
  PHOTOS: skills,
  PLAYLISTS: tracks,
  ROOM_HINT: {
    kicker: "Inside the studio",
    body: "Drag the desk to turn it. Click a monitor to switch code files.",
    touchBody: "Drag the desk to turn it. Tap a monitor to switch code files.",
  },
  ROOM_NAV: [
    { index: "01", title: "Works", section: "projects", children: tabs },
    { index: "02", title: "About", section: "about", children: [] },
    { index: "03", title: "Listening", section: "listening", children: [] },
  ],
  SOCIALS: socials,
  UPCOMING: {
    kicker: "Collaboration", title: ["What can we", "build together?"],
    lede: "I work on new products and existing applications. Here are three ways I can help.",
    slots: [
      { id: "workshop", status: "Frontend", title: "Web interfaces", note: "Give customers a clear path from browsing to checkout." },
      { id: "sketchbook", status: "Backend", title: "APIs and admin tools", note: "Give staff control over content, inventory and access." },
      { id: "yours", status: "Full stack", title: "Your project", note: "Bring a product idea or a technical challenge. We can plan the first release together.", open: true },
    ],
    ctaTitle: "Have a project in mind?", cta: "Start a conversation",
  },
  WALL_QUOTES: { work: "Selected projects and experience", about: "Full Stack Developer in Kerala, India", listening: "Seven songs from my coding playlist.", photos: "Tools I use to build and ship software." },
  WALL_SIGNS: wallSigns,
  WEB_PROJECTS: projects,
  WORKS_PRACTICES: {
    web: {
      section: "projects", index: "01", kicker: "Experience", title: "Projects",
      lead: "Explore my work on college websites, online stores and a real estate platform.",
      hint: "Projects and experience", place: "Kerala, India", countLabel: "entries", cue: "Select a project to read more",
    },
    photos: {
      section: "photos", index: "02", kicker: "Development", title: "Skills",
      lead: "The tools and practices I use to build interfaces, design APIs and lead development work.",
      hint: "Technology and team leadership", place: "Full stack", countLabel: "areas", cue: "Skills and tools",
    },
  },
  WORKS_TABS: tabs,
};
