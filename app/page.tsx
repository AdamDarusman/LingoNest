import { auth } from "@/auth";
import { db } from "@/lib/db";
import Home from "./home";
import { Login } from "@/components/account";
export default async function Page() {
  const session = await auth();
  const active =
    session?.user?.id &&
    (await db.progress.findUnique({
      where: { userId: session.user.id },
      select: { userId: true },
    }));
  return active ? <Home /> : <Login />;
}
