"use client";
import { scrollToTop } from "@/components/smooth-scroll";
import { useEffect, useState, useRef } from "react";
import { AccountMenu } from "@/components/account";
import { useProgress } from "@/lib/use-progress";
import { snapshot, type Snapshot } from "@/lib/snapshot";
import Image from "next/image";
import {
  House,
  BookOpen,
  ChartColumn,
  History,
  ClipboardCheck,
  Headphones,
  PenLine,
  Layers,
  ChevronRight,
  ArrowRight,
  Flame,
  Moon,
  Sun,
  Target,
  CalendarDays,
  Check,
  Download,
  Upload,
  GraduationCap,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Statistics } from "@/components/statistics";
import { Simulation, Estimate } from "@/components/exam";
import { Lesson, Practice, Prep, type Session } from "@/components/practice";
import {
  advance,
  bank,
  course,
  day,
  lesson,
  names,
  skills,
  speak,
  stories,
  weeks,
  type Exam,
  type Progress,
} from "@/lib/learn";
const titles = ["Beranda", "Program", "Simulasi", "Ulasan", "Progres"];
const nav = [House, GraduationCap, ClipboardCheck, History, ChartColumn];
const subjects = [Headphones, PenLine, BookOpen, Layers];
const colors = [
  "bg-blue-100 text-blue-600",
  "bg-violet-100 text-violet-600",
  "bg-emerald-100 text-emerald-700",
  "bg-orange-100 text-orange-600",
];
export default function Home() {
  const {
    history,
    account,
    loaded,
    failure,
    guest,
    copy,
    status,
    data,
    exam,
    save,
    saveExam,
    store,
    flush,
    dirty,
  } = useProgress();
  const [now, time] = useState(0),
    [tab, setTab] = useState(0),
    [dark, theme] = useState(false),
    [error, warn] = useState(""),
    [d, setD] = useState<number | null>(null),
    [session, quiz] = useState<Session | null>(null);
  const file = useRef<HTMLInputElement>(null);
  function persist(key: string, value: unknown) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch {
      warn(
        "Penyimpanan gagal. Jangan tutup halaman sebelum mengekspor progres.",
      );
    }
  }
  useEffect(() => {
    time(Date.now());
    try {
      theme(localStorage.dark === "true");
    } catch {}
  }, []);
  useEffect(() => {
    if (!exam || exam.finished) return;
    const tick = () => {
      time(Date.now());
      const next = advance(exam);
      if (next !== exam) {
        window.speechSynthesis?.cancel();
        saveExam(next);
      }
    };
    tick();
    const timer = setInterval(tick, 500);
    return () => clearInterval(timer);
  }, [exam]);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
  }, [dark]);
  function go(n: number) {
    window.speechSynthesis?.cancel();
    setTab(n);
    quiz(null);
    setD(null);
    scrollToTop();
  }
  function open(i: number) {
    go(1);
    setD(i);
  }
  function start(s: Session) {
    go(tab);
    quiz(s);
  }
  function play(text: string) {
    speak(text, () =>
      warn(
        "Audio gagal diputar. Periksa suara bahasa Inggris di browser atau perangkat.",
      ),
    );
  }
  function backup() {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(
      new Blob(
        [JSON.stringify({ lingoNest: data, nest140v1: exam, history })],
        {
          type: "application/json",
        },
      ),
    );
    a.download = "lingonest.json";
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function restore(f: File) {
    try {
      const s = snapshot.parse(JSON.parse(await f.text())) as Snapshot;
      if (
        !confirm(
          "Ganti progres latihan dan simulasi aktif dengan cadangan? Riwayat simulasi selesai akan digabungkan.",
        )
      )
        return;
      store({ ...s, nest140v1: s.nest140v1 ? advance(s.nest140v1) : null });
    } catch {
      warn("Cadangan tidak valid. Pilih file JSON hasil ekspor LingoNest.");
    }
  }
  if (failure)
    return (
      <section className="panel m-8">
        <p>Gagal memuat akun dan progres. Periksa koneksi database.</p>
        <Button onClick={() => location.reload()}>Muat ulang</Button>
      </section>
    );
  if (!now || !loaded || !account)
    return <div className="p-10">Memuat LingoNest…</div>;
  const done = (i: number) => !!data.plan?.[i]?.end,
    count = course.filter((_, i) => done(i)).length,
    next = course.findIndex((_, i) => !done(i)),
    wrong = bank.flatMap((_, i) => (data[i]?.bad ? [i] : []));
  const props = { data, save, play, go, open, wrong, start };
  const logo = (
    <button
      onClick={() => go(0)}
      className="flex items-center gap-2.5 text-[22px] font-extrabold tracking-tight"
    >
      <Image src="/logo.svg" alt="" width={38} height={38} />
      LingoNest
    </button>
  );
  const review = (
    <Card>
      <h3>
        {wrong.length
          ? wrong.length + " soal perlu diulang"
          : "Belum ada soal yang perlu diulang"}
      </h3>
      <p>
        Soal latihan yang salah akan muncul di sini sampai kamu menjawabnya
        dengan benar.
      </p>
      <Button onClick={() => (wrong.length ? start({ list: wrong }) : go(0))}>
        {wrong.length ? "Ulangi soal" : "Pilih materi"}
      </Button>
    </Card>
  );
  return (
    <>
      <aside className="hidden lg:flex fixed inset-y-0 w-60 bg-card border-r flex-col justify-between p-7">
        {logo}
        <div className="bg-accent rounded-2xl p-4 space-y-2">
          <Target className="text-accent-foreground" />
          <b className="block">Target skor 500</b>
          <small>TOEFL ITP Level 1</small>
        </div>
      </aside>
      <nav className={`fixed bottom-0 z-30 w-full grid grid-cols-5 bg-card border-t py-2 px-1 lg:bottom-auto lg:top-28 lg:w-60 lg:border-t-0 lg:border-r lg:grid-cols-1 lg:gap-2 lg:px-5 ${process.env.NODE_ENV==="development"?"max-lg:pl-14":""}`}>
        {nav.map((Icon, i) => (
          <button
            key={i}
            onClick={() => go(i)}
            aria-current={tab === i ? "page" : undefined}
            className={"navitem " + (tab === i ? "chosen" : "")}
          >
            <Icon size={21} />
            {titles[i]}
            {i === 3 && wrong.length > 0 && (
              <span className="hidden lg:block ml-auto">{wrong.length}</span>
            )}
          </button>
        ))}
      </nav>
      <div className="lg:ml-60">
        <header className="bg-card border-b">
          <div className="row mx-auto max-w-6xl px-4 sm:px-8 h-[74px]">
            <div className="lg:hidden">{logo}</div>
            <div className="hidden lg:flex gap-2 items-center text-muted-foreground font-semibold text-sm">
              <CalendarDays size={18} />
              {new Date(now).toLocaleDateString("id-ID", { dateStyle: "full" })}
            </div>
            <div className="flex gap-1 sm:gap-3 items-center">
              <b className="hidden min-[375px]:flex items-center gap-1 rounded-full bg-orange-100 text-orange-800 px-3 py-2 text-xs">
                <Flame size={17} fill="#fb923c" />
                {(data.last ?? 0) >= day() - 1 ? data.streak : 0} hari
              </b>
              <button
                className="p-2 border rounded-full"
                aria-label="Ganti tema"
                onClick={() => {
                  theme(!dark);
                  persist("dark", !dark);
                }}
              >
                {dark ? <Sun size={18} /> : <Moon size={18} />}
              </button>
              <AccountMenu
                account={account}
                status={status}
                guest={guest}
                copy={copy}
              />
            </div>
          </div>
        </header>
        <main className="mx-auto max-w-6xl px-4 sm:px-8 pt-7 sm:pt-9 pb-28 space-y-7">
          {dirty && (
            <div role="status" className="row rounded-xl bg-accent p-3 text-sm">
              {status}
              {account && status !== "Menyimpan…" && (
                <button className="link" onClick={flush}>
                  Coba lagi
                </button>
              )}
            </div>
          )}
          {account && guest && tab === 0 && !session && (
            <Card>
              <b>Progres tamu tersedia di browser ini</b>
              <p>Salin jika ini progres milikmu. Isi akun akan diganti.</p>
              <Button onClick={copy}>Salin progres tamu ke akun</Button>
            </Card>
          )}
          {error && (
            <button
              role="alert"
              onClick={() => warn("")}
              className="fixed bottom-24 z-40 bg-rose-100 text-rose-900 rounded-lg p-4 max-w-[85vw]"
            >
              {error} ×
            </button>
          )}
          {session ? (
            <Practice key={session.list.join()} session={session} {...props} />
          ) : d != null ? (
            <Lesson d={d} {...props} />
          ) : tab === 0 ? (
            <>
              <div>
                <h1>Halo, pejuang TOEFL! 👋</h1>
                <p className="mt-1">
                  Yuk, luangkan 25–30 menit untuk belajar hari ini.
                </p>
              </div>
              <button
                className="row w-full bg-card rounded-2xl border px-5 py-4 text-left hover:border-primary"
                onClick={() => go(4)}
              >
                <ChartColumn className="text-accent-foreground" />
                <span className="flex-1">
                  <b>Statistik belajar</b>
                  <br />
                  <small>
                    {count}/42 hari · {history.length} simulasi selesai ·{" "}
                    {wrong.length} soal perlu diulang
                  </small>
                </span>
                <ChevronRight />
              </button>
              <section className="hero rounded-3xl p-6 sm:p-9">
                <div className="min-[701px]:w-[50%] space-y-4">
                  <span className="inline-flex items-center gap-2 bg-white/80 text-blue-700 font-bold rounded-full text-xs px-3 py-2">
                    <GraduationCap size={17} /> Program 42 hari
                  </span>
                  <div>
                    <h2 className="text-[26px] leading-tight">
                      {next < 0
                        ? "Program selesai!"
                        : "Hari " + (next + 1) + " · " + lesson(next).title}
                    </h2>
                    <p className="mt-2 text-sm text-slate-600">
                      {next < 0
                        ? "Cek kesiapanmu di simulasi."
                        : "Minggu " +
                          (lesson(next).week + 1) +
                          " · " +
                          weeks[lesson(next).week]}
                    </p>
                  </div>
                  <div className="max-w-sm">
                    <div className="row text-xs font-bold">
                      <span>{count} dari 42 hari</span>
                      {Math.round((count / 42) * 100)}%
                    </div>
                    <progress max={42} value={count} />
                  </div>
                  <Button
                    className="shadow-md shadow-blue-500/20"
                    onClick={() => (next < 0 ? go(2) : open(next))}
                  >
                    {next < 0
                      ? "Buka simulasi"
                      : count || data.plan?.[next]?.pos
                        ? "Lanjutkan belajar"
                        : "Mulai belajar"}
                    <ArrowRight />
                  </Button>
                </div>
              </section>
              <section>
                <h2 className="mb-4">Latihan bebas</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-3 sm:gap-5">
                  {subjects.map((Icon, i) => (
                    <button
                      key={i}
                      onClick={() =>
                        start({
                          list: Array.from({ length: 6 }, (_, j) => i * 6 + j),
                        })
                      }
                      className="text-left group"
                    >
                      <Card className="h-full group-hover:border-primary">
                        <div className="row">
                          <span className={"p-3 rounded-2xl " + colors[i]}>
                            <Icon />
                          </span>
                          <ChevronRight
                            size={18}
                            className="text-muted-foreground"
                          />
                        </div>
                        <div>
                          <h3>{names[i]}</h3>
                          <small>
                            {
                              [
                                "Menyimak",
                                "Tata bahasa",
                                "Membaca",
                                "Kosakata",
                              ][i]
                            }{" "}
                            · 6 soal
                          </small>
                        </div>
                      </Card>
                    </button>
                  ))}
                </div>
              </section>
              <section>
                <h2 className="mb-4">Soal cerita</h2>
                <Card>
                  {stories.map(({ name, level, items }, i) => (
                    <button
                      key={name}
                      className="row text-left border-b last:border-0 pb-3 last:pb-0 hover:text-accent-foreground"
                      onClick={() => start({ list: items })}
                    >
                      <BookOpen size={22} className="text-accent-foreground" />
                      <span className="flex-1">
                        <b>{name}</b>
                        <br />
                        <small>
                          {level} · {items.filter((j) => data[j]).length}/3
                          dijawab
                        </small>
                      </span>
                      <ChevronRight size={18} />
                    </button>
                  ))}
                </Card>
              </section>
              {wrong.length > 0 && review}
              {exam?.finished && <Estimate exam={exam} />}
            </>
          ) : tab === 1 ? (
            <div className="stack">
              <h1>Program 42 hari</h1>
              <p>
                {count} hari selesai · Belajar satu sesi per hari. Setiap minggu
                ada enam pelajaran dan satu evaluasi. Jika hasilnya di bawah
                8/10, ulangi bagian yang sulit sebelum lanjut.
              </p>
              {weeks.map((s, w) => (
                <details
                  key={w}
                  className="panel"
                  open={w === Math.floor((next < 0 ? 41 : next) / 7)}
                >
                  <summary>
                    Minggu {w + 1} · {s}
                  </summary>
                  {course.slice(w * 7, w * 7 + 7).map((items, j) => {
                    const n = w * 7 + j,
                      r = data.plan?.[n];
                    return (
                      <button
                        key={n}
                        className="row text-left py-4 border-b last:border-0 w-full"
                        onClick={() => open(n)}
                      >
                        <small>Hari {n + 1}</small>
                        <b className="flex-1">{lesson(n).title}</b>
                        {r?.end ? (
                          <span className="link">
                            <Check />
                            {r.best}/{items.length}
                          </span>
                        ) : r?.pos ? (
                          "Lanjut"
                        ) : (
                          <ChevronRight />
                        )}
                      </button>
                    );
                  })}
                </details>
              ))}
              <Prep />
            </div>
          ) : tab === 2 ? (
            <Simulation exam={exam} save={saveExam} now={now} play={play} />
          ) : tab === 3 ? (
            <div className="stack">
              <h1>Ulasan</h1>
              {review}
            </div>
          ) : (
            <div className="space-y-6">
              <Statistics
                history={history}
                data={data}
                count={count}
                play={play}
                practice={(list) => start({ list })}
                open={open}
                simulate={() => go(2)}
              />
              <Card>
                <h3>Cadangan progres</h3>
                <p>
                  Progres akun tersimpan di PostgreSQL. Ekspor dari HTML lama,
                  lalu impor file JSON di sini untuk memindahkan progres dan
                  simulasi.
                </p>
                <input
                  ref={file}
                  hidden
                  type="file"
                  accept=".json"
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) restore(f);
                    e.target.value = "";
                  }}
                />
                <Button onClick={() => file.current?.click()}>
                  <Upload />
                  Impor progres
                </Button>
                <Button variant="outline" onClick={backup}>
                  <Download />
                  Ekspor progres
                </Button>
              </Card>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
