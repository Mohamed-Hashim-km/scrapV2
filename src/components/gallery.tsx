"use client";

import dynamic from "next/dynamic";
import {
  ArrowDownRight, ArrowLeft, ArrowRight, ArrowUpRight,
  AudioLines, CircleHelp, Focus, Grid2X2, Hand, Maximize, Minimize,
} from "lucide-react";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore, type PointerEvent } from "react";
import { displayName, fullName, galleryIndex, getStopFromHash, profile, stops, tracks, type StopId } from "@/lib/exhibits";
import { ExhibitPanel } from "./exhibit-panel";
import type { Look } from "./gallery-scene";

const GalleryScene = dynamic(() => import("./gallery-scene"), { ssr: false });

const emptyLook = { x: 0, y: 0, dragX: 0, dragY: 0 };
const narrowScreen = "(max-width: 760px)";
const motionQuery = "(prefers-reduced-motion: reduce)";

function subscribeToLocation(callback: () => void) {
  window.addEventListener("hashchange", callback);
  return () => window.removeEventListener("hashchange", callback);
}

function subscribeToMotion(callback: () => void) {
  const query = window.matchMedia(motionQuery);
  query.addEventListener("change", callback);
  return () => query.removeEventListener("change", callback);
}

function StudioMark() {
  return <span className="studio-mark" aria-hidden="true"><Focus size={21} strokeWidth={1.6} /><i /></span>;
}

const indiaTime = new Intl.DateTimeFormat("en-IN", {
  timeZone: profile.ENTRANCE.timeZone,
  hour: "2-digit",
  minute: "2-digit",
  hourCycle: "h23",
});

function KeralaClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const update = () => setTime(indiaTime.format(new Date()));
    update();
    const timer = window.setInterval(update, 1000);
    return () => window.clearInterval(timer);
  }, []);
  return <span className="topline-type">{profile.ABOUT.based} <span aria-hidden="true">/</span> {time} IST</span>;
}

