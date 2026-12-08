"use client";

import Image from "next/image";
import { ArrowLeft, ArrowRight, Copy, Minus, Pause, Play, Plus, X } from "lucide-react";
import { useId, useState } from "react";
import { type PanelId, tracks } from "@/lib/exhibits";
import "./exhibit-panel.css";

type ExhibitPanelProps = {
  id: PanelId;
  onClose: () => void;
  playing: boolean;
  track: number;
  onToggleSound: () => void;
  onSelectTrack: (track: number) => void;
};

const panels = {
  work: { category: "Digital practice", title: "Selected work" },
  photography: { category: "Field studies", title: "Photography" },
  sound: { category: "Listening room", title: "Sound" },
  records: { category: "Sound catalogue", title: "Records" },
  about: { category: "The practice", title: "About" },
  contact: { category: "Correspondence", title: "Contact" },
} satisfies Record<PanelId, { category: string; title: string }>;

const projects = [
  {
    title: "Common Ground",
    medium: "Editorial system",
    note: "A reading room for independent publishing, with a quiet typographic grid and room for long-form essays.",
    details: "Issue and article views share the same modular grid. A compact table of contents shows readers where they are in the essay without obscuring the text.",
  },
  {
    title: "Weather Station",
    medium: "Data interface",
    note: "A browser-based instrument for reading atmospheric change over the course of a day.",
    details: "Temperature, pressure, and wind run along one timeline so their changes are easy to compare. Each chart carries its own labels and can be read by keyboard.",
  },
  {
    title: "Aperture Index",
    medium: "Image archive",
    note: "An archive that pairs photographs with the notes and locations from the day they were made.",
    details: "The archive opens in a contact-sheet view. A dedicated frame view gives each photograph space while keeping its caption and sequence available.",
  },
];

const photographs = [
  { title: "Blue Landing", src: "/assets/field-01.webp", alt: "Sunlit cream concrete stairs with an ultramarine wall" },
  { title: "Colonnade", src: "/assets/field-02.webp", alt: "Repeating concrete columns cast long blue-gray shadows" },
  { title: "Oculus", src: "/assets/field-03.webp", alt: "A circular opening in textured concrete frames a deep blue sky" },
];

const demoAddress = "studio@stillframe.example";

function Work() {
  const group = useId();

  return (
    <>
      <p className="exhibit-intro">Three concepts for publishing, reading live data, and looking at photographs online.</p>
      <div className="exhibit-projects">
        {projects.map(({ title, medium, note, details }, index) => (
          <details className="exhibit-project" name={group} key={title}>
            <summary>
              <span className="exhibit-label exhibit-index" aria-hidden="true">0{index + 1}</span>
              <span className="exhibit-project-name">
                <strong>{title}</strong>
                <span className="exhibit-label">{medium}</span>
              </span>
              <span className="exhibit-project-icon" aria-hidden="true">
                <Plus size={17} className="exhibit-expand" />
                <Minus size={17} className="exhibit-collapse" />
              </span>
            </summary>
            <div className="exhibit-project-description">
              <p>{note}</p>
              <p>{details}</p>
            </div>
          </details>
        ))}
      </div>
    </>
  );
}

function Photography() {
  const [frame, setFrame] = useState(0);
  const photograph = photographs[frame];

  function step(direction: number) {
    setFrame((index) => (index + direction + photographs.length) % photographs.length);
  }

  return (
    <>
      <p className="exhibit-intro">Field Studies follows sunlight across concrete stairwells and passageways.</p>
      <figure className="exhibit-photograph">
        <div className="exhibit-image">
          <Image src={photograph.src} alt={photograph.alt} fill sizes="(max-width: 760px) 90vw, 420px" />
        </div>
        <figcaption aria-live="polite" aria-atomic="true">
          <span>{photograph.title}</span>
          <span className="exhibit-label">0{frame + 1} / 0{photographs.length}</span>
        </figcaption>
      </figure>
      <div className="exhibit-pagination" aria-label="Photograph navigation" role="group">
        <button type="button" className="exhibit-control" aria-label="Previous photograph" onClick={() => step(-1)}>
          <ArrowLeft size={17} aria-hidden="true" /> Previous
        </button>
        <button type="button" className="exhibit-control" aria-label="Next photograph" onClick={() => step(1)}>
          Next <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </>
  );
}

