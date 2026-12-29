import content from "./content.json";
export const {
  bank,
  names,
  weeks,
  lessons,
  skills,
  course,
  tests,
  sections,
  bounds,
  mins,
  indo,
  ranges,
  stories,
} = content;
export const storyMap: Record<
  number,
  { id: string; ask: string; key: string; name: string }
> = content.storyMap;
export type Progress = {
  last?: number;
  streak?: number;
  plan?: Record<
    number,
    { pos: number; end?: boolean; score: number; best: number }
  >;
  [i: number]: { total: number; hits: number; date: number; bad: boolean };
};
export type Exam = {
  completedAt?: number;
  part: number;
  index: number;
  answers: Record<number, number>;
  flags: Record<number, boolean>;
  deadline: number;
  finished?: boolean;
};
export function day() {
  const d = new Date();
  return Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000;
}
export function lesson(d: number) {
  const week = Math.floor(d / 7),
    exam = d % 7 === 6,
    info = lessons[d - week];
  return {
    exam,
    week,
    info,
    title: exam ? "Evaluasi minggu " + (week + 1) : info[0],
  };
}
export function speak(text: string, fail: () => void) {
  if (!window.speechSynthesis) return fail();
  const engine = window.speechSynthesis;
  engine.cancel();
  const voices = engine.getVoices().filter((v) => v.lang.startsWith("en"));
  text.split("|").forEach((line, i) => {
    const u = new SpeechSynthesisUtterance(line);
    u.lang = "en-US";
    u.rate = 0.9;
    if (voices.length) u.voice = voices[i % voices.length];
    u.onerror = (e) => {
      if (!["interrupted", "canceled"].includes(e.error)) fail();
    };
    engine.speak(u);
  });
}
export function advance(e: Exam, manual = false, now = Date.now()) {
  while (!e.finished && (manual || now >= e.deadline)) {
    const p = e.part + 1;
    if (p === 3)
      return {
        ...e,
        part: p,
        finished: true,
        completedAt: manual ? now : e.deadline,
      };
    e = {
      ...e,
      part: p,
      index: bounds[p],
      deadline: (manual ? now : e.deadline) + mins[p] * 60000,
    };
    manual = false;
  }
  return e;
}
export function results(e: Exam) {
  const parts = sections.map((name, p) => {
    const rows = tests.slice(bounds[p], bounds[p + 1]);
    const hit = rows.filter((q, i) => e.answers[i + bounds[p]] === q.c).length;
    const blank = rows.filter(
      (_, i) => e.answers[i + bounds[p]] == null,
    ).length;
    const range =
      ranges[p][
        Math.min(ranges[p].length - 1, Math.max(0, Math.floor(hit / 3) - 2))
      ];
    return { name, hit, blank, total: rows.length, range };
  });
  const [lo, hi] = [0, 1].map((k) =>
    Math.round((parts.reduce((n, p) => n + p.range[k], 0) * 10) / 3),
  );
  return {
    parts,
    lo,
    hi,
    hit: parts.reduce((n, p) => n + p.hit, 0),
    blank: parts.reduce((n, p) => n + p.blank, 0),
  };
}
