import { Prisma } from "@prisma/client";
import { db } from "@/lib/db";
import { credentials, hashPassword, allowed } from "@/lib/credentials";
export async function POST(req: Request) {
  if (
    req.headers.get("origin") !== new URL(process.env.AUTH_URL!).origin ||
    req.headers.get("content-type") !== "application/json"
  )
    return new Response(null, { status: 403 });
  const parsed = credentials.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const { email, password } = parsed.data;
  if (!allowed(email)) return new Response(null, { status: 429 });
  try {
    await db.user.create({
      data: {
        email,
        passwordHash: await hashPassword(password),
        progress: { create: { snapshot: { lingoNest: {}, nest140v1: null } } },
      },
      select: { id: true },
    });
    return new Response(null, { status: 201 });
  } catch (err) {
    return new Response(null, {
      status:
        err instanceof Prisma.PrismaClientKnownRequestError &&
        err.code === "P2002"
          ? 409
          : 503,
    });
  }
}
