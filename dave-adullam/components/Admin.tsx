"use client";
import { useCallback, useEffect, useState } from "react";
import { Content, imageKeys, Photo, templates } from "@/lib/content";

type Json = any; // the editor walks any shape of content

const sectionNames: Record<string, string> = {
  theme: "Colours & animation", brand: "Name & logo", seo: "Google & sharing", nav: "Menu", contact: "Contact details",
  hero: "Home hero", marquee: "Scrolling strip", gallery: "Photos", films: "Videos", testimonials: "Testimonials",
  faq: "FAQs", clients: "Clients", about: "About page", director: "Creative Director", services: "Services",
  cta: "Call to action", footer: "Footer",
};
const fieldNames: Record<string, string> = {
  src: "Photo", w: "Width", h: "Height", collection: "Collection name", logoMark: "Small logo (menu bar)", whatsapp: "WhatsApp link (used by booking buttons)",
  href: "Link", video: "Hero video file", show: "Show this section", intro: "Opening animation",
  animations: "All animations", accent: "Accent colour", background: "Background colour (keep it dark)", kicker: "Small heading",
};
const label = (k: string) => fieldNames[k] ?? k.replace(/([A-Z])/g, " $1").replace(/^./, (c) => c.toUpperCase());

async function api(url: string, init?: RequestInit) {
  const res = await fetch(url, init);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw Object.assign(new Error(data.error ?? "Something went wrong"), { status: res.status });
  return data;
}

const MAX_IMAGE_BYTES = 1_000_000;

// Shrinks large camera files in the browser before uploading.
async function upload(file: File) {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
    throw new Error("Use a JPG, PNG or WebP image.");
  }
  const bitmap = await createImageBitmap(file);
  const keepAlpha = file.type !== "image/jpeg";
  let max = keepAlpha ? 1600 : 2400;
  let blob: Blob | null = null, w = 0, h = 0;
  try {
    while (true) {
      const k = Math.min(1, max / Math.max(bitmap.width, bitmap.height));
      w = Math.max(1, Math.round(bitmap.width * k));
      h = Math.max(1, Math.round(bitmap.height * k));
      const canvas = Object.assign(document.createElement("canvas"), { width: w, height: h });
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Could not prepare this image for upload.");
      context.drawImage(bitmap, 0, 0, w, h);
      const compressed = await new Promise<Blob>((resolve, reject) =>
        canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Could not compress this image.")),
          keepAlpha ? "image/webp" : "image/jpeg", 0.84),
      );
      if (compressed.size <= MAX_IMAGE_BYTES) {
        blob = compressed;
        break;
      }
      if (max <= 256) throw new Error("This image could not be reduced below 1 MB.");
      max = Math.max(256, Math.floor(max * 0.75));
    }
    const form = new FormData();
    form.append("file", blob);
    const { url } = await api("/api/admin/upload", { method: "POST", body: form });
    return { url: url as string, w, h };
  } finally {
    bitmap.close();
  }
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

const collectionName = (photo: Photo) => photo.collection?.trim() || photo.category || "Portfolio";

function CollectionManager({ photos, change }: { photos: Photo[]; change: Change }) {
  const groups = photos.reduce<{ name: string; count: number }[]>((result, photo) => {
    const name = collectionName(photo);
    const existing = result.find((group) => group.name === name);
    if (existing) existing.count += 1;
    else result.push({ name, count: 1 });
    return result;
  }, []);

  return (
    <div className="a-collections">
      <p className="a-hint">Rename a collection or add photos directly to it. Each image is compressed to 1 MB or less; press Save changes to publish edits.</p>
      {groups.map((group) => (
        <CollectionManagerItem
          key={group.name}
          name={group.name}
          count={group.count}
          onRename={(nextName) => change((old) => old.map((photo: Photo) =>
            collectionName(photo) === group.name ? { ...photo, collection: nextName } : photo,
          ))}
          onUpload={async (files) => {
            for (const file of files) {
              const { url, w, h } = await upload(file);
              change((old) => [...old, {
                src: url, w, h, title: file.name.replace(/\.\w+$/, ""), category: "Portrait", collection: group.name,
              }]);
            }
          }}
        />
      ))}
    </div>
  );
}

function CollectionManagerItem({ name, count, onRename, onUpload }: {
  name: string;
  count: number;
  onRename: (name: string) => void;
  onUpload: (files: File[]) => Promise<void>;
}) {
  const [nextName, setNextName] = useState(name);
  return (
    <div className="a-collection">
      <div className="a-collection-title"><strong>{name}</strong><span>{count} {count === 1 ? "photo" : "photos"}</span></div>
      <label className="a-field">
        <span>Collection name</span>
        <input type="text" value={nextName} onChange={(e) => setNextName(e.target.value)} />
      </label>
      <div className="a-row">
        <button type="button" className="a-btn" disabled={!nextName.trim() || nextName.trim() === name}
          onClick={() => onRename(nextName.trim())}>Rename collection</button>
        <FilePick text="Add photos to collection" multiple onFiles={onUpload} />
      </div>
    </div>
  );
}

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
        {path === "gallery.photos" && <CollectionManager photos={value as Photo[]} change={change} />}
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
  const [showPassword, setShowPassword] = useState(false);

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
          <label className="a-field">
            <span>Password</span>
            <div className="a-password-control">
              <input type={showPassword ? "text" : "password"} name="password" required autoFocus autoComplete="current-password" />
              <button type="button" className="a-password-toggle" aria-label={showPassword ? "Hide password" : "Show password"}
                aria-pressed={showPassword} onClick={() => setShowPassword((visible) => !visible)}>
                {showPassword ? (
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M3 3l18 18M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                    <path d="M9.9 5.2A10.8 10.8 0 0 1 12 5c5.2 0 8.6 5 9.5 7-.4.9-1.3 2.3-2.7 3.6M6.2 6.2C3.9 7.6 2.7 10 2.5 12c.9 2 4.3 7 9.5 7 1 0 2-.2 2.9-.6" />
                  </svg>
                ) : (
                  <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
                    <path d="M2.5 12S6 5 12 5s9.5 7 9.5 7-3.5 7-9.5 7-9.5-7-9.5-7Z" />
                    <circle cx="12" cy="12" r="3" />
                  </svg>
                )}
              </button>
            </div>
          </label>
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
