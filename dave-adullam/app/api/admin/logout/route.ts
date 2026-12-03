import { deny, sameOrigin, sessionCookie } from "@/lib/auth";

export async function POST(req: Request) {
  if (!sameOrigin(req)) return deny("Not allowed", 403);
  return Response.json({ ok: true }, { headers: { "Set-Cookie": sessionCookie(true) } });
}
