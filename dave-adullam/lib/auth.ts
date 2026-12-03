import { createHash, createHmac, timingSafeEqual } from "crypto";

const COOKIE = "da_admin";
const HOURS = 8;

const password = () => {
  const p = process.env.ADMIN_PASSWORD ?? "";
  return p.length >= 10 ? p : null; // no password, or a weak one: admin stays locked
};
export const configured = () => password() !== null;
const same = (a: string, b: string) => timingSafeEqual(createHash("sha256").update(a).digest(), createHash("sha256").update(b).digest());
const sign = (v: string) => createHmac("sha256", password()!).update(v).digest("hex");

export const checkPassword = (given: string) => configured() && same(given, password()!);

export function sessionCookie(clear = false) {
  const exp = String(Date.now() + HOURS * 3600_000);
  const value = clear ? "" : `${exp}.${sign(exp)}`;
  const secure = process.env.NODE_ENV === "production" ? "; Secure" : "";
  return `${COOKIE}=${value}; Path=/; HttpOnly; SameSite=Strict; Max-Age=${clear ? 0 : HOURS * 3600}${secure}`;
}

export function signedIn(req: Request) {
  if (!configured()) return false;
  const value = req.headers.get("cookie")?.match(new RegExp(`(?:^|; )${COOKIE}=([^;]+)`))?.[1];
  const [exp, sig] = value?.split(".") ?? [];
  return Boolean(exp && sig && Number(exp) > Date.now() && same(sig, sign(exp)));
}

// Blocks requests sent from other websites.
export function sameOrigin(req: Request) {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try { return new URL(origin).host === req.headers.get("host"); } catch { return false; }
}

export const deny = (error: string, status: number) => Response.json({ error }, { status });
