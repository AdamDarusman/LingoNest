"use client";
import {
  GraduationCap,
  Mail,
  LockKeyhole,
  Eye,
  EyeOff,
  ArrowRight,
  LoaderCircle,
} from "lucide-react";
import { useRef, useState } from "react";
import { signIn, signOut } from "next-auth/react";
import { UserRound, X } from "lucide-react";
import { Button } from "./ui/button";
import type { Account } from "@/lib/snapshot";
export function AccountMenu({
  account,
  status,
  copy,
  guest,
}: {
  account: Account;
  status: string;
  copy: () => boolean;
  guest: boolean;
}) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  return (
    <>
      <button
        className="link border rounded-full p-2"
        aria-label="Akun saya"
        onClick={() => dialog.current?.showModal()}
      >
        <UserRound size={18} />
        <span className="hidden sm:inline">Akun</span>
      </button>
      <dialog
        data-lenis-prevent=""
        ref={dialog}
        className="m-auto rounded-3xl p-6 w-[min(92vw,400px)] bg-card text-card-foreground backdrop:bg-slate-950/40"
        onClose={() => setError("")}
      >
        <div className="row mb-5">
          <h2>Akun saya</h2>
          <button aria-label="Tutup" onClick={() => dialog.current?.close()}>
            <X />
          </button>
        </div>
        <div className="grid gap-4">
          <b className="break-all">{account.email}</b>
          <p>{status}</p>
          {guest && (
            <Button
              variant="outline"
              onClick={() => {
                if (copy()) dialog.current?.close();
              }}
            >
              Salin progres tamu ke akun
            </Button>
          )}
          <Button
            disabled={busy || status === "Menyimpan…"}
            onClick={async () => {
              if (
                status !== "Tersimpan di database" &&
                !confirm("Perubahan belum tersimpan. Tetap keluar?")
              )
                return;
              setBusy(true);
              try {
                await signOut({ redirect: false });
                window.location.reload();
              } catch {
                setError("Gagal keluar. Coba lagi.");
                setBusy(false);
              }
            }}
          >
            Keluar
          </Button>
        </div>
        {error && (
          <p role="alert" className="text-red-500 mt-3">
            {error}
          </p>
        )}
      </dialog>
    </>
  );
}

export function Login() {
  const [register, setRegister] = useState(false),
    [busy, setBusy] = useState(false),
    [error, setError] = useState("");
  const [visible, show] = useState(false);
  return (
    <main className="entrance">
      <section className="night">
        <div className="wordmark">
          <img src="/logo.svg" width="44" height="44" alt="" />
          LingoNest
        </div>
        <div className="intro">
          <h2>
            Langkah kecil hari ini,
            <br />
            makin dekat ke{" "}
            <span>
              500.
              <svg viewBox="0 0 116 15" aria-hidden="true">
                <path
                  d="M3 11Q54 -1 113 6M32 13Q64 7 101 10"
                  fill="none"
                  stroke="#ffda73"
                  strokeWidth="4"
                  strokeLinecap="round"
                />
              </svg>
            </span>
          </h2>
          <p>
            Siapkan diri untuk TOEFL ITP dengan latihan terarah selama 42 hari.
          </p>
        </div>
        <img className="campus" src="/night.svg" alt="" />
        <img className="reader" src="/reader.svg" alt="" />
      </section>
      <section className="auth-area">
        <div className="auth-box">
          <div className="cap">
            <GraduationCap size={31} strokeWidth={2} />
          </div>
          <h1>{register ? "Daftar LingoNest" : "Masuk ke LingoNest"}</h1>
          <p>
            {register
              ? "Buat akun untuk memulai program belajarmu."
              : "Selamat datang kembali! Yuk, lanjutkan belajarmu."}
          </p>
          <form
            className="login-form"
            onSubmit={async (ev) => {
              ev.preventDefault();
              const fields = new FormData(ev.currentTarget),
                email = String(fields.get("email")).trim(),
                password = String(fields.get("password"));
              setBusy(true);
              setError("");
              try {
                if (register) {
                  const r = await fetch("/api/register", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ email, password }),
                  });
                  if (!r.ok) {
                    setError(
                      r.status === 409
                        ? "Email sudah terdaftar. Silakan masuk."
                        : r.status === 429
                          ? "Tunggu satu menit sebelum mencoba lagi."
                          : "Pendaftaran gagal. Periksa email dan koneksi database.",
                    );
                    return;
                  }
                }
                const r = await signIn("credentials", {
                  email,
                  password,
                  redirect: false,
                });
                if (!r?.ok || r.error) {
                  setError(
                    "Gagal masuk. Periksa email dan kata sandi, atau coba lagi dalam satu menit.",
                  );
                  return;
                }
                window.location.reload();
              } catch {
                setError("Tidak dapat menghubungi server.");
              } finally {
                setBusy(false);
              }
            }}
          >
            <label htmlFor="email">Email</label>
            <div className="entry">
              <Mail />
              <input
                id="email"
                name="email"
                type="email"
                placeholder="nama@email.com"
                autoComplete="email"
                required
                maxLength={254}
              />
            </div>
            <label htmlFor="password">Kata sandi</label>
            <div className="entry">
              <LockKeyhole />
              <input
                id="password"
                name="password"
                type={visible ? "text" : "password"}
                placeholder={
                  register ? "Minimal 10 karakter" : "Masukkan kata sandi"
                }
                autoComplete={register ? "new-password" : "current-password"}
                required
                minLength={10}
                maxLength={128}
              />
              <button
                type="button"
                aria-label={
                  visible ? "Sembunyikan kata sandi" : "Tampilkan kata sandi"
                }
                onClick={() => show(!visible)}
              >
                {visible ? <EyeOff /> : <Eye />}
              </button>
            </div>
            {error && (
              <p
                role="alert"
                className="rounded-xl bg-rose-50 px-4 py-3 text-sm text-rose-800"
              >
                {error}
              </p>
            )}
            <Button type="submit" disabled={busy}>
              {busy ? (
                <>
                  <LoaderCircle className="motion-safe:animate-spin" />
                  Memproses…
                </>
              ) : (
                <>
                  {register ? "Buat akun" : "Masuk"}
                  <ArrowRight />
                </>
              )}
            </Button>
            <button
              className="switch-auth"
              type="button"
              disabled={busy}
              aria-label={
                register
                  ? "Sudah punya akun? Masuk"
                  : "Belum punya akun? Daftar"
              }
              onClick={() => {
                setRegister(!register);
                setError("");
                show(false);
              }}
            >
              {register ? "Sudah punya akun? " : "Belum punya akun? "}
              <b>{register ? "Masuk" : "Daftar"}</b>
            </button>
          </form>
        </div>
      </section>
    </main>
  );
}
