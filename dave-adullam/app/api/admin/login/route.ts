import { checkPassword, configured, deny, sameOrigin, sessionCookie } from "@/lib/auth";

// Slows password guessing. Held in memory, so it is per server instance.
const fails = new Map<string, { n: number; until: number }>();

export async function POST(req: Request) {
  if (!sameOrigin(req)) return deny("Not allowed", 403);
  if (!configured()) return deny("Set ADMIN_PASSWORD (10 characters or more) in your environment variables, then restart or redeploy.", 503);
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0] ?? "local";
  const f = fails.get(ip);
  if (f && f.n >= 5 && f.until > Date.now()) return deny("Too many attempts. Try again in 15 minutes.", 429);
  const body = await req.json().catch(() => null);
  if (!checkPassword(String(body?.password ?? ""))) {
    fails.set(ip, { n: f && f.until > Date.now() ? f.n + 1 : 1, until: Date.now() + 900_000 });
    await new Promise((r) => setTimeout(r, 600));
    return deny("Wrong password", 401);
  }
  fails.delete(ip);
  return Response.json({ ok: true }, { headers: { "Set-Cookie": sessionCookie() } });
}
