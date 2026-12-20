"use client";

import { ArrowRight, Copy, Minus, Pause, Play, Plus, X } from "lucide-react";
import { useId, useState } from "react";
import { contactEmail, profile, type PanelId, tracks } from "@/lib/exhibits";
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
  work: { category: "Projects and experience", title: "Selected work" },
  skills: { category: "Development and leadership", title: "Skills" },
  sound: { category: "Listening room", title: "Sound" },
  records: { category: "Sound catalogue", title: "Records" },
  about: { category: "Full Stack Developer", title: "About me" },
  contact: { category: profile.ABOUT.based, title: "Contact" },
} satisfies Record<PanelId, { category: string; title: string }>;

type WorkEntry = {
  id: string;
  index: string;
  title: string;
  kicker: string;
  detail: string;
  href?: string;
  hrefLabel?: string;
};

const skills = profile.PHOTOS.map(({ id, caption, detail, tags, index }) => ({
  id, title: caption, detail, index, kicker: tags.join(" · "),
}));

function Work({ showSkills }: { showSkills: boolean }) {
  const group = useId();
  const entries: WorkEntry[] = showSkills ? skills : profile.WEB_PROJECTS;
  const practice = showSkills ? profile.WORKS_PRACTICES.photos : profile.WORKS_PRACTICES.web;

  return (
    <>
      <p className="exhibit-intro">{practice.lead}</p>
      <div className="exhibit-projects">
        {entries.map((entry) => (
          <details className="exhibit-project" name={group} key={entry.id}>
            <summary>
              <span className="exhibit-label exhibit-index" aria-hidden="true">{entry.index}</span>
              <span className="exhibit-project-name">
                <strong>{entry.title}</strong>
                <span className="exhibit-label">{entry.kicker}</span>
              </span>
              <span className="exhibit-project-icon" aria-hidden="true">
                <Plus size={17} className="exhibit-expand" />
                <Minus size={17} className="exhibit-collapse" />
              </span>
            </summary>
            <div className="exhibit-project-description">
              <p>{entry.detail}</p>
              {entry.href && (
                <a href={entry.href} target="_blank" rel="noreferrer">{entry.hrefLabel} ↗</a>
              )}
            </div>
          </details>
        ))}
      </div>
    </>
  );
}

type SoundProps = Pick<ExhibitPanelProps, "track" | "playing" | "onToggleSound" | "onSelectTrack">;

function Sound({ track, playing, onToggleSound, onSelectTrack }: SoundProps) {
  const current = tracks[track];

  return (
    <>
      <p className="exhibit-intro">Preview a track from my coding playlist or <a href={current.href} target="_blank" rel="noreferrer">listen on Apple Music ↗</a>.</p>
      <div className="exhibit-player">
        <div className="exhibit-sleeve" aria-hidden="true">
          <div className={`exhibit-disc${playing ? " exhibit-disc-rotating" : ""}`} />
        </div>
        <div className="exhibit-playing" aria-live="polite" aria-atomic="true">
          <span className="exhibit-label">{playing ? "Now playing" : "Selected track"}</span>
          <strong>{current.title}</strong>
          <span className="exhibit-label">{current.artist}</span>
        </div>
      </div>
      <div className="exhibit-pagination">
        <button type="button" className="exhibit-control exhibit-primary-control" onClick={onToggleSound}>
          {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
          {playing ? "Pause" : "Play preview"}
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
      <p className="exhibit-intro">Select a song to play its Apple Music preview.</p>
      <ol className="exhibit-records">
        {tracks.map(({ title, artist }, index) => {
          const selected = track === index;
          const active = selected && playing;
          const Icon = active ? Pause : selected ? Play : ArrowRight;

          return (
            <li key={title}>
              <button type="button" className="exhibit-record" aria-current={selected ? "true" : undefined} onClick={selected ? onToggleSound : () => onSelectTrack(index)}>
                <span className="exhibit-label exhibit-index" aria-hidden="true">0{index + 1}</span>
                <span className="exhibit-project-name">
                  <strong>{title}</strong>
                  <span className="exhibit-label">{artist}{active && " · Playing"}</span>
                </span>
                <span className="sr-only">{active ? "Pause preview" : "Play preview"}</span>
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
      <p className="exhibit-intro">{profile.ABOUT.detail}</p>
      <p>{profile.ABOUT.body}</p>
      <p>{profile.ABOUT_JOURNEY.leadership.series.body}</p>
    </div>
  );
}

function Contact() {
  const [copyStatus, setCopyStatus] = useState("");

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(contactEmail);
      setCopyStatus("Address copied.");
    } catch {
      setCopyStatus("Copy unavailable. Select the address to copy it manually.");
    }
  }

  return (
    <>
      <div className="exhibit-contact">
        <span className="exhibit-label">Email</span>
        <p><a href={`mailto:${contactEmail}`}>{contactEmail}</a></p>
        <button type="button" className="exhibit-control" onClick={copyAddress}>
          <Copy size={15} aria-hidden="true" /> Copy address
        </button>
      </div>
      <p className="exhibit-copy-status" role="status">{copyStatus}</p>
      <div className="exhibit-links">
        {profile.SOCIALS.map(({ name, href }) => (
          <a key={name} href={href} target="_blank" rel="noreferrer">{name} ↗</a>
        ))}
      </div>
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
        {(id === "work" || id === "skills") && <Work showSkills={id === "skills"} />}
        {id === "sound" && <Sound {...sound} />}
        {id === "records" && <Records {...sound} />}
        {id === "about" && <About />}
        {id === "contact" && <Contact />}
      </div>
    </section>
  );
}