type SoundProps = Pick<ExhibitPanelProps, "track" | "playing" | "onToggleSound" | "onSelectTrack">;

function Sound({ track, playing, onToggleSound, onSelectTrack }: SoundProps) {
  const current = tracks[track];

  return (
    <>
      <p className="exhibit-intro">Ambient loops made for the gallery.</p>
      <div className="exhibit-player">
        <div className="exhibit-sleeve" aria-hidden="true">
          <div className={`exhibit-disc${playing ? " exhibit-disc-rotating" : ""}`} />
        </div>
        <div className="exhibit-playing" aria-live="polite" aria-atomic="true">
          <span className="exhibit-label">{playing ? "Now playing" : "Selected track"}</span>
          <strong>{current.title}</strong>
          <span className="exhibit-label">{current.descriptor}</span>
        </div>
      </div>
      <div className="exhibit-pagination">
        <button type="button" className="exhibit-control exhibit-primary-control" onClick={onToggleSound}>
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          {playing ? "Pause" : "Play"}
        </button>
        <button type="button" className="exhibit-control" onClick={() => onSelectTrack((track + 1) % tracks.length)}>
          Next track <ArrowRight size={17} aria-hidden="true" />
        </button>
      </div>
    </>
  );
}

function Records({ track, playing, onToggleSound, onSelectTrack }: SoundProps) {
  return (
    <>
      <p className="exhibit-intro">Browse the gallery’s soundtrack and select a recording.</p>
      <ol className="exhibit-records">
        {tracks.map(({ title, descriptor }, index) => {
          const selected = track === index;
          const active = selected && playing;
          const Icon = active ? Pause : selected ? Play : ArrowRight;

          return (
            <li key={title}>
              <button type="button" className="exhibit-record" aria-current={selected ? "true" : undefined} onClick={selected ? onToggleSound : () => onSelectTrack(index)}>
                <span className="exhibit-label exhibit-index" aria-hidden="true">0{index + 1}</span>
                <span className="exhibit-project-name">
                  <strong>{title}</strong>
                  <span className="exhibit-label">{descriptor}{active && " · Playing"}</span>
                </span>
                <span className="sr-only">{active ? "Pause track" : selected ? "Play track" : "Select track"}</span>
                <Icon size={17} aria-hidden="true" />
              </button>
            </li>
          );
        })}
      </ol>
    </>
  );
}

function About() {
  return (
    <div className="exhibit-about">
      <p className="exhibit-intro">Stillframe is an independent creative practice working across digital spaces, photography, and sound.</p>
      <p>This gallery brings three kinds of work into one room. The screens hold interface studies, the prints trace light through buildings, and the listening station plays ambient sketches.</p>
    </div>
  );
}

function Contact() {
  const [copyStatus, setCopyStatus] = useState("");

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(demoAddress);
      setCopyStatus("Address copied.");
    } catch {
      setCopyStatus("Copy unavailable. Select the address to copy it manually.");
    }
  }

  return (
    <>
      <div className="exhibit-contact">
        <span className="exhibit-label">Demo address</span>
        <p>{demoAddress}</p>
        <button type="button" className="exhibit-control" onClick={copyAddress}>
          <Copy size={15} aria-hidden="true" /> Copy address
        </button>
      </div>
      <p className="exhibit-copy-status" role="status">{copyStatus}</p>
    </>
  );
}

export function ExhibitPanel({ id, onClose, ...sound }: ExhibitPanelProps) {
  const heading = useId();
  const panel = panels[id];

  return (
    <section className="exhibit-panel" aria-labelledby={heading}>
      <header className="exhibit-header">
        <span className="exhibit-label exhibit-category">{panel.category}</span>
        <button type="button" className="exhibit-close" aria-label="Close exhibit" onClick={onClose}>
          <X size={20} strokeWidth={1.5} aria-hidden="true" />
        </button>
        <h2 id={heading}>{panel.title}</h2>
      </header>
      <div className="exhibit-body" key={id}>
        {id === "work" && <Work />}
        {id === "photography" && <Photography />}
        {id === "sound" && <Sound {...sound} />}
        {id === "records" && <Records {...sound} />}
        {id === "about" && <About />}
        {id === "contact" && <Contact />}
      </div>
    </section>
  );
}
