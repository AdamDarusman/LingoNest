import { auth } from "@/auth";
import { db } from "@/lib/db";
import { snapshot } from "@/lib/snapshot";
import { z } from "zod";
export async function GET() {
  const session = await auth();
  if (!session?.user?.id)
    return Response.json(null, {
      status: 401,
      headers: { "Cache-Control": "private, no-store" },
    });
  const row = await db.progress.findUnique({
    where: { userId: session.user.id },
  });
  if (!row) return new Response(null, { status: 401 });
  return Response.json(
    {
      id: row.userId,
      email: session.user.email,
      version: row.version,
      snapshot: row.snapshot,
    },
    { headers: { "Cache-Control": "private, no-store" } },
  );
}
const update = z.object({
  id: z.string(),
  version: z.number().int().nonnegative(),
  snapshot,
});
export async function PUT(req: Request) {
  if (
    req.headers.get("origin") !== new URL(process.env.AUTH_URL!).origin ||
    req.headers.get("content-type") !== "application/json"
  )
    return new Response(null, { status: 403 });
  const session = await auth();
  if (!session?.user?.id) return new Response(null, { status: 401 });
  const parsed = update.safeParse(await req.json().catch(() => null));
  if (!parsed.success) return new Response(null, { status: 400 });
  const { id, version, snapshot: data } = parsed.data;
  if (id !== session.user.id) return new Response(null, { status: 403 });
  const { count } = await db.progress.updateMany({
    where: { userId: session.user.id, version },
    data: { snapshot: data, version: { increment: 1 } },
  });
  return new Response(null, { status: count ? 204 : 409 });
}