export function Gallery() {
  const stop = useSyncExternalStore(subscribeToLocation, () => getStopFromHash(window.location.hash), () => "overview" as const);
  const reducedMotion = useSyncExternalStore(subscribeToMotion, () => window.matchMedia(motionQuery).matches, () => false);
  const [load, setLoad] = useState(0);
  const [sceneStatus, setSceneStatus] = useState<"loading" | "ready" | "unavailable">("loading");
  const [showHelp, setShowHelp] = useState(false);
  const [fullscreen, setFullscreen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [track, setTrack] = useState(0);
  const [soundError, setSoundError] = useState(false);
  const look = useRef<Look>({ ...emptyLook });
  const drag = useRef<{ x: number; y: number; fromX: number; fromY: number; kind: string } | null>(null);
  const stage = useRef<HTMLElement>(null);
  const audio = useRef<HTMLAudioElement>(null);
  const lastWheel = useRef(0);

  const activeIndex = stops.findIndex(({ id }) => id === stop);
  const active = stops[activeIndex];
  const indexActive = galleryIndex.findIndex(({ station }) => active.station === station);
  const sceneReady = sceneStatus === "ready";

  const onProgress = useCallback((value: number) => setLoad((current) => Math.max(value, current)), []);
  const onReady = useCallback(() => {
    setLoad(100);
    setSceneStatus("ready");
  }, []);
  const onUnavailable = useCallback(() => setSceneStatus("unavailable"), []);

  const navigate = useCallback((destination: StopId) => {
    look.current = { ...emptyLook };
    drag.current = null;
    setShowHelp(false);
    if (destination === getStopFromHash(window.location.hash)) return;
    if (destination === "overview") {
      window.history.pushState(null, "", window.location.pathname + window.location.search);
    } else {
      window.history.pushState(null, "", "#" + destination);
    }
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  }, []);

  const turn = useCallback((direction: number) => {
    const current = getStopFromHash(window.location.hash);
    const index = stops.findIndex(({ id }) => id === current);
    const next = (index + direction + stops.length) % stops.length;
    navigate(stops[next].id);
  }, [navigate]);

  useEffect(() => {
    function onKey(event: KeyboardEvent) {
      if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey || event.repeat) return;
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable], [data-local-keys]")) return;

      switch (event.key) {
        case "ArrowRight":
          event.preventDefault();
          turn(1);
          break;
        case "ArrowLeft":
          event.preventDefault();
          turn(-1);
          break;
        case "Escape":
          if (document.fullscreenElement) return;
          if (showHelp) setShowHelp(false);
          else navigate("overview");
          break;
        default: {
          const shortcut = /^[1-7]$/.test(event.key) ? stops[Number(event.key) - 1] : undefined;
          if (shortcut) navigate(shortcut.id);
        }
      }
    }

    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [navigate, showHelp, turn]);

  useEffect(() => {
    function syncFullscreen() { setFullscreen(document.fullscreenElement === stage.current); }
    document.addEventListener("fullscreenchange", syncFullscreen);
    return () => document.removeEventListener("fullscreenchange", syncFullscreen);
  }, []);

  async function toggleFullscreen() {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await stage.current?.requestFullscreen?.();
    } catch {
      // The gallery remains usable when an embedding page disables full screen.
    }
  }

  function startLook(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || (event.pointerType === "mouse" && !sceneReady)) return;
    const { dragX, dragY } = look.current;
    drag.current = { x: event.clientX, y: event.clientY, fromX: dragX, fromY: dragY, kind: event.pointerType };
  }

  function updateLook(event: PointerEvent<HTMLDivElement>) {
    const bounds = event.currentTarget.getBoundingClientRect();
    if (!bounds.width || !bounds.height || !sceneReady) return;
    const input = look.current;
    const gesture = drag.current;
    input.x = ((event.clientX - bounds.left) / bounds.width) * 2 - 1;
    input.y = 1 - ((event.clientY - bounds.top) / bounds.height) * 2;
    if (gesture?.kind === "mouse") {
      input.dragX = Math.max(-0.33, Math.min(0.33, gesture.fromX + (event.clientX - gesture.x) * 0.0022));
      input.dragY = Math.max(-0.21, Math.min(0.21, gesture.fromY + (event.clientY - gesture.y) * 0.0018));
    }
  }

  function finishLook(event: PointerEvent<HTMLDivElement>) {
    const gesture = drag.current;
    drag.current = null;
    if (!gesture || gesture.kind === "mouse") return;
    const distanceX = event.clientX - gesture.x;
    const distanceY = event.clientY - gesture.y;
    if (Math.abs(distanceX) > 45 && Math.abs(distanceX) > Math.abs(distanceY) * 1.25) {
      turn(distanceX < 0 ? 1 : -1);
    }
  }

  function resetPointer() {
    drag.current = null;
    look.current.x = 0;
    look.current.y = 0;
  }

  function startPlayback(player: HTMLAudioElement) {
    setSoundError(false);
    void player.play().catch((error: unknown) => {
      if (!(error instanceof DOMException && error.name === "AbortError")) setSoundError(true);
    });
  }

  function toggleSound() {
    const player = audio.current;
    if (!player) return;
    if (player.paused) startPlayback(player);
    else player.pause();
  }

  function selectTrack(index: number) {
    const player = audio.current;
    const next = tracks[index];
    if (!player || !next) return;
    if (index === track) {
      if (player.paused) startPlayback(player);
      return;
    }
    player.src = next.audio;
    setTrack(index);
    startPlayback(player);
  }

  return (
    <div className="site-shell">
      <a className="skip-link" href="#gallery-content" onClick={(event) => {
        event.preventDefault();
        document.getElementById("gallery-content")?.focus();
      }}>Skip to gallery</a>
      <header className="site-top">
        <button type="button" className="studio-brand" onClick={() => navigate("overview")}>
          <StudioMark />
          <span>{displayName.toUpperCase()}<span className="brand-period">.</span></span>
        </button>

        <nav className="top-nav" aria-label="Portfolio">
          <button type="button" data-active={stop !== "about" && stop !== "contact"} onClick={() => navigate("overview")}>Gallery</button>
          <button type="button" data-active={stop === "about"} onClick={() => navigate("about")}>About</button>
          <button type="button" data-active={stop === "contact"} onClick={() => navigate("contact")}>Contact <ArrowUpRight aria-hidden="true" size={13} /></button>
        </nav>

        <button type="button" className="sound-switch" aria-label="Sound" aria-pressed={playing} onClick={toggleSound}>
          <AudioLines size={17} strokeWidth={1.6} aria-hidden="true" />
          <span>Sound <span className="sound-state">{playing ? "on" : "off"}</span></span>
        </button>
      </header>

      <main id="gallery-content" className="main-gallery" tabIndex={-1}>
        <div className="gallery-topline mono">
          <span className="flex items-center gap-2.5"><span className="index-mark" aria-hidden="true">✳</span> {fullName}</span>
          <KeralaClock />
        </div>

        <div className="exhibition-grid" data-detail={stop !== "overview"}>
          <div className="gallery-sidebar">
            {stop === "overview" ? (
              <div className="gallery-intro">
                <div className="intro-label mono"><span /> {profile.ENTRANCE.kicker}</div>
                <div className="intro-main">
                  <h1>Full Stack<br className="desktop-break" /> Developer<span>.</span></h1>
                  <p>{profile.ABOUT.body}</p>
                  <button type="button" className="intro-action" onClick={() => navigate("work")}>
                    View my work <ArrowUpRight size={19} strokeWidth={1.7} aria-hidden="true" />
                  </button>
                </div>

                <p className="intro-foot mono"><ArrowDownRight aria-hidden="true" size={16} /> Projects <span aria-hidden="true">/</span> Skills <span aria-hidden="true">/</span> Music</p>
              </div>
            ) : (
              <ExhibitPanel
                key={stop}
                id={stop}
                onClose={() => navigate("overview")}
                playing={playing}
                track={track}
                onToggleSound={toggleSound}
                onSelectTrack={selectTrack}
              />
            )}
          </div>

          <section ref={stage} className="gallery-stage" aria-label="Interactive gallery view">
            <div
              className="scene-surface"
              onPointerDown={startLook}
              onPointerMove={updateLook}
              onPointerUp={finishLook}
              onPointerLeave={resetPointer}
              onPointerCancel={resetPointer}
              onWheel={(event) => {
                if (event.ctrlKey || window.matchMedia(narrowScreen).matches || Math.abs(event.deltaY) < 12) return;
                const now = window.performance.now();
                if (now - lastWheel.current < 1150) return;
                lastWheel.current = now;
                turn(event.deltaY > 0 ? 1 : -1);
              }}
            >
              <GalleryScene
                station={active.station}
                stop={stop}
                look={look}
                playing={playing}
                reducedMotion={reducedMotion}
                onSelect={navigate}
                onReady={onReady}
                onUnavailable={onUnavailable}
                onProgress={onProgress}
              />
            </div>

            {sceneStatus === "loading" && (
              <div className="gallery-loading" role="progressbar" aria-label="Loading 3D gallery" aria-valuenow={Math.floor(load)}>
                <div className="gallery-loading-inner">
                  <StudioMark />
                  <span className="loading-number">{Math.floor(load)}<small>%</small></span>
                  <div className="loading-track"><div style={{ width: load + "%" }} /></div>
                  <span className="mono">Preparing the gallery</span>
                </div>
              </div>
            )}
            {sceneStatus === "unavailable" && (
              <nav className="static-view" aria-label="Browse portfolio">
                {galleryIndex.slice(1).map(({ id, name }) => (
                  <button key={id} type="button" onClick={() => navigate(id)}>{name} <ArrowUpRight size={20} /></button>
                ))}
              </nav>
            )}

            <div className="viewport-heading mono">
              <span className="viewport-dot" aria-hidden="true" />
              <span>{sceneReady ? "Live gallery" : sceneStatus === "unavailable" ? "Portfolio" : "Scene loading"}</span>
              <span className="viewport-divider" aria-hidden="true" />
              <span>{String(indexActive + 1).padStart(2, "0")} / 04</span>
            </div>

            <div className="scene-bottom">
              <button type="button" className="view-help mono" aria-expanded={showHelp} aria-controls="gallery-help" onClick={() => setShowHelp(!showHelp)}>
                <Hand size={14} strokeWidth={1.6} aria-hidden="true" />
                <span className="drag-label">{sceneReady ? "Drag to look" : "Controls"}</span>
                <span className="swipe-label">Swipe to explore</span>
              </button>
              <div className="view-buttons">
                <button type="button" aria-label="Previous stop" onClick={() => turn(-1)}><ArrowLeft size={18} aria-hidden="true" /></button>
                <button type="button" aria-label="Next stop" onClick={() => turn(1)}><ArrowRight size={18} aria-hidden="true" /></button>
                <button type="button" className="fullscreen-button" aria-label={fullscreen ? "Exit fullscreen" : "Fullscreen"} onClick={toggleFullscreen}>
                  {fullscreen ? <Minimize size={17} aria-hidden="true" /> : <Maximize size={17} aria-hidden="true" />}
                </button>
              </div>
            </div>

            {showHelp && (
              <div id="gallery-help" className="gallery-help">
                <strong>Explore the gallery</strong>
                <p>{sceneReady && "Drag to look around. "}Use the arrow keys or swipe to change stops. Keys 1–7 jump to a stop.</p>
                <button type="button" onClick={() => { look.current = { ...emptyLook }; setShowHelp(false); }}>Reset view</button>
              </div>
            )}
          </section>
        </div>

        <nav className="gallery-index" aria-label="Exhibition index">
          {galleryIndex.map((item, index) => (
            <button
              type="button"
              key={item.id}
              className="gallery-index-item"
              data-active={indexActive === index}
              aria-current={indexActive === index ? "location" : undefined}
              onClick={() => navigate(item.id)}
            >
              <span className="index-item-number mono">0{index + 1}</span>
              <span className="index-item-text"><strong>{item.name}</strong><span className="mono">{item.label}</span></span>
              <ArrowUpRight size={17} strokeWidth={1.6} className="index-arrow" aria-hidden="true" />
            </button>
          ))}
        </nav>

        <footer className="site-foot mono">
          <p><Grid2X2 size={12} aria-hidden="true" /> {displayName} KM</p>
          <div className="foot-links">
            <button type="button" onClick={() => navigate("records")}>Record shelf <ArrowUpRight size={12} aria-hidden="true" /></button>
            <button type="button" onClick={() => setShowHelp(!showHelp)} aria-expanded={showHelp} aria-controls="gallery-help"><CircleHelp size={13} aria-hidden="true" /> Controls</button>
          </div>
        </footer>

        <div className="sr-only" aria-live="polite">{active.name}</div>
        {soundError && <p role="status">Preview unavailable. <a className="underline" href={tracks[track].href}>Listen on Apple Music</a></p>}
        <audio
          ref={audio}
          src={tracks[0].audio}
          preload="none"
          onPlaying={() => setPlaying(true)}
          onPause={() => setPlaying(false)}
          onError={() => { setPlaying(false); setSoundError(true); }}
        />
      </main>
    </div>
  );
}
