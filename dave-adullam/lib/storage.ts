import { del, list, put } from "@vercel/blob";
import { randomUUID } from "crypto";
import { mkdir, readFile, rename, writeFile } from "fs/promises";
import path from "path";
import { clean, Content, defaultContent } from "./content";

// On Vercel, edits live in Vercel Blob. On your own computer, in data/content.json.
const useBlob = () => Boolean(process.env.BLOB_READ_WRITE_TOKEN || process.env.BLOB_STORE_ID);
const file = () => path.join(process.cwd(), "data", "content.json");

function assertWritable() {
  if (!useBlob() && process.env.VERCEL) throw new Error("Storage is not connected. In Vercel, create a public Blob store and connect it to this project, then redeploy.");
}

export async function readContent(): Promise<Content> {
  let raw: unknown;
  if (useBlob()) {
    const { blobs } = await list({ prefix: "content/" });
    const latest = blobs.sort((a, b) => b.pathname.localeCompare(a.pathname))[0];
    if (!latest) return defaultContent;
    const res = await fetch(latest.url, { cache: "no-store" });
    if (!res.ok) throw new Error("Could not read saved content");
    raw = await res.json();
  } else {
    try {
      raw = JSON.parse(await readFile(file(), "utf8"));
    } catch (e) {
      if ((e as NodeJS.ErrnoException).code === "ENOENT") return defaultContent;
      throw e;
    }
  }
  return clean(raw) as Content;
}

export async function writeContent(content: Content) {
  assertWritable();
  const body = JSON.stringify(content);
  if (useBlob()) {
    // A new file per save avoids stale caches and keeps the last 20 versions as backups.
    await put(`content/${Date.now()}.json`, body, { access: "public", contentType: "application/json", addRandomSuffix: true });
    const { blobs } = await list({ prefix: "content/" });
    const old = blobs.sort((a, b) => b.pathname.localeCompare(a.pathname)).slice(20);
    if (old.length) await del(old.map((b) => b.url));
  } else {
    await mkdir(path.dirname(file()), { recursive: true });
    await writeFile(file() + ".tmp", body);
    await rename(file() + ".tmp", file());
  }
}

export async function saveImage(data: Buffer, ext: string, type: string): Promise<string> {
  assertWritable();
  const name = `${randomUUID()}.${ext}`;
  if (useBlob()) return (await put(`uploads/${name}`, data, { access: "public", contentType: type })).url;
  const dir = path.join(process.cwd(), "public", "uploads");
  await mkdir(dir, { recursive: true });
  await writeFile(path.join(dir, name), data);
  return `/uploads/${name}`;
}
