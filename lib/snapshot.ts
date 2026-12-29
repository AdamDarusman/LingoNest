import { z } from "zod";
import { bank, bounds, course, type Progress, type Exam } from "./learn";
export type Attempt = { at: number | null; choices: string };
export type Snapshot = {
  lingoNest: Progress;
  nest140v1: Exam | null;
  history?: Attempt[];
};
const timestamp = z.number().int().positive().max(8640000000000000);
export function archive(s: Snapshot): Attempt[] {
  const exam = s.nest140v1;
  const items = s.history ?? [];
  if (!exam?.finished) return items;
  const at = exam.completedAt ?? null;
  const choices = Array.from(
    { length: 140 },
    (_, i) => exam.answers[i] ?? "-",
  ).join("");
  if (items.some((x) => x.at === at && x.choices === choices)) return items;
  return [...items, { at, choices }];
}
export function unpack(item: Attempt): Exam {
  const answers: Exam["answers"] = {};
  Array.from(item.choices).forEach((c, i) => {
    if (c !== "-") answers[i] = Number(c);
  });
  return {
    part: 3,
    index: 139,
    answers,
    flags: {},
    deadline: 1,
    finished: true,
    completedAt: item.at ?? undefined,
  };
}
export type Account = { id: string; email: string; version: number };
const n = z.number().int().nonnegative().max(2147483647);
const key = (length: number) =>
  z
    .string()
    .regex(/^(0|[1-9]\d*)$/)
    .refine((k) => Number(k) < length);
const plans = z
  .record(
    key(course.length),
    z.object({ pos: n, score: n, best: n, end: z.boolean().optional() }),
  )
  .refine((p) =>
    Object.entries(p).every(([k, r]) => {
      const size = course[+k].length;
      return (
        r.score <= r.pos &&
        r.best <= size &&
        r.pos <= size &&
        !!r.end === (r.pos === size)
      );
    }),
  );
const progress = z
  .object({ last: n.optional(), streak: n.optional(), plan: plans.optional() })
  .catchall(
    z
      .object({ total: n, hits: n, date: n, bad: z.boolean() })
      .refine((r) => r.hits <= r.total),
  )
  .refine((p) =>
    Object.keys(p).every(
      (k) =>
        ["last", "streak", "plan"].includes(k) ||
        key(bank.length).safeParse(k).success,
    ),
  );
const exam = z
  .object({
    index: n.max(139),
    part: n.max(3),
    deadline: timestamp,
    completedAt: timestamp.optional(),
    answers: z.record(key(140), n.max(3)),
    flags: z.record(key(140), z.boolean()),
    finished: z.boolean().optional(),
  })
  .refine((e) =>
    e.finished
      ? e.part === 3
      : e.index >= bounds[e.part] && e.index < bounds[e.part + 1],
  );
export const snapshot = z.object({
  history: z
    .array(
      z.object({
        at: timestamp.nullable(),
        choices: z.string().regex(/^[0-3-]{140}$/),
      }),
    )
    .optional(),
  lingoNest: progress,
  nest140v1: exam.nullish().transform((e) => e ?? null),
});
