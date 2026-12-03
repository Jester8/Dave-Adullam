"use client";
import { useCallback, useEffect, useState } from "react";
import { Content, imageKeys, templates } from "@/lib/content";

type Json = any; // the editor walks any shape of content

const sectionNames: Record<string, string> = {
  theme: "Colours & animation", brand: "Name & logo", seo: "Google & sharing", nav: "Menu", contact: "Contact details",
  hero: "Home hero", marquee: "Scrolling strip", gallery: "Photos", films: "Videos", testimonials: "Testimonials",
  faq: "FAQs", clients: "Clients", about: "About page", director: "Creative Director", services: "Services",
  cta: "Call to action", footer: "Footer",
};
const fieldNames: Record<string, string> = {
  src: "Photo", w: "Width", h: "Height", logoMark: "Small logo (menu bar)", whatsapp: "WhatsApp link (used by booking buttons)",
  href: "Link", show: "Show this section", intro: "Opening animation", cursor: "Custom mouse cursor",
  animations: "All animations", accent: "Accent colour", background: "Background colour (keep it dark)", kicker: "Small heading",
};
const label = (k: string) => fieldNames[k] ?? k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

async function api(url: string, init?: RequestInit) {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error ?? "Something went wrong"), { status: res.status });
  return data;
}

// Shrinks large camera files in the browser before uploading.
async function upload(file: File) {
  const bitmap = await createImageBitmap(file);
  const keepAlpha = file.type !== "image/jpeg";
  let max = keepAlpha ? 1600 : 2400;
  let blob: Blob, w: number, h: number;
  do {
    const k = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
    w = Math.round(bitmap.width * k); h = Math.round(bitmap.height * k);
    const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
    canvas.getContext("2d")!.drawImage(bitmap, 0, 0, w, h);
    blob = await new Promise<Blob>((r) => canvas.toBlob((b) => r(b!), keepAlpha ? "image/webp" : "image/jpeg", 0.86));
    max = Math.round(max * 0.75);
  } while (blob.size > 3_900_000);
  const form = new FormData();
  form.append("file", blob);
  const { url } = await api("/api/admin/upload", { method: "POST", body: form });
  return { url: url as string, w, h };
}

function FilePick({ text, multiple, onFiles }: { text: string; multiple?: boolean; onFiles: (f: File[]) => Promise<void> }) {
  const [busy, setBusy] = useState(false);
  return (
    <label className="a-btn">
      {busy ? "Uploading…" : text}
      <input type="file" hidden accept="image/jpeg,image/png,image/webp" multiple={multiple} disabled={busy}
        onChange={async (e) => {
          const input = e.target;
          const files = Array.from(input.files ?? []);
          if (!files.length) return;
          setBusy(true);
          try { await onFiles(files); } catch (err) { alert((err as Error).message); }
          setBusy(false);
          input.value = "";
        }} />
    </label>
  );
}

type Change = (fn: (old: Json) => Json) => void;

function Field({ name, path, value, change }: { name: string; path: string; value: Json; change: Change }) {
  const child = (key: string | number): Change => (fn) =>
    change((old) => {
      const copy: Json = Array.isArray(old) ? [...old] : { ...old };
      copy[key] = fn(copy[key]);
      return copy;
    });

  if (Array.isArray(value)) {
    const move = (i: number, d: number) => change((old) => {
      const a = [...old];
      if (a[i + d] === undefined) return old;
      [a[i], a[i + d]] = [a[i + d], a[i]];
      return a;
    });
    return (
      <fieldset>
        <legend>{label(name)} ({value.length})</legend>
        {value.map((item, i) => (
          <div className="a-item" key={i}>
            <div className="a-tools">
              <strong>{i + 1}. {item?.title || item?.name || item?.question || item?.label || ""}</strong>
              <button type="button" onClick={() => move(i, -1)} disabled={i === 0} aria-label="Move up">↑</button>
              <button type="button" onClick={() => move(i, 1)} disabled={i === value.length - 1} aria-label="Move down">↓</button>
              <button type="button" className="danger" onClick={() => confirm("Remove this item?") && change((old) => old.filter((_: Json, n: number) => n !== i))}>Remove</button>
            </div>
            <Field name={typeof item === "string" ? "" : String(i)} path={path} value={item} change={child(i)} />
          </div>
        ))}
        <div className="a-row">
          <button type="button" className="a-btn" onClick={() => change((old) => [...old, structuredClone(templates[path])])}>+ Add</button>
          {path === "gallery.photos" && (
            <FilePick text="Upload several photos" multiple onFiles={async (files) => {
              for (const f of files) {
                const { url, w, h } = await upload(f);
                change((old) => [{ src: url, w, h, title: f.name.replace(/\.\w+$/, ""), category: "Portrait" }, ...old]);
              }
            }} />
          )}
        </div>
      </fieldset>
    );
  }

  if (value && typeof value === "object") {
    return (
      <div>
        {Object.entries(value).filter(([k]) => k !== "w" && k !== "h").map(([k, v]) =>
          k === "src" || k === "image" || k === "logo" || k === "logoMark" ? (
            <div className="a-field" key={k}>
              <span>{label(k)}</span>
              <div className="a-row">
                {v ? <img src={v as string} alt="" /> : null}
                <FilePick text={v ? "Replace" : "Upload"} onFiles={async ([f]) => {
                  const up = await upload(f);
                  change((old) => ({ ...old, [k]: up.url, ...(k === "src" ? { w: up.w, h: up.h } : {}) }));
                }} />
              </div>
            </div>
          ) : (
            <Field key={k} name={k} path={path ? `${path}.${k}` : k} value={v} change={child(k)} />
          ),
        )}
      </div>
    );
  }

  if (typeof value === "boolean") {
    return (
      <label className="a-check"><input type="checkbox" checked={value} onChange={(e) => change(() => e.target.checked)} /> {label(name)}</label>
    );
  }
  const long = /paragraphs|text|quote|answer|description|subtitle|address/i.test(path) || String(value).length > 70;
  const color = path === "theme.accent" || path === "theme.background";
  return (
    <label className="a-field">
      {name && <span>{label(name)}</span>}
      {long ? <textarea rows={4} value={value} onChange={(e) => change(() => e.target.value)} />
        : <input type={color ? "color" : "text"} value={value} onChange={(e) => change(() => e.target.value)} />}
    </label>
  );
}

