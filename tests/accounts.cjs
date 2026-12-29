const { chromium } = require("playwright-core");
const { PrismaClient } = require("@prisma/client");
const assert = require("node:assert/strict");
const { randomUUID } = require("node:crypto");
const db = new PrismaClient();
const url = "http://127.0.0.1:3078";
const emails = [
  randomUUID() + "@example.invalid",
  randomUUID() + "@example.invalid",
];
const password = randomUUID();
async function run() {
  const browser = await chromium.launch({ channel: "msedge", headless: true });
  try {
    const p = await (
      await browser.newContext({ viewport: { width: 390, height: 850 } })
    ).newPage();
    p.setDefaultTimeout(9000);
    p.on("dialog", (d) => d.accept());
    const click = (name) =>
      p.getByRole("button", { name, exact: true }).first().click();
    const user = () =>
      p.evaluate(async () => await (await fetch("/api/progress")).json());
    async function login(i, signup = true) {
      await p.getByRole("heading", { name: "Masuk ke LingoNest" }).waitFor();
      if (signup) await click("Belum punya akun? Daftar");
      await p.locator("input[name=email]").fill(emails[i]);
      await p.locator("input[name=password]").fill(password);
      await p
        .locator("form button[type=submit],form button:not([type])")
        .first()
        .click();
      await p.getByRole("button", { name: "Akun saya" }).waitFor();
      assert.equal((await user()).email, emails[i]);
    }
    async function logout() {
      await click("Akun saya");
      await click("Keluar");
      await p.getByRole("button", { name: "Masuk", exact: true }).waitFor();
      assert.equal(await user(), null);
    }
    async function saved(fn) {
      const req = p.waitForResponse(
        (r) =>
          r.url().endsWith("/api/progress") && r.request().method() === "PUT",
      );
      await fn();
      assert.equal((await req).status(), 204);
    }
    await p.goto(url);
    await p.getByRole("heading", { name: "Masuk ke LingoNest" }).waitFor();
    assert.equal(await p.locator("nav").count(), 0);
    assert.equal((await p.request.get(url + "/api/progress")).status(), 401);
    await p.evaluate(
      () =>
        (localStorage.lingoNest = JSON.stringify({
          plan: { 0: { pos: 1, score: 0, best: 0 } },
        })),
    );
    await p.reload();
    assert.equal(await p.getByText("Mulai belajar").count(), 0);
    await login(0);
    await saved(() => click("Salin progres tamu ke akun"));
    await click("Lanjutkan belajar");
    await click("Lanjutkan soal 2");
    await saved(() => p.locator(".choice").first().click());
    await click("Simulasi");
    await saved(() => click("Mulai simulasi"));
    await saved(() => click("Tandai"));
    await saved(() => p.locator(".choice").nth(2).click());
    let old = await user();
    assert.equal(old.snapshot.lingoNest.plan[0].pos, 2);
    assert.equal(old.snapshot.nest140v1.answers[0], 2);
    const write = (payload) =>
      p.evaluate(
        async (body) =>
          (
            await fetch("/api/progress", {
              method: "PUT",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(body),
            })
          ).status,
        payload,
      );
    assert.equal(await write({ ...old, version: 0 }), 409);
    const tab = await p.context().newPage();
    await tab.goto(url);
    await tab.getByRole("button", { name: "Akun saya" }).waitFor();
    await logout();
    await tab.getByRole("heading", { name: "Masuk ke LingoNest" }).waitFor();
    await tab.close();
    assert.equal(await write(old), 401);
    await login(1);
    assert.deepEqual((await user()).snapshot.lingoNest, {});
    assert.equal(await write(old), 403);
    await logout();
    await login(0, false);
    assert.deepEqual(await user(), old);
    await click("Simulasi");
    await click("Lanjutkan simulasi");
    await p.getByText("Ditandai", { exact: true }).waitFor();
    console.log(
      "Login, registration, logout, guest copy, persistence, isolation and stale writes passed.",
    );
  } finally {
    await browser.close();
    await db.user.deleteMany({ where: { email: { in: emails } } });
    await db.$disconnect();
  }
}
run().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
