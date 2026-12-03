import { deny, sameOrigin, signedIn } from "@/lib/auth";
import { clean, Content } from "@/lib/content";
import { readContent, writeContent } from "@/lib/storage";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  if (!signedIn(req)) return deny("Please sign in", 401);
  try {
    return Response.json(await readContent(), { headers: { "Cache-Control": "no-store" } });
  } catch (e) {
    return deny((e as Error).message, 500);
  }
}

export async function PUT(req: Request) {
  if (!sameOrigin(req)) return deny("Not allowed", 403);
  if (!signedIn(req)) return deny("Please sign in", 401);
  let content: Content;
  try {
    content = clean(await req.json()) as Content;
  } catch (e) {
    return deny((e as Error).message, 400);
  }
  try {
    await writeContent(content);
    return Response.json({ ok: true });
  } catch (e) {
    return deny((e as Error).message, 500);
  }
}
