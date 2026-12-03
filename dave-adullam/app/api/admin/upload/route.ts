import { deny, sameOrigin, signedIn } from "@/lib/auth";
import { saveImage } from "@/lib/storage";

// The file's first bytes decide its type; the name and header are not trusted.
function sniff(b: Buffer): [string, string] | null {
  if (b.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return ["jpg", "image/jpeg"];
  if (b.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 13, 10, 26, 10]))) return ["png", "image/png"];
  if (b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") return ["webp", "image/webp"];
  return null;
}

export async function POST(req: Request) {
  if (!sameOrigin(req)) return deny("Not allowed", 403);
  if (!signedIn(req)) return deny("Please sign in", 401);
  const file = (await req.formData().catch(() => null))?.get("file");
  if (!(file instanceof Blob)) return deny("No file received", 400);
  if (file.size > 1_000_000) return deny("Image is larger than 1 MB", 413);
  const data = Buffer.from(await file.arrayBuffer());
  const kind = sniff(data);
  if (!kind) return deny("Use a JPG, PNG or WebP image", 415);
  try {
    return Response.json({ url: await saveImage(data, ...kind) });
  } catch (e) {
    return deny((e as Error).message, 500);
  }
}
