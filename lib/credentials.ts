import { scrypt, randomBytes, timingSafeEqual } from "node:crypto";
import { z } from "zod";
export const credentials = z.object({
  email: z.string().trim().toLowerCase().max(254).email(),
  password: z.string().min(10).max(128),
});
function derive(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) =>
    scrypt(
      password,
      salt,
      64,
      { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 },
      (err, key) => (err ? reject(err) : resolve(key)),
    ),
  );
}
export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  return salt + ":" + (await derive(password, salt)).toString("hex");
}
export async function matches(password: string, hash?: string) {
  const [salt, hex] = hash?.split(":") ?? ["0".repeat(32), "0".repeat(128)];
  return (
    timingSafeEqual(await derive(password, salt), Buffer.from(hex, "hex")) &&
    !!hash
  );
}
// Local, single-process deployment. Limit authentication work per email.
const attempts = new Map<string, { until: number; count: number }>();
export function allowed(key: string) {
  const now = Date.now();
  for (const [id, r] of attempts) if (r.until <= now) attempts.delete(id);
  let r = attempts.get(key);
  if (!r) {
    if (attempts.size >= 500) return false;
    r = { until: now + 60000, count: 0 };
    attempts.set(key, r);
  }
  return ++r.count <= 10;
}
