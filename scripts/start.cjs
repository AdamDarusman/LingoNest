const { spawnSync } = require("node:child_process");
const host = "127.0.0.1";
const port = "3078";
const url = "http://" + host + ":" + port;

async function start() {
  try {
    const response = await fetch(url, {
      redirect: "manual",
      signal: AbortSignal.timeout(5000),
    });
    if (response.ok && /<title>[^<]*LingoNest/i.test(await response.text())) {
      console.log("LingoNest sudah berjalan. Buka " + url);
      return;
    }
    throw new Error("Port 3078 terpakai, tetapi halaman LingoNest tidak terdeteksi.");
  } catch (error) {
    if (error.cause?.code !== "ECONNREFUSED") throw error;
  }
  const result = spawnSync(process.execPath, [
    require.resolve("next/dist/bin/next"), "start", "-H", host, "-p", port,
  ], { stdio: "inherit" });
  if (result.error) throw result.error;
  process.exitCode = result.status ?? 1;
}

start().catch((error) => {
  console.error("Gagal memeriksa server lokal.", error.message);
  process.exitCode = 1;
});
