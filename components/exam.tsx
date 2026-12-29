import { scrollToTop } from "@/components/smooth-scroll";
import { useState } from "react";
import { Button } from "./ui/button";
import { Flag, Volume2, Timer } from "lucide-react";
import {
  advance,
  results,
  tests,
  sections,
  bounds,
  mins,
  indo,
  type Exam,
} from "@/lib/learn";
const letters = "ABCD";
export function Estimate({ exam }: { exam: Exam }) {
  const { lo, hi, parts } = results(exam);
  return (
    <section className="panel bg-accent">
      <b>Estimasi TOEFL ITP · Target 500</b>
      <h1>
        {lo}–{hi}
      </h1>
      <strong>
        {lo >= 500
          ? "Seluruh rentang estimasi mencapai target 500."
          : hi >= 500
            ? "500 berada dalam rentang estimasi. Hasil masih di batas target."
            : "Batas atas masih " + (500 - hi) + " poin di bawah target."}
      </strong>
      <p>Perkiraan latihan. Soal ini belum dikalibrasi ETS.</p>
      <details>
        <summary>Cara menghitung estimasi</summary>
        <p>
          Konversi tiap bagian mengikuti{" "}
          <a
            href="https://www.ets.org/s/toefl-itp/l1v3_ebook/itp-practice-test-level-1-volume-3-ebook.pdf#page=145"
            target="_blank"
          >
            tabel latihan ETS Volume 3
          </a>
          . Jumlah batas bawah dan atas masing-masing dikalikan 10/3 lalu
          dibulatkan.{" "}
          {parts[1].hit > 38 &&
            "Untuk 39–40 jawaban Structure benar, digunakan rentang tertinggi yang tersedia (36–38 benar)."}
        </p>
      </details>
    </section>
  );
}
type Props = {
  onBack?: () => void;
  exam: Exam | null;
  save: (e: Exam) => void;
  now: number;
  play: (s: string) => void;
};
export function Simulation({ exam: e, save, now, play, onBack }: Props) {
  const [screen, set] = useState(onBack ? "report" : "intro"),
    [missed, filter] = useState(false);
  const go = (s: string) => {
    window.speechSynthesis?.cancel();
    set(s);
    scrollToTop();
  };
  function start() {
    if (
      e?.finished &&
      !confirm(
        "Mulai simulasi baru? Hasil sebelumnya tetap tersedia di Progres.",
      )
    )
      return;
    if (!e || e.finished)
      save({
        part: 0,
        index: 0,
        answers: {},
        flags: {},
        deadline: Date.now() + mins[0] * 60000,
      });
    go("test");
  }
  const seconds = e ? Math.max(0, Math.ceil((e.deadline - now) / 1000)) : 0;
  const clock = (
    <strong className="flex items-center gap-2 tabular-nums">
      <Timer size={18} />
      {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, "0")}
    </strong>
  );
  if (!e || screen === "intro")
    return (
      <div className="stack">
        <h1>Simulasi TOEFL ITP</h1>
        <p>Level 1 · 140 soal · 115 menit</p>
        {e?.finished && (
          <>
            <Estimate exam={e} />
            <Button onClick={() => go("report")}>Hasil dan pembahasan</Button>
          </>
        )}
        <section className="panel">
          {sections.map((n, p) => (
            <div className="row border-b pb-4" key={n}>
              <b>{n}</b>
              <small className="shrink-0">
                {bounds[p + 1] - bounds[p]} soal · {mins[p]} menit
              </small>
            </div>
          ))}
          <p>
            Gunakan headphone. Audio dapat diputar ulang. Timer terus berjalan
            saat tab ditutup. Saat waktu habis, jawaban dikunci dan bagian
            berikutnya dimulai otomatis. Benar bernilai satu, salah atau kosong
            nol.
          </p>
          <button
            className="link"
            onClick={() =>
              play("Welcome to your listening test. Can you hear this clearly?")
            }
          >
            <Volume2 />
            Cek suara bahasa Inggris
          </button>
          {e && !e.finished && clock}
          <Button onClick={start}>
            {!e
              ? "Mulai simulasi"
              : e.finished
                ? "Ulangi paket yang sama"
                : "Lanjutkan simulasi"}
          </Button>
        </section>
      </div>
    );
  if (e.finished) {
    const { parts, hit, blank } = results(e);
    return (
      <div className="stack">
        <h1>Hasil simulasi</h1>
        <Estimate exam={e} />
        <section className="panel">
          <h2>
            {hit} / 140 · {Math.round(hit / 1.4)}%
          </h2>
          <p>
            {hit} benar · {140 - hit - blank} salah · {blank} kosong
          </p>
          {parts.map((s) => (
            <div key={s.name}>
              <b>{s.name}</b>
              <p>
                {s.hit}/{s.total} benar · {Math.round((s.hit / s.total) * 100)}%
                · {s.blank} kosong · Rentang {s.range.join("–")}
              </p>
              <progress value={s.hit} max={s.total} />
            </div>
          ))}
        </section>
        <Button variant="outline" onClick={onBack ?? (() => go("intro"))}>
          {onBack ? "Kembali ke riwayat" : "Kembali ke simulasi"}
        </Button>
        <h2>Pembahasan</h2>
        <button className="link" onClick={() => filter(!missed)}>
          {missed
            ? "Tampilkan semua"
            : "Hanya salah dan kosong (" + (140 - hit) + ")"}
        </button>
        {missed && hit === 140 && <p>Semua benar.</p>}
        {tests.map((t, i) => {
          const j = e.answers[i],
            correct = j === t.c,
            [body, q, a] = indo[i];
          if (missed && correct) return null;
          return (
            <details className="panel" key={i}>
              <summary>
                {i + 1}. {correct ? "Benar" : j == null ? "Kosong" : "Salah"} ·{" "}
                {sections[i < 50 ? 0 : i < 90 ? 1 : 2]}
              </summary>
              <div className="space-y-3 pt-4">
                {t.source && (
                  <div className="passage whitespace-pre-line">
                    {t.source.replaceAll("|", "\n")}
                  </div>
                )}
                {i < 50 && (
                  <button
                    className="link"
                    onClick={() => play(t.source + "|" + t.q)}
                  >
                    Putar audio
                  </button>
                )}
                <h3>{t.q}</h3>
                {t.a.map((v, k) => (
                  <div
                    key={k}
                    className={
                      "choice " + (k === t.c ? "good" : k === j ? "bad" : "")
                    }
                  >
                    {letters[k]}. {v} {k === t.c && "✓ Kunci"}{" "}
                    {k === j && "· Pilihanmu"}
                  </div>
                ))}
                <p>{t.why}</p>
                <details>
                  <summary>Terjemahan Indonesia</summary>
                  <p>{body}</p>
                  {q && (
                    <>
                      <b>{q}</b>
                      <p>
                        Jawaban {letters[t.c]} · {a}
                      </p>
                    </>
                  )}
                </details>
              </div>
            </details>
          );
        })}
      </div>
    );
  }
  const { index: i, part: p, answers, flags } = e,
    t = tests[i],
    from = bounds[p],
    end = bounds[p + 1],
    nums = tests.slice(from, end).map((_, k) => from + k),
    empty = nums.filter((n) => answers[n] == null).length;
  function jump(index: number) {
    if (!e) return;
    save(advance({ ...e, index }));
    go("test");
  }
  function submit() {
    if (
      !e ||
      !confirm(empty + " soal kosong. Kunci jawaban dan akhiri bagian ini?")
    )
      return;
    save(advance(e, Date.now() < e.deadline));
    go("test");
  }
  return (
    <div className="stack">
      <div className="row sticky top-0 z-10 bg-background py-3">
        <b>{sections[p]}</b>
        {clock}
      </div>
      <div className="row">
        Soal {i + 1} / 140
        <button
          className="link"
          onClick={() => save({ ...e, flags: { ...flags, [i]: !flags[i] } })}
        >
          <Flag size={17} />
          {flags[i] ? "Ditandai" : "Tandai"}
        </button>
      </div>
      <section className="panel exam-question" key={i}>
        {p === 0 ? (
          <Button onClick={() => play(t.source + "|" + t.q)}>
            <Volume2 />
            Putar audio {t.group}
          </Button>
        ) : p === 2 ? (
          <div className="passage">{t.source}</div>
        ) : (
          <small>
            {i >= 65 ? "Pilih bagian kalimat yang salah." : "Lengkapi kalimat."}
          </small>
        )}
        <h3>{t.q}</h3>
        {t.a.map((v, k) => (
          <button
            key={k}
            aria-pressed={answers[i] === k}
            className={
              "choice " + (answers[i] === k ? "chosen border-primary" : "")
            }
            onClick={() =>
              save(advance({ ...e, answers: { ...answers, [i]: k } }))
            }
          >
            {letters[k]}. {v}
          </button>
        ))}
        <div className="row">
          <button
            disabled={i === from}
            className="link disabled:opacity-30"
            onClick={() => jump(i - 1)}
          >
            Kembali
          </button>
          <Button onClick={i === end - 1 ? submit : () => jump(i + 1)}>
            {i === end - 1 ? "Akhiri bagian" : "Berikutnya"}
          </Button>
        </div>
      </section>
      <section className="panel">
        <b>
          {nums.length - empty} dari {nums.length} terjawab
        </b>
        <small>Biru berarti terjawab. Bintang menandai soal untuk dicek.</small>
        <div className="grid grid-cols-5 sm:grid-cols-10 gap-2">
          {nums.map((n) => (
            <button
              key={n}
              className={
                "rounded-lg border py-2 text-sm " +
                (answers[n] != null ? "chosen " : "") +
                (n === i ? "ring-2 ring-primary" : "")
              }
              onClick={() => jump(n)}
            >
              {n + 1}
              {flags[n] ? "★" : ""}
            </button>
          ))}
        </div>
        <button className="link" onClick={submit}>
          {p === 2 ? "Kumpulkan ujian" : "Selesai bagian ini"}
        </button>
      </section>
    </div>
  );
}
