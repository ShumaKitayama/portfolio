import { profile, skillGroups, works } from "./data/portfolio.ts";
export const sections = {
  infra: "Skills",
  research: "Research",
  projects: "Projects",
  creative: "Creative",
  about: "About",
};
export type Section = keyof typeof sections;
export const ids = Object.keys(sections) as Section[];
export const modes = ["normal", "overclock", "blueprint"] as const;
export type Mode = (typeof modes)[number];
export type LabState = {
  selected: Section | null;
  hover: Section | null;
  mode: Mode;
  traffic: number;
  gravity: boolean;
  photo: boolean;
  angle: number;
  temperature: number;
  reset: number;
};
export type LabProps = LabState & {
  paused: boolean;
  setMode: (mode: Mode) => void;
  setGravity: (on: boolean) => void;
  select: (id: Section | null) => void;
  highlight: (id: Section | null) => void;
  cycle: () => void;
  failed: () => void;
};
export function command(
  value: string,
  setMode: (mode: Mode) => void,
  setGravity: (on: boolean) => void
) {
  const cmd = value.trim().toLowerCase().replace(/\s+/g, " ");
  const mode = modes.find((m) => cmd === "mode " + m);
  if (mode) {
    setMode(mode);
    return cmd;
  }
  if (cmd === "gravity off" || cmd === "gravity on") {
    setGravity(cmd === "gravity on");
    return cmd;
  }
  switch (cmd) {
    case "help":
      return "whoami  ls  skills  links  clear\nmode normal | overclock | blueprint";
    case "whoami":
      return [profile.name, profile.nameEn, profile.tagline, profile.description].join("\n");
    case "ls":
      return works.map((w) => w.title).join("\n");
    case "skills":
      return skillGroups
        .map((g) => g.label + " / " + g.items.map((i) => i.name).join(", "))
        .join("\n");
    case "links":
      return [
        ...profile.links.map((l) => l[2]),
        profile.eureka,
        ...works.flatMap((w) => [w.url, w.repo].filter(Boolean)),
      ].join("\n");
    case "clear":
      return null;
    default:
      return "Unknown command. Type help.";
  }
}
let audio: AudioContext | undefined;
export function toggleAudio(on: boolean) {
  if (on) {
    audio = new AudioContext();
    void audio.resume();
    tone("switch");
  } else {
    void audio?.close();
    audio = undefined;
  }
}
export function tone(type: "hover" | "sweep" | "switch" | "key") {
  if (!audio) return;
  const [from, to, time, volume] = {
    hover: [1100, 850, 0.04, 0.018],
    sweep: [175, 46, 0.55, 0.05],
    switch: [410, 830, 0.16, 0.04],
    key: [750, 370, 0.05, 0.024],
  }[type];
  const start = audio.currentTime,
    osc = audio.createOscillator(),
    gain = audio.createGain();
  osc.frequency.setValueAtTime(from, start).exponentialRampToValueAtTime(to, start + time);
  gain.gain
    .setValueAtTime(0.0001, start)
    .linearRampToValueAtTime(volume, start + 0.006)
    .exponentialRampToValueAtTime(0.0001, start + time);
  osc.connect(gain).connect(audio.destination);
  osc.start();
  osc.stop(start + time);
}
