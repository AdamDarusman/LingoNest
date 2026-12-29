const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
const db = new (require("@prisma/client").PrismaClient)();
const email = require("node:crypto").randomUUID() + "@example.invalid";
const content = require("../lib/content.json");
const url = process.env.TEST_URL || "http://127.0.0.1:3078";
async function run() {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  try {
    const p = await browser.newPage({ viewport: { width: 1366, height: 900 } });
    p.setDefaultTimeout(4500);
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("dialog", (d) => d.accept());
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    await p.goto(url);
    await click("Belum punya akun? Daftar");
    await p.locator("[name=email]").fill(email);
    await p
      .locator("[name=password]")
      .fill(require("node:crypto").randomUUID());
    await click("Buat akun");
    await p.getByText("Mulai belajar").waitFor();
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await p.locator("html.lenis").waitFor();
    assert.equal(
      await p.evaluate(
        () =>
          getComputedStyle(document.documentElement, "::-webkit-scrollbar")
            .width,
      ),
      "12px",
    );
    await p.mouse.move(650, 420);
    await p.mouse.wheel(0, 460);
    await p.waitForFunction(
      () =>
        scrollY > 0 &&
        document.documentElement.classList.contains("lenis-smooth"),
    );
    await click("Program");
    await p.waitForTimeout(400);
    assert.equal(await p.evaluate(() => scrollY), 0);
    await p.emulateMedia({ reducedMotion: "reduce" });
    await p.locator("html.lenis").waitFor({ state: "detached" });
    await p.emulateMedia({ reducedMotion: "no-preference" });
    await p.locator("html.lenis").waitFor();
    await click("Beranda");
    for (const width of [1366, 390, 320]) {
      await p.setViewportSize({ width, height: 850 });
      assert(
        await p.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      if (process.env.CAPTURE)
        await p.screenshot({ path: "home" + width + ".png" });
    }
    await click("Mulai belajar");
    await click("Kerjakan latihan");
    await p.locator(".choice").first().click();
    assert.equal(await p.locator(".choice.bad").evaluate(el=>getComputedStyle(el).animationName),"nest-shake")
    assert.equal(await p.locator(".confetti").count(),0)
    await p.emulateMedia({reducedMotion:"reduce"})
    assert.equal(await p.locator(".choice.bad").evaluate(el=>getComputedStyle(el).animationName),"none")
    await p.emulateMedia({reducedMotion:"no-preference"})

    await p.getByRole("status").waitFor({ state: "hidden" });
    await p.reload();
    await click("Lanjutkan belajar");
    await click("Lanjutkan soal 2");
    await p.locator(".choice").first().click();
    assert.equal(await p.locator(".choice.win").evaluate(el=>getComputedStyle(el).animationName),"nest-win")
    assert.equal(await p.locator(".confetti i").count(),18)
    await click("Soal berikutnya")
    await p.locator(".choice").nth(1).click()
    await p.getByText("2 benar berturut-turut!").waitFor()
    await click("Beranda");
    await p.getByText("The Blue Lunch Box").click();
    await p.getByText("Terjemahan cerita dan pertanyaan").click();
    await p.locator(".choice").first().click();
    await click("Simulasi");
    await click("Mulai simulasi");
    await click("Tandai");
    await p.locator(".choice").first().click();
    assert.equal(await p.locator(".win,.bad,.good,.feedback").count(),0)
    await click("Berikutnya");
    await p.getByRole("status").waitFor({ state: "hidden" });
    await p.reload();
    await click("Simulasi");
    await click("Lanjutkan simulasi");
    await p.getByText("Soal 2 / 140").waitFor();
    await click("Selesai bagian ini");
    await p.getByText("Soal 51 / 140").waitFor();
    await click("Selesai bagian ini");
    await p.getByText("Soal 91 / 140").waitFor();
    await click("Kumpulkan ujian");
    await p.getByText("Hasil simulasi").waitFor();
    assert.equal(await p.locator("summary").count(), 281);
    await p.locator("summary").nth(1).click();
    await p.getByText("Terjemahan Indonesia").first().click();
    await click("Progres");
    const download = p.waitForEvent("download");
    await click("Ekspor progres");
    const backup = await (await download).path();
    await p.locator("input[type=file]").setInputFiles(backup);
    await p.waitForTimeout(250);
    const legacy = await browser.newPage();
    await legacy.goto(
      require("node:url").pathToFileURL(
        require("node:path").resolve("index.html"),
      ).href,
    );
    assert.equal(
      await legacy.getByText("Mulai belajar", { exact: true }).count(),
      0,
    );
    await legacy.evaluate(
      () =>
        (localStorage.lingoNest = JSON.stringify({
          plan: { 0: { pos: 1, score: 0, best: 0 } },
        })),
    );
    const oldDownload = legacy.waitForEvent("download");
    await legacy.getByText("Ekspor progres ke aplikasi baru").click();
    const oldFile = await (await oldDownload).path();
    const saved = p.waitForResponse((r) => r.request().method() === "PUT");
    await p.locator("input[type=file]").setInputFiles(oldFile);
    assert.equal((await saved).status(), 204);
    await p.waitForFunction(() => !localStorage.nest140v1);
    await p.getByRole("status").waitFor({ state: "hidden" });
    await p.reload();
    await click("Lanjutkan belajar");
    await click("Lanjutkan soal 2");
    assert.equal(
      await p.evaluate(
        async () =>
          (await (await fetch("/api/progress")).json()).snapshot.lingoNest
            .plan[0].pos,
      ),
      1,
    );
    assert.deepEqual(errors, []);
    assert.equal(content.tests.length, 140);
    assert.equal(content.bank.length, 147);
    console.log("Passed");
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
