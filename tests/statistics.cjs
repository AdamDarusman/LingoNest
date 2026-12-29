const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const db = new (require("@prisma/client").PrismaClient)();
const { randomUUID } = require("node:crypto");
const email = randomUUID() + "@example.invalid";
const { tests } = require("../lib/content.json");
async function run() {
  const browser = await chromium.launch({ channel: "msedge" });
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 900 } });
    p.setDefaultTimeout(20000);
    p.on("dialog", (d) => d.accept());
    p.on("pageerror", (e) => console.error(e.message));
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    await p.goto(process.env.TEST_URL || "http://127.0.0.1:3078");
    await click("Belum punya akun? Daftar");
    await p.fill("[name=email]", email);
    await p.fill("[name=password]", randomUUID());
    await click("Buat akun");
    await click("Progres");
    await p.getByText("Buka simulasi").waitFor();
    const mock = {
      lingoNest: {
        6: { bad: true, total: 4, hits: 1, date: 20000 },
        0: { bad: false, total: 6, hits: 5, date: 20000 },
      },
      nest140v1: null,
    };
    async function upload() {
      const response = p.waitForResponse((r) => r.request().method() === "PUT");
      await p
        .locator("input[type=file]")
        .setInputFiles({
          name: "test.json",
          mimeType: "application/json",
          buffer: Buffer.from(JSON.stringify(mock)),
        });
      assert.equal((await response).status(), 204);
    }
    for (const [j, score] of [50, 70, 65, 85, 95, 110].entries()) {
      const answers = Object.fromEntries(
        tests.map((t, i) => [i, i % 7 < score / 20 ? t.c : (t.c + 1) % 4]),
      );
      mock.nest140v1 = {
        index: 139,
        part: 3,
        deadline: Date.now(),
        answers,
        flags: {},
        finished: true,
        ...(j ? { completedAt: Date.now() - (6 - j) * 86400000 } : {}),
      };
      await upload();
    }
    await p.reload();
    await click("Progres");
    await p.getByText("Analisis simulasi #6").waitFor();
    await p.getByText("Fokus latihan · Structure").waitFor();
    if (process.env.CAPTURE) await p.screenshot({ path: "stats-demo.png" });
    for (const width of [390, 320]) {
      await p.setViewportSize({ width, height: 830 });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    }
    await p.getByRole("button", { name: /Simulasi 1, estimasi/ }).click();
    await click("Pembahasan simulasi #1");
    await p.getByText("Hasil simulasi").waitFor();
    await click("Kembali ke riwayat");
    await click("Simulasi");
    await click("Ulangi paket yang sama");
    await click("Selesai bagian ini");
    await click("Selesai bagian ini");
    await click("Kumpulkan ujian");
    await p.getByText("Hasil simulasi").waitFor();
    await p.getByRole("status").waitFor({ state: "hidden" });
    await p.reload();
    await click("Progres");
    await p.getByText("Analisis simulasi #7").waitFor();
    const user = await db.user.findUnique({
      where: { email },
      include: { progress: true },
    });
    assert.equal(user.progress.snapshot.history.length, 7);
    assert.equal(user.progress.snapshot.history[0].at, null);
    assert.equal(user.progress.snapshot.history[6].choices, "-".repeat(140));
    console.log("Statistics passed");
  } finally {
    await browser.close();
    await db.user.deleteMany({ where: { email } });
    await db.$disconnect();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
