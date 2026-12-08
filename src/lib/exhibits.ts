export type ExhibitId = "work" | "photography" | "sound";
export type StationId = "overview" | ExhibitId;
export type PanelId = ExhibitId | "about" | "records" | "contact";
export type StopId = "overview" | PanelId;

export const stops = [
  { id: "overview", name: "The gallery", label: "Overview", station: "overview" },
  { id: "work", name: "Web work", label: "Digital", station: "work" },
  { id: "photography", name: "Photography", label: "Image", station: "photography" },
  { id: "about", name: "About the studio", label: "Studio", station: "overview" },
  { id: "sound", name: "Listening room", label: "Sound", station: "sound" },
  { id: "records", name: "Record shelf", label: "Archive", station: "sound" },
  { id: "contact", name: "Contact", label: "Studio", station: "overview" },
] as const satisfies ReadonlyArray<{
  id: StopId;
  name: string;
  label: string;
  station: StationId;
}>;

export const galleryIndex = [stops[0], stops[1], stops[2], stops[4]] as const;

export const tracks = [
  { title: "Afterimage", descriptor: "Ambient · 0:20", src: "/assets/sound-01.m4a" },
  { title: "Air Through Stone", descriptor: "Ambient · 0:24", src: "/assets/sound-02.m4a" },
  { title: "Blue Hour", descriptor: "Ambient · 0:18", src: "/assets/sound-03.m4a" },
] as const;

export function getStopFromHash(hash: string): StopId {
  return stops.find(({ id }) => id === hash.slice(1))?.id ?? "overview";
}
