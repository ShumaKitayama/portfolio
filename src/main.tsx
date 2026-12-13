import { Component, lazy, Suspense, useEffect, useState, useRef, type ReactNode } from "react";
import { createRoot } from "react-dom/client";
import { AnimatePresence, motion } from "framer-motion";
import {
  Server,
  Atom,
  Monitor,
  Camera,
  UserRound,
  List,
  VolumeX,
  Volume2,
  X,
  Rotate3D,
  Mouse,
  MousePointer2,
  Scan,
  ChevronRight,
  ChevronsUp,
  ChevronsDown,
  Layers3,
} from "lucide-react";
import { Content, ChapterMenu } from "./components/Content";
import { ids, sections, tone, toggleAudio, modes, type Mode, type Section } from "./core";
import { profile } from "./data/portfolio";
import "@fontsource/space-grotesk/latin-700.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "./style.css";
const Lab = lazy(() => import("./lab/Lab"));
const icons = {
  infra: Server,
  research: Atom,
  projects: Monitor,
  creative: Camera,
  about: UserRound,
};
class Boundary extends Component<{ children: ReactNode; fail: () => void }> {
  state = { broken: false };
  static getDerivedStateFromError() {
    return { broken: true };
  }
  componentDidCatch() {
    this.props.fail();
  }
  render() {
    return this.state.broken ? null : this.props.children;
  }
}
function App() {
  const [selected, choose] = useState<Section | null>(null),
    [hover, over] = useState<Section | null>(null);
  const [mode, change] = useState<Mode>("normal"),
    [sound, setSound] = useState(false),
    [list, showList] = useState(false),
    [fallback, fail] = useState(false);
  const [photo, shoot] = useState(false),
    [angle, rotate] = useState(0),
    [temperature, light] = useState(5500);
  const [gravity, setGravity] = useState(true),
    [traffic, send] = useState(0),
    [reset, home] = useState(0);
  const [expanded, expand] = useState(false);
  const music = useRef<HTMLAudioElement>(null);
  const switchSound = (on: boolean) => {
    const track = music.current;
    if (!track) return;
    toggleAudio(on);
    setSound(on);
    if (!on) {
      track.pause();
      return;
    }
    void track.play().catch((error) => {
      if (error.name === "AbortError") return;
      console.warn("BGM playback failed", error);
      toggleAudio(false);
      setSound(false);
    });
  };
  useEffect(() => {
    if (fallback) switchSound(false);
  }, [fallback]);
  const modal = useRef<HTMLDialogElement>(null);
  const select = (id: Section | null) => {
    expand(false);
    choose(id);
    over(null);

    tone("sweep");
  };
  const highlight = (id: Section | null) => {
    if (id && hover !== id) tone("hover");
    over(id);
  };
  const setMode = (m: Mode) => {
    change(m);
    tone("switch");
  };
  const cycle = () => setMode(modes[(modes.indexOf(mode) + 1) % 3]);
  const close = () => {
    if (list) showList(false);
    else if (photo) {
      shoot(false);
      tone("sweep");
    } else select(null);
  };
  useEffect(() => {
    const key = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !list) close();
    };
    window.addEventListener("keydown", key);
    return () => window.removeEventListener("keydown", key);
  });
  useEffect(() => {
    if (list || fallback) modal.current?.showModal();
    else modal.current?.close();
  }, [list, fallback]);
  const capture = () => {
    const canvas = document.querySelector("canvas");
    canvas?.toBlob((blob) => {
      if (!blob) return;
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = "kitayama-lab.png";
      a.click();
      setTimeout(() => URL.revokeObjectURL(a.href), 5000);
    });
  };
  const mobile = matchMedia("(max-width: 760px)").matches;
  const slide = mobile ? { y: "105%" } : { x: "105%" };
  return (
    <main data-mode={mode}>
      <audio ref={music} src={import.meta.env.BASE_URL + "audio/lab.mp3"} preload="none" loop />
      {!fallback && (
        <Boundary fail={() => fail(true)}>
          <Suspense fallback={<div className="loading">LOADING LAB…</div>}>
            <Lab
              paused={list}
              {...{
                mode,
                setMode,
                setGravity,
                selected,
                hover,
                photo,
                angle,
                temperature,
                gravity,
                traffic,
                reset,
                cycle,
                select,
                highlight,
                failed: () => fail(true),
              }}
            />
          </Suspense>
        </Boundary>
      )}
      {!photo && !fallback && (
        <>
          <header className="flex items-center justify-between">
            <div className="flex items-center brand">
              <svg viewBox="0 0 56 44" fill="currentColor" aria-hidden>
                <path d="M3 12 15 3h18l-6 8H16l-5 4 13 7-2 8-12 10H0l3-7 12-7-14-8zM34 3h8l-5 14L49 4h7L40 22l9 18H38l-6-14-5 14h-9z" />
              </svg>
              <div>
                <h1>{profile.nameEn}</h1>
                <div className="tagline">{profile.tagline}</div>
              </div>
            </div>
            <div className="tools flex gap-3" inert={!!selected && !mobile}>
              <button onClick={() => showList(true)}>
                <List />
                List View
              </button>
              <button aria-pressed={sound} onClick={() => switchSound(!sound)}>
                {sound ? <Volume2 /> : <VolumeX />}Sound: {sound ? "On" : "Off"}
              </button>
            </div>
          </header>
          {!selected && (
            <footer>
              <div className="touch-hint">Drag to rotate · Pinch to zoom · Tap to explore</div>
              <div className="hints">
                <Rotate3D /> Drag to rotate <i />
                <Mouse /> Scroll to zoom <i />
                <MousePointer2 /> Click to explore
              </div>
              <nav>
                {ids.map((id) => {
                  const Icon = icons[id];
                  return (
                    <button
                      key={id}
                      onPointerEnter={() => highlight(id)}
                      onPointerLeave={() => highlight(null)}
                      data-active={hover === id}
                      onClick={() => select(id)}
                    >
                      <Icon />
                      {sections[id]}
                    </button>
                  );
                })}
              </nav>
              <button className="mode" title="照明モードを切り替える" onClick={cycle}>
                <Layers3 />
                {mode}
                <ChevronRight size={14} />
              </button>
              <button
                className="home"
                aria-label="Reset view"
                title="Reset view"
                onClick={() => {
                  home((v) => v + 1);
                  tone("sweep");
                }}
              >
                <Scan />
              </button>
            </footer>
          )}
          <AnimatePresence>
            {selected && (
              <motion.aside
                data-expanded={expanded}
                key={selected}
                initial={slide}
                animate={{ x: 0, y: 0 }}
                exit={slide}
                transition={{ type: "spring", stiffness: 220, damping: 30 }}
              >
                <div className="bar">
                  <h2>{sections[selected]}</h2>
                  <button
                    className="expand"
                    aria-expanded={expanded}
                    aria-label={expanded ? "詳細を縮小" : "詳細を広げる"}
                    onClick={() => expand(!expanded)}
                  >
                    {expanded ? <ChevronsDown /> : <ChevronsUp />}
                  </button>
                  <button aria-label="閉じる" onClick={close}>
                    <X />
                  </button>
                </div>
                <div className="body">
                  <ChapterMenu id={selected} />
                  {selected === "infra" && (
                    <button
                      className="action"
                      onClick={() => {
                        send((x) => x + 1);
                        tone("switch");
                      }}
                    >
                      Send traffic ↗
                    </button>
                  )}
                  {selected === "creative" && (
                    <button
                      className="action"
                      onClick={() => {
                        select(null);
                        rotate(0);
                        shoot(true);
                      }}
                    >
                      <Camera />
                      Enter photo mode
                    </button>
                  )}
                  {selected === "research" && <p>光る原子をクリックして弾く</p>}
                  <Content id={selected} />
                </div>
              </motion.aside>
            )}
          </AnimatePresence>
        </>
      )}
      {photo && !fallback && (
        <div className="finder">
          <strong>● REC</strong>
          <button onClick={close} aria-label="閉じる">
            <X />
          </button>
          <div className="controls">
            <label>
              {temperature} K
              <input
                type="range"
                min="2500"
                max="9000"
                value={temperature}
                onChange={(e) => light(+e.target.value)}
              />
            </label>
            <label>
              {angle}°
              <input
                type="range"
                min="-180"
                max="180"
                value={angle}
                onChange={(e) => rotate(+e.target.value)}
              />
            </label>
            <button onClick={capture}>
              <Camera />
              Capture
            </button>
          </div>
        </div>
      )}
      <dialog
        ref={modal}
        onCancel={(e) => {
          e.preventDefault();
          if (!fallback) showList(false);
        }}
        onClick={(e) => {
          if (e.target === modal.current && !fallback) showList(false);
        }}
      >
        {(list || fallback) && (
          <div>
            <div className="bar">
              <h2>{profile.nameEn}</h2>
              {!fallback && (
                <button onClick={close} aria-label="閉じる">
                  <X />
                </button>
              )}
            </div>
            <div className="jump">
              {(["about", "projects", "research", "infra", "creative"] as const).map((id) => (
                <button key={id} onClick={() => document.getElementById(id)?.scrollIntoView()}>
                  {sections[id]}
                </button>
              ))}
            </div>
            <div className="body">
              {(["about", "projects", "research", "infra", "creative"] as const).map((id) => (
                <section id={id} key={id}>
                  <h2>{sections[id]}</h2>
                  <Content id={id} />
                </section>
              ))}
            </div>
          </div>
        )}
      </dialog>
    </main>
  );
}
createRoot(document.getElementById("root")!).render(<App />);
