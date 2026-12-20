export { tracks } from "../../scripts/profile-music.mjs";
export { contactEmail, displayName, fullName, profile } from "../../scripts/profile-content.mjs";

export type ExhibitId = "work" | "skills" | "sound";
export type StationId = "overview" | ExhibitId;
export type PanelId = ExhibitId | "about" | "records" | "contact";
export type StopId = "overview" | PanelId;

export const stops = [
  { id: "overview", name: "The gallery", label: "Overview", station: "overview" },
  { id: "work", name: "Selected work", label: "Projects", station: "work" },
  { id: "skills", name: "Skills", label: "Development", station: "skills" },
  { id: "about", name: "About me", label: "About", station: "overview" },
  { id: "sound", name: "Listening room", label: "Sound", station: "sound" },
  { id: "records", name: "Record shelf", label: "Archive", station: "sound" },
  { id: "contact", name: "Contact", label: "Get in touch", station: "overview" },
] as const satisfies ReadonlyArray<{
  id: StopId;
  name: string;
  label: string;
  station: StationId;
}>;

export const galleryIndex = [stops[0], stops[1], stops[2], stops[4]] as const;

export function getStopFromHash(hash: string): StopId {
  return stops.find(({ id }) => id === hash.slice(1))?.id ?? "overview";
}
