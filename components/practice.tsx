import { scrollToTop } from "@/components/smooth-scroll";
import { useState } from "react";
import { Button } from "./ui/button";
import {
  Volume2,
  ArrowLeft,
  CheckCircle2,
  CircleX,
  Lightbulb,
  Trophy,
  Flame,
} from "lucide-react";
import type { CSSProperties } from "react";
import {
  bank,
  course,
  names,
  skills,
  day,
  lesson,
  storyMap,
  weeks,
  type Progress,
} from "@/lib/learn";
export type Session = { list: number[]; d?: number };
type Props = {
  data: Progress;
  save: (data: Progress) => void;
  play: (text: string) => void;
  go: (n: number) => void;
  open: (d: number) => void;
  start: (s: Session) => void;
  wrong: number[];
};
export function Prep() {
  return (
    <article className="panel">
      <h3>Cek kesiapan target 500</h3>
      <p>
        Setelah minggu ke-6, kerjakan simulasi 115 menit tanpa jeda. Listening
        50 soal (35 menit), Structure and Written Expression 40 soal (25 menit),
        Reading 50 soal (55 menit). Konfirmasikan hasil dengan tes terkalibrasi.
      </p>
      <p>
        Jika belum mencapai 500, ulangi minggu 3–4 untuk tata bahasa atau minggu
        5–6 untuk menyimak dan membaca sesuai kebutuhan.
      </p>
      <a href="https://www.ets.org/toefl/itp/test-content.html" target="_blank">
        Format tes ETS
      </a>
    </article>
  );
}
export function Lesson({ d, data, go, play, start }: Props & { d: number }) {
  const { title, week, exam, info } = lesson(d),
    r = data.plan?.[d];
  const [, tip, ex, id, v] = info || [],
    line = ex?.replace(/\[(.*?)\]/, (_, m) => m.split("/")[0]);
  return (
    <div className="stack">
      <button className="link" onClick={() => go(1)}>
        <ArrowLeft size={18} /> Program 42 hari
      </button>
      <small>
        Minggu {week + 1} · {weeks[week]} · Hari {d + 1}
      </small>
      <h1>{title}</h1>
      {exam ? (
        <section className="panel">
          <b>10 soal campuran · Siapkan 10 menit</b>
          <p>
            Pasang timer 10 menit. Dengarkan audio sekali dan lihat transkrip
            setelah selesai. Ada tiga soal latihan bebas, satu soal mencari
            kesalahan dan enam dari materi minggu ini.
          </p>
          <p>
            Gunakan 15 menit berikutnya untuk menjelaskan alasan setiap jawaban
            yang salah.
          </p>
        </section>
      ) : (
        <>
          <section className="panel">
            <h3>1. Pahami polanya · 5 menit</h3>
            <p>{tip}</p>
            <div className="passage">{line}</div>
            <p>{id}</p>
            <button className="link" onClick={() => play(line)}>
              <Volume2 /> Dengarkan contoh
            </button>
          </section>
          <section className="panel">
            <h3>2. Praktik mandiri · 10 menit</h3>
            <p>
              Ucapkan contoh tiga kali. Tutup terjemahannya dan coba artikan
              sendiri. Ganti satu kata untuk membuat dua kalimat baru.
            </p>
            <p>Catat kosakata ini dan ulangi besok.</p>
            <b>{v.split("/").slice(0, 2).join(" = ")}</b>
          </section>
          <section className="panel">
            <h3>3. Latihan · 10 menit</h3>
            <p>
              Jawab soal kosakata, tata bahasa, dan{" "}
              {skills[course[d][2]] === 0 ? "menyimak" : "membaca"}. Catat satu
              hal yang masih sulit.
            </p>
          </section>
        </>
      )}
      <Button onClick={() => start({ d, list: course[d] })}>
        {r?.end
          ? "Ulangi latihan"
          : r?.pos
            ? "Lanjutkan soal " + (r.pos + 1)
            : "Kerjakan latihan"}
      </Button>
    </div>
  );
}
function Celebration() {
  return (
    <span className="confetti" aria-hidden="true">
      {Array.from({ length: 18 }, (_, i) => {
        const angle = (i / 17 - 0.5) * 2.6,
          distance = 52 + (i % 4) * 15;
        return (
          <i
            key={i}
            style={
              {
                "--dx": Math.round(Math.sin(angle) * distance) + "px",
                "--dy": -Math.round(Math.cos(angle) * distance) + "px",
                "--delay": (i % 3) * 42 + "ms",
                backgroundColor: [
                  "#ffb72b",
                  "#17be91",
                  "#5074ff",
                  "#fa7699",
                  "#9f72fd",
                ][i % 5],
              } as CSSProperties
            }
          />
        );
      })}
    </span>
  );
}
export function Practice({
  session: { list, d },
  data,
  save,
  play,
  go,
  open,
  wrong,
  start,
}: Props & { session: Session }) {
  const prior = d != null ? data.plan?.[d] : null;
  const [pos, setPos] = useState(prior && !prior.end ? prior.pos : 0),
    [score, setScore] = useState(prior && !prior.end ? prior.score : 0),
    [pick, setPick] = useState<number | null>(null),
    [run, setRun] = useState(0);
  if (pos === list.length)
    return (
      <div className="stack">
        <section className="panel">
          {score / pos >= 0.8 ? (
            <div className="relative mx-auto">
              <Trophy className="reward text-amber-500" size={54} />
              <Celebration />
            </div>
          ) : (
            <CheckCircle2 className="reward text-emerald-500" size={42} />
          )}
          <h1>
            {score} dari {pos} benar
          </h1>
          <p>
            {score / pos < 0.8
              ? "Pelajari kembali bagian yang masih sulit."
              : "Besok, ingat kembali contoh hari ini sebelum mulai belajar."}
          </p>
          {d != null && (
            <>
              <button className="link" onClick={() => open(d)}>
                Baca lagi materi hari {d + 1}
              </button>
              {d < 41 && (
                <Button onClick={() => open(d + 1)}>Lihat hari {d + 2}</Button>
              )}
            </>
          )}
          {wrong.length > 0 && (
            <Button onClick={() => start({ list: wrong })}>
              Ulangi soal salah
            </Button>
          )}
          <button className="link" onClick={() => go(4)}>
            Lihat progres
          </button>
        </section>
        {d === 41 && <Prep />}
      </div>
    );
  const i = list[pos],
    k = skills[i],
    [q, a, c, why, t] = bank[i],
    story = storyMap[i],
    locked = pick !== null;
  function answer(j: number) {
    if (locked) return;
    const ok = j === +c,
      r = data[i],
      today = day(),
      nextScore = score + Number(ok);
    const next: Progress = {
      ...data,
      [i]: {
        hits: (r?.hits || 0) + Number(ok),
        total: (r?.total || 0) + 1,
        bad: !ok,
        date: today,
      },
    };
    if (data.last !== today) {
      next.streak = data.last === today - 1 ? (data.streak || 0) + 1 : 1;
      next.last = today;
    }
    if (d != null) {
      const end = pos + 1 === list.length;
      next.plan = {
        ...data.plan,
        [d]: {
          end,
          pos: pos + 1,
          score: nextScore,
          best: Math.max(prior?.best || 0, end ? nextScore : 0),
        },
      };
    }
    setPick(j);
    setRun((n) => (ok ? n + 1 : 0));
    setScore(nextScore);
    save(next);
  }
  return (
    <div className="stack practice" key={pos}>
      <div className="row">
        <button className="link" onClick={() => go(0)}>
          ← Beranda
        </button>
        <b>
          {story?.name || names[k]} · {pos + 1}/{list.length}
        </b>
      </div>
      <progress value={pos + 1} max={list.length} />
      <section className="panel">
        {k === 0 ? (
          <>
            <button className="link" onClick={() => play(t)}>
              <Volume2 /> Putar audio
            </button>
            <details>
              <summary>Transkrip audio</summary>
              {t}
            </details>
          </>
        ) : (
          t && <div className="passage">{t}</div>
        )}
        {story && (
          <details>
            <summary>Terjemahan cerita dan pertanyaan</summary>
            <p>{story.id}</p>
            <b>{story.ask}</b>
          </details>
        )}
        <h2>{q}</h2>
        {a.split("/").map((v, j) => (
          <button
            key={j}
            disabled={locked}
            onClick={() => answer(j)}
            className={
              "choice " +
              (locked && j === +c
                ? pick === j
                  ? "good win"
                  : "good"
                : pick === j
                  ? "bad"
                  : "")
            }
          >
            <b>{"ABC"[j]}</b>
            {v}
            {locked && j === +c && (
              <span className="relative ml-auto">
                <CheckCircle2 className="reward" size={22} />
                {pick === j && <Celebration />}
              </span>
            )}
            {pick === j && j !== +c && (
              <CircleX className="ml-auto shrink-0" size={22} />
            )}
          </button>
        ))}
        {locked && (
          <div className="feedback space-y-3" aria-live="polite">
            <div className="flex gap-3 items-center">
              <img
                src="/reader.svg"
                alt=""
                width="54"
                height="56"
                className={pick === +c ? "reward" : "coach"}
              />
              {pick === +c ? (
                <b className="flex items-center gap-1 text-emerald-700 dark:text-emerald-300">
                  {run > 1 ? (
                    <>
                      <Flame className="text-orange-500" size={19} />
                      {run} benar berturut-turut!
                    </>
                  ) : (
                    "Benar! Pertahankan, ya."
                  )}
                </b>
              ) : (
                <b className="flex items-center gap-2">
                  <Lightbulb size={20} className="text-amber-500 shrink-0" />
                  Belum tepat. Jawabannya {"ABC"[+c]}.
                </b>
              )}
            </div>
            <p>{why}</p>
            {story && <p>Arti jawaban benar · {story.key}</p>}
            <Button
              onClick={() => {
                window.speechSynthesis?.cancel();
                setPick(null);
                setPos(pos + 1);
                scrollToTop();
              }}
            >
              {pos + 1 === list.length ? "Lihat hasil" : "Soal berikutnya"}
            </Button>
          </div>
        )}
      </section>
    </div>
  );
}
