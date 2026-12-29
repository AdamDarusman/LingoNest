import { useEffect, useRef, useState } from "react";
import { advance, type Exam, type Progress } from "./learn";
import {
  archive,
  snapshot,
  type Snapshot,
  type Account,
  type Attempt,
} from "./snapshot";
function guestData(): Snapshot {
  return snapshot.parse({
    lingoNest: JSON.parse(localStorage.lingoNest || "{}"),
    nest140v1: JSON.parse(localStorage.nest140v1 || "null"),
  }) as Snapshot;
}
const clean = "Tersimpan di database";
export function useProgress() {
  const [account, setAccount] = useState<Account | null>(null),
    [loaded, setLoaded] = useState(false),
    [failure, fail] = useState(false),
    [guest, setGuest] = useState(false);
  const [data, setData] = useState<Progress>({}),
    [exam, setExam] = useState<Exam | null>(null);
  const [status, state] = useState(clean);
  const [history, setHistory] = useState<Attempt[]>([]);
  const current = useRef<Snapshot>({ lingoNest: {}, nest140v1: null }),
    pending = useRef<Snapshot | null>(null),
    sending = useRef(false),
    version = useRef(0);
  function apply(s: Snapshot) {
    const records = archive(s);
    current.current = { ...s, history: records };
    setHistory(records);
    setData(s.lingoNest);
    setExam(s.nest140v1);
  }
  useEffect(() => {
    let live = true;
    fetch("/api/progress", { cache: "no-store" })
      .then(async (r) => {
        if (r.status === 401) {
          location.reload();
          return;
        }
        if (!r.ok) throw Error();
        const user = await r.json();
        if (!live) return;
        if (user) {
          apply(snapshot.parse(user.snapshot) as Snapshot);
          version.current = user.version;
          setAccount({ id: user.id, email: user.email, version: user.version });
          try {
            const local = guestData();
            setGuest(
              !!local.nest140v1 || Object.keys(local.lingoNest).length > 0,
            );
          } catch {}
        } else {
          location.reload();
          return;
        }
        setLoaded(true);
      })
      .catch(() => {
        if (live) fail(true);
      });
    function protect(e: BeforeUnloadEvent) {
      if (sending.current || pending.current) {
        e.preventDefault();
        e.returnValue = true;
      }
    }
    window.addEventListener("beforeunload", protect);
    return () => {
      live = false;
      window.removeEventListener("beforeunload", protect);
    };
  }, []);
  useEffect(() => {
    if (!loaded) return;
    if (!account) {
      location.reload();
      return;
    }
    let live = true;
    async function verify() {
      try {
        const r = await fetch("/api/auth/session", { cache: "no-store" });
        const s = await r.json();
        if (live && s?.user?.id !== account?.id) {
          pending.current = null;
          setAccount(null);
        }
      } catch {}
    }
    const timer = setInterval(verify, 60000);
    window.addEventListener("focus", verify);
    window.addEventListener("pageshow", verify);
    const channel = new BroadcastChannel("next-auth");
    channel.onmessage = () => void verify();
    return () => {
      live = false;
      channel.close();
      clearInterval(timer);
      window.removeEventListener("focus", verify);
      window.removeEventListener("pageshow", verify);
    };
  }, [loaded, account]);
  async function flush() {
    if (!account || sending.current) return;
    sending.current = true;
    state("Menyimpan…");
    try {
      while (pending.current) {
        const next: Snapshot = pending.current;
        const body = JSON.stringify({
          id: account.id,
          version: version.current,
          snapshot: next,
        });
        const response = await fetch("/api/progress", {
          method: "PUT",
          keepalive: new Blob([body]).size < 60000,
          headers: { "Content-Type": "application/json" },
          body,
        });
        if (response.status === 401 || response.status === 403) {
          pending.current = null;
          setAccount(null);
          state("Sesi sudah berakhir.");
          return;
        }
        if (!response.ok) {
          state(
            response.status === 409
              ? "Progres berubah di tab lain. Ekspor cadangan lalu muat ulang."
              : "Belum tersimpan. Periksa koneksi atau ekspor cadangan.",
          );
          return;
        }
        version.current++;
        if (pending.current === next) pending.current = null;
      }
      state(clean);
    } catch {
      state("Koneksi terputus. Perubahan belum tersimpan.");
    } finally {
      sending.current = false;
    }
  }
  function store(s: Snapshot) {
    if (!account) return;
    if (s.history !== current.current.history) {
      const unique = new Map(
        [...archive(current.current), ...archive(s)].map((r) => [
          String(r.at) + r.choices,
          r,
        ]),
      );
      s = {
        ...s,
        history: [...unique.values()].sort((a, b) => (a.at ?? 0) - (b.at ?? 0)),
      };
    }
    apply(s);
    pending.current = current.current;
    void flush();
  }
  function copy() {
    if (
      !confirm(
        "Ganti progres akun dengan progres tamu browser ini? Salinan lama tetap tersimpan di browser ini.",
      )
    )
      return false;
    const s = guestData();
    store({ ...s, nest140v1: s.nest140v1 ? advance(s.nest140v1) : null });
    setGuest(false);
    return true;
  }
  function save(p: Progress) {
    store({ ...current.current, lingoNest: p });
  }
  function saveExam(e: Exam) {
    store({ ...current.current, nest140v1: e });
  }
  return {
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
    dirty: status !== clean,
  };
}
