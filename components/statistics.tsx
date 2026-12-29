import { scrollToTop } from "@/components/smooth-scroll";
import { useMemo, useState } from "react";
import {
  Activity,
  ArrowRight,
  ChartNoAxesCombined,
  History,
  Target,
} from "lucide-react";
import {
  bank,
  course,
  lesson,
  results,
  skills,
  names,
  tests,
  type Progress,
} from "@/lib/learn";
import { unpack, type Attempt } from "@/lib/snapshot";
import { Simulation } from "./exam";
import { Card } from "./ui/card";
import { Button } from "./ui/button";

const pct = (a: number, b: number) =>
  b ? Math.round((a / b) * 100) + "%" : "—";
function summarize(item: Attempt, i: number) {
  const exam = unpack(item),
    r = results(exam);
  const date = item.at
    ? new Date(item.at).toLocaleString("id-ID", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      })
    : "Tanggal tidak tercatat";
  return { ...r, exam, num: i + 1, date, mid: (r.lo + r.hi) / 2 };
}
type Row = ReturnType<typeof summarize>;
function Chart({
  rows,
  select,
  r,
}: {
  rows: Row[];
  select: (n: number) => void;
  r: Row;
}) {
  const y = (score: number) => (700 - score) / 4;
  const x = (i: number) =>
    rows.length === 1 ? 50 : (100 * i) / (rows.length - 1);
  const line = rows.map((s, i) => x(i) + "," + y(s.mid)).join(" ");
  return (
    <div>
      <div className="relative h-52 ml-9 mr-4 mt-4 mb-9">
        {[700, 600, 500, 400, 300].map((v) => (
          <div
            key={v}
            style={{ top: y(v) + "%" }}
            className={
              "absolute inset-x-0 border-t " +
              (v === 500 ? "border-dashed border-emerald-500" : "border-border")
            }
          >
            <span
              className={
                "absolute -left-10 -top-2 text-xs font-semibold " +
                (v === 500
                  ? "text-emerald-600 dark:text-emerald-400"
                  : "text-muted-foreground")
              }
            >
              {v}
            </span>
          </div>
        ))}
        <svg
          aria-hidden="true"
          className="absolute inset-0 size-full overflow-visible"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          <defs>
            <linearGradient id="area" x2="0" y2="1">
              <stop stopColor="#4278fc" stopOpacity=".24" />
              <stop offset="1" stopColor="#4278fc" stopOpacity=".01" />
            </linearGradient>
          </defs>
          {rows.length > 1 && (
            <>
              <polygon
                points={"0,100 " + line + " 100,100"}
                fill="url(#area)"
              />
              <polyline
                className="score-line"
                pathLength={1}
                points={line}
                stroke="#4074fa"
                strokeWidth="3"
                strokeLinejoin="round"
                fill="none"
                vectorEffect="non-scaling-stroke"
              />
            </>
          )}
        </svg>
        {rows.map((s, i) => (
          <div
            key={s.num}
            className="absolute inset-y-0"
            style={{ left: x(i) + "%" }}
          >
            <span
              className="absolute w-1 -translate-x-1/2 rounded-full bg-blue-400"
              style={{ top: y(s.hi) + "%", height: (s.hi - s.lo) / 4 + "%" }}
            />
            <button
              className="absolute size-8 -translate-x-1/2 -translate-y-1/2 grid place-items-center"
              style={{ top: y(s.mid) + "%" }}
              aria-label={
                "Simulasi " + s.num + ", estimasi " + s.lo + "–" + s.hi
              }
              aria-pressed={r === s}
              onClick={() => select(s.num)}
            >
              <span
                className={
                  "size-3.5 rounded-full bg-primary border-2 border-white " +
                  (r === s ? "ring-4 ring-blue-300" : "")
                }
              />
            </button>
            <span className="absolute -bottom-7 -translate-x-1/2 text-xs text-muted-foreground">
              #{s.num}
            </span>
          </div>
        ))}
      </div>
      <small>
        Titik biru menunjukkan tengah rentang estimasi. Garis putus-putus
        menunjukkan target 500. Pilih titik untuk melihat hasil.
      </small>
    </div>
  );
}
const tips = [
  "Dengarkan sekali tanpa transkrip, lalu cek penanda waktu dan maksud pembicara.",
  "Temukan subjek dan kata kerja utama sebelum memeriksa bentuk kata.",
  "Tandai kalimat pendukung jawaban. Bedakan gagasan utama dan contoh.",
  "Tebak arti kata dari konteks, lalu buat kalimat sendiri.",
];
const topics = [
  ["Dialog singkat", 0, 30, 14],
  ["Percakapan panjang", 30, 38, 39],
  ["Ceramah dan pengumuman", 38, 50, 35],
  ["Melengkapi kalimat", 50, 65, 14],
  ["Mencari kesalahan", 65, 90, 36],
  ["Drainase kota", 90, 100, 29],
  ["Catatan musim", 100, 110, 40],
  ["Lampu tanah liat", 110, 120, 33],
  ["Ruang baca", 120, 130, 29],
  ["Panen kacang", 130, 140, 40],
] as const;
function Breakdown({ r, open }: { r: Row; open: (n: number) => void }) {
  const groups = topics.map(([title, a, b, d]) => {
    let tried = 0,
      wrong = 0;
    for (let i = a; i < b; i++)
      if (r.exam.answers[i] != null) {
        tried++;
        if (r.exam.answers[i] !== tests[i].c) wrong++;
      }
    return { title, tried, wrong, d, blank: b - a - tried };
  });
  const focus = groups
    .filter((g) => g.wrong)
    .sort((a, b) => b.wrong - a.wrong)[0];
  return (
    <Card>
      <h2>Analisis simulasi #{r.num}</h2>
      {r.parts.map((p) => (
        <div key={p.name}>
          <div className="row text-sm">
            <b>{p.name}</b>
            <b>{pct(p.hit, p.total)}</b>
          </div>
          <progress value={p.hit} max={p.total} />
          <small>
            {p.hit} benar · {p.total - p.blank - p.hit} salah · {p.blank} kosong
          </small>
        </div>
      ))}
      {focus && (
        <div className="rounded-xl p-4 bg-accent">
          <b>Kesalahan terbanyak · {focus.title}</b>
          <p className="text-sm my-2">
            {focus.wrong} salah dari {focus.tried} soal yang dijawab.
          </p>
          <button className="link" onClick={() => open(focus.d)}>
            Pelajari hari {focus.d + 1} <ArrowRight size={16} />
          </button>
        </div>
      )}
      {r.blank > 0 && (
        <p className="text-sm">
          {r.blank} soal kosong mengurangi skor. Hanya jawaban salah yang
          dihitung untuk menentukan fokus belajar.
        </p>
      )}
      {!r.blank && !focus && <p>Semua jawaban benar.</p>}
      <details>
        <summary>Rincian 10 kelompok soal</summary>
        {groups.map((g) => (
          <div
            className="flex justify-between flex-wrap gap-1 border-b py-2 text-sm"
            key={g.title}
          >
            <span>{g.title}</span>
            <small>
              {g.tried - g.wrong} benar · {g.wrong} salah · {g.blank} kosong
            </small>
          </div>
        ))}
      </details>
    </Card>
  );
}
type Props = {
  history: Attempt[];
  data: Progress;
  count: number;
  play: (s: string) => void;
  open: (n: number) => void;
  practice: (ids: number[]) => void;
  simulate: () => void;
};
export function Statistics({
  history,
  data,
  count,
  play,
  open,
  practice,
  simulate,
}: Props) {
  const rows = useMemo(() => history.map(summarize), [history]);
  const [selected, select] = useState(0),
    [report, show] = useState(0),
    [limit, more] = useState(5);
  const latest = rows.at(-1),
    r = rows[selected - 1] ?? latest;
  const stats = names.map((name, k) => {
    let total = 0,
      hit = 0;
    const errors: number[] = [];
    skills.forEach((skill, i) => {
      if (k !== skill || !data[i]) return;
      total += data[i].total;
      hit += data[i].hits;
      if (data[i].bad) errors.push(i);
    });
    const trouble = skills
      .flatMap((skill, i) => {
        if (skill !== k || !data[i] || data[i].total === data[i].hits)
          return [];
        const day = course.findIndex(
          (ids, d) => d % 7 !== 6 && ids.includes(i),
        );
        return [
          {
            i,
            day,
            misses: data[i].total - data[i].hits,
            label: day < 0 ? bank[i][0] : lesson(day).title,
          },
        ];
      })
      .sort((a, b) => b.misses - a.misses)
      .slice(0, 3);
    return { name, total, hit, errors, k, trouble };
  });
  const weak = stats
    .filter((s) => s.total >= 3 && s.hit < s.total)
    .sort((a, b) => a.hit / a.total - b.hit / b.total)[0];
  const total = stats.reduce((a, b) => a + b.total, 0),
    hits = stats.reduce((a, b) => a + b.hit, 0);
  const start = r
    ? Math.min(Math.max(r.num - 4, 0), Math.max(rows.length - 6, 0))
    : 0;
  function view(n: number) {
    window.speechSynthesis?.cancel();
    show(n);
    scrollToTop();
  }
  if (report)
    return (
      <div className="stack">
        <button className="link" onClick={() => view(0)}>
          ← Riwayat · Simulasi #{report}
        </button>
        <Simulation
          exam={rows[report - 1].exam}
          save={() => {}}
          now={0}
          play={play}
          onBack={() => view(0)}
        />
      </div>
    );
  return (
    <section className="space-y-6">
      <div>
        <h1>Progres belajar</h1>
        <p className="mt-1">
          {count} dari 42 hari selesai · Target TOEFL ITP 500
        </p>
      </div>
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {[
          ["Estimasi terakhir", latest ? latest.lo + "–" + latest.hi : "—"],
          ["Simulasi selesai", rows.length],
          ["Akurasi latihan", pct(hits, total)],
          ["Jawaban latihan", total],
        ].map(([name, v], i) => {
          const Icon = [Target, History, ChartNoAxesCombined, Activity][i];
          return (
            <Card key={name}>
              <Icon size={21} className="text-accent-foreground" />
              <div>
                <small>{name}</small>
                <h2 className="text-2xl">{v}</h2>
              </div>
            </Card>
          );
        })}
      </div>
      <div className="grid xl:grid-cols-[1.35fr_1fr] gap-5 items-start">
        <Card>
          <div className="row flex-wrap">
            <h2>Perkembangan skor</h2>
            <small>Target 500</small>
          </div>
          {r ? (
            <>
              <div>
                <small>
                  Simulasi #{r.num} · {r.date}
                </small>
                <h2 className="text-3xl text-accent-foreground">
                  {r.lo}–{r.hi}
                </h2>
                <p className="text-sm">
                  {r.lo >= 500
                    ? "Seluruh rentang mencapai target."
                    : r.hi >= 500
                      ? "Target berada dalam rentang estimasi."
                      : "Batas atas masih " +
                        (500 - r.hi) +
                        " poin di bawah target."}
                </p>
              </div>
              <Chart
                rows={rows.slice(start, start + 6)}
                r={r}
                select={select}
              />
              {rows.length === 1 && (
                <p className="text-sm">
                  Selesaikan satu simulasi lagi untuk melihat perubahan skor.
                </p>
              )}
              {rows.length > 1 && (
                <div className="row">
                  <button
                    className="link disabled:opacity-40"
                    disabled={r.num === 1}
                    onClick={() => select(r.num - 1)}
                  >
                    ← Sebelumnya
                  </button>
                  <button
                    className="link disabled:opacity-40"
                    disabled={r.num === rows.length}
                    onClick={() => select(r.num + 1)}
                  >
                    Berikutnya →
                  </button>
                </div>
              )}
              <small>
                Estimasi latihan dari paket yang sama. Pengulangan bisa
                memengaruhi hasil. Skor resmi memerlukan tes terkalibrasi.
              </small>
              <Button variant="outline" onClick={() => view(r.num)}>
                Pembahasan simulasi #{r.num}
              </Button>
            </>
          ) : (
            <>
              <p>
                Selesaikan simulasi pertama untuk melihat grafik dan jarak ke
                target 500.
              </p>
              <Button onClick={simulate}>
                Buka simulasi <ArrowRight />
              </Button>
            </>
          )}
        </Card>
        <Card>
          <h2>Analisis latihan</h2>
          <small>Semua percobaan, termasuk soal yang diulang.</small>
          {stats.map((s) => (
            <div key={s.name}>
              <div className="row">
                <b>{s.name}</b>
                <b>{pct(s.hit, s.total)}</b>
              </div>
              <progress value={s.hit} max={s.total || 1} />
              <div className="row">
                <small>
                  {s.total
                    ? s.hit + " benar dari " + s.total
                    : "Belum berlatih"}
                </small>
                <button
                  className="link"
                  onClick={() =>
                    practice(
                      s.errors.length
                        ? s.errors
                        : Array.from({ length: 6 }, (_, i) => 6 * s.k + i),
                    )
                  }
                >
                  {s.errors.length ? "Ulangi " + s.errors.length : "Latihan"}{" "}
                  <ArrowRight size={14} />
                </button>
              </div>
              <details className="mt-2 text-sm">
                <summary>
                  {s.trouble.length ? "Kesalahan dan tips" : "Tips"} {s.name}
                </summary>
                <p>{tips[s.k]}</p>
                {s.trouble.map((t) => (
                  <div key={t.i} className="mt-2 border-t pt-2">
                    <b>{t.label}</b>
                    <p>
                      {t.misses} salah dari {data[t.i].total} percobaan ·{" "}
                      {data[t.i].bad ? "Perlu diulang" : "Terakhir benar"}
                    </p>
                    <div className="flex flex-wrap gap-3">
                      <button className="link" onClick={() => practice([t.i])}>
                        Ulangi soal
                      </button>
                      {t.day >= 0 && (
                        <button className="link" onClick={() => open(t.day)}>
                          Materi hari {t.day + 1}
                        </button>
                      )}
                    </div>
                  </div>
                ))}
              </details>
            </div>
          ))}
          {weak ? (
            <div className="bg-accent p-4 rounded-xl">
              <b>Fokus latihan · {weak.name}</b>
              <p className="text-sm">{tips[weak.k]}</p>
              <small>
                Akurasi terendah di antara materi dengan minimal 3 jawaban.
              </small>
            </div>
          ) : (
            <p className="text-sm">
              {stats.every((s) => s.total >= 3)
                ? "Semua jawaban latihan benar."
                : "Kerjakan minimal 3 soal per materi agar kesalahan bisa dibandingkan."}
            </p>
          )}
        </Card>
      </div>
      {r && (
        <div className="grid lg:grid-cols-2 gap-5 items-start">
          <Card>
            <h2>Riwayat simulasi</h2>
            {rows
              .slice(-limit)
              .reverse()
              .map((s) => (
                <div
                  key={s.num}
                  className={
                    "rounded-xl p-3 " +
                    (r.num === s.num ? "bg-accent" : "border")
                  }
                >
                  <button
                    aria-pressed={s.num === r.num}
                    className="row w-full text-left"
                    onClick={() => select(s.num)}
                  >
                    <b>Simulasi #{s.num}</b>
                    <b>
                      {s.lo}–{s.hi}
                    </b>
                  </button>
                  <small>{s.date}</small>
                  <div className="row flex-wrap mt-2">
                    <small>
                      {s.hit}/140 benar · {s.blank} kosong
                    </small>
                    <button className="link" onClick={() => view(s.num)}>
                      Lihat hasil <ArrowRight size={16} />
                    </button>
                  </div>
                </div>
              ))}
            {rows.length > limit && (
              <button className="link" onClick={() => more(limit + 5)}>
                Lihat lebih banyak
              </button>
            )}
          </Card>
          <Breakdown r={r} open={open} />
        </div>
      )}
    </section>
  );
}