export default function Admin() {
  const [content, setContent] = useState<Content | null>(null);
  const [state, setState] = useState<"loading" | "login" | "ready">("loading");
  const [section, setSection] = useState("gallery");
  const [message, setMessage] = useState("");
  const [dirty, setDirty] = useState(false);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    try {
      setContent(await api("/api/admin/content"));
      setState("ready");
      setMessage("");
    } catch (e) {
      setState("login");
      if ((e as { status?: number }).status !== 401) setMessage((e as Error).message);
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  useEffect(() => {
    const warn = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  async function login(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const password = new FormData(e.currentTarget).get("password");
    try {
      await api("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) });
      // Keep unsaved work if the session simply expired.
      if (content && dirty) { setState("ready"); setMessage("Signed in again. Press Save."); } else await load();
    } catch (err) { setMessage((err as Error).message); }
  }

  async function save() {
    setSaving(true);
    const sent = content;
    try {
      await api("/api/admin/content", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(sent) });
      setContent((now) => { setDirty(now !== sent); return now; });
      setMessage("Saved. Your website is updated.");
    } catch (e) {
      if ((e as { status?: number }).status === 401) setState("login");
      setMessage((e as Error).message);
    }
    setSaving(false);
  }

  const change = useCallback((key: string): Change => (fn) => {
    setContent((c) => c && ({ ...c, [key]: fn((c as Json)[key]) }));
    setDirty(true);
    setMessage("");
  }, []);

  if (state === "loading") return <div className="admin a-login"><p>Loading…</p></div>;
  if (state === "login" || !content) {
    return (
      <div className="admin a-login">
        <form onSubmit={login}>
          <h1>Admin sign in</h1>
          <label className="a-field"><span>Password</span><input type="password" name="password" required autoFocus autoComplete="current-password" /></label>
          <button className="a-btn primary">Sign in</button>
          <p role="alert">{message}</p>
        </form>
      </div>
    );
  }
  return (
    <div className="admin">
      <header>
        <strong>{content.brand.name} · Admin</strong>
        <p role="status">{message || (dirty ? "Unsaved changes" : "")}</p>
        <a className="a-btn" href="/" target="_blank">View site</a>
        <button className="a-btn" onClick={async () => {
          if (dirty && !confirm("Sign out without saving?")) return;
          await api("/api/admin/logout", { method: "POST" });
          setContent(null); setDirty(false); setState("login");
        }}>Sign out</button>
        <button className="a-btn primary" onClick={save} disabled={!dirty || saving}>{saving ? "Saving…" : "Save changes"}</button>
      </header>
      <nav>
        {Object.keys(content).map((k) => (
          <button key={k} aria-current={k === section} onClick={() => setSection(k)}>{sectionNames[k] ?? label(k)}</button>
        ))}
      </nav>
      <section>
        <h1>{sectionNames[section]}</h1>
        {section === "films" && <p className="a-hint">Paste a Google Drive, YouTube or Vimeo link. Drive files must be shared with “Anyone with the link”.</p>}
        <Field key={section} name={section} path={section} value={(content as Json)[section]} change={change(section)} />
      </section>
    </div>
  );
}
