import defaults from "@/content/default.json";

export type Photo = { src: string; w: number; h: number; title: string; category: string; collection?: string };
type Defaults = Omit<typeof defaults, "contact"> & {
  contact: Omit<(typeof defaults)["contact"], "socials"> & { socials: { label: string; href: string }[] };
};
export type Content = Omit<Defaults, "testimonials" | "gallery"> & {
  gallery: Omit<Defaults["gallery"], "photos"> & { photos: Photo[] };
  testimonials: { show: boolean; title: string; items: { quote: string; name: string; role: string }[] };
};
export const defaultContent = defaults as unknown as Content;

// Blank item used when "Add" is pressed, and to check saved lists.
export const templates: Record<string, unknown> = {
  "contact.phones": "",
  "contact.socials": { label: "", href: "" },
  "contact.portfolios": { label: "", href: "" },
  "hero.slides": { image: "", label: "" },
  "marquee.words": "",
  "gallery.photos": { src: "", w: 1200, h: 1500, title: "", category: "Portrait", collection: "" },
  "films.items": { title: "", link: "" },
  "testimonials.items": { quote: "", name: "", role: "" },
  "faq.items": { question: "", answer: "" },
  "clients.items": { name: "", work: "" },
  "about.paragraphs": "",
  "director.paragraphs": "",
  "services.items": { title: "", text: "", image: "" },
  "services.steps": "",
};

export const imageKeys = ["image", "src", "logo", "logoMark", "video"];
const linkKeys = ["href", "link", "whatsapp"];

const okImage = (v: string) => v === "" || /^\/(?![\/\\])[\w\-./]*$/.test(v) || /^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\/[\w\-./%]+$/i.test(v);
const okLink = (v: string) => v === "" || /^(https?:\/\/|mailto:|tel:)\S+$/i.test(v);
const okVideoPath = (v: string) => /^\/(?:[\w-]+\/)*[\w-]+(?:\.[\w-]+)*\.(?:mp4|webm|mov|m4v)$/i.test(v);

// Rebuilds the input in the shape of the defaults. Throws on unsafe or wrong values.
export function clean(input: unknown, shape: unknown = defaults, path = ""): unknown {
  const key = path.split(".").pop()!;
  const fail = (why: string): never => { throw new Error(`${path || "content"}: ${why}`); };
  if (Array.isArray(shape)) {
    if (!Array.isArray(input)) return fail("expected a list");
    if (input.length > 300) return fail("too many items");
    const item = templates[path] ?? fail("unknown list");
    return input.map((v) => clean(v, item, path));
  }
  if (shape !== null && typeof shape === "object") {
    if (!input || typeof input !== "object" || Array.isArray(input)) return fail("expected a group");
    return Object.fromEntries(Object.entries(shape).map(([k, s]) => {
      const v = (input as Record<string, unknown>)[k];
      return [k, v === undefined ? s : clean(v, s, path ? `${path}.${k}` : k)];
    }));
  }
  if (typeof input !== typeof shape) return fail("wrong type");
  if (typeof input === "number") return Number.isFinite(input) && input > 0 && input < 20000 ? Math.round(input) : fail("bad number");
  if (typeof input === "string") {
    if (input.length > 5000) return fail("text is too long");
    if (imageKeys.includes(key) && !okImage(input)) return fail("upload the image, or use a path such as /img/name.jpg");
    // "cta.link" is the wording of a link, not an address.
    if (linkKeys.includes(key) && path !== "cta.link" && !okLink(input)
      && !(path === "films.items.link" && okVideoPath(input))) {
      return fail("links must start with https://, mailto: or tel:");
    }
    if ((path === "theme.accent" || path === "theme.background") && !/^#[0-9a-f]{6}$/i.test(input)) return fail("use a colour such as #c4da54");
  }
  return input;
}

export function embedUrl(link: string): string | null {
  if (okVideoPath(link)) return link;
  const drive = link.match(/^https:\/\/drive\.google\.com\/file\/d\/([\w-]+)/);
  if (drive) return `https://drive.google.com/file/d/${drive[1]}/preview`;
  const yt = link.match(/^https:\/\/(?:www\.)?(?:youtube\.com\/watch\?v=|youtu\.be\/)([\w-]{11})/);
  if (yt) return `https://www.youtube-nocookie.com/embed/${yt[1]}`;
  const vimeo = link.match(/^https:\/\/(?:www\.)?vimeo\.com\/(\d+)/);
  return vimeo ? `https://player.vimeo.com/video/${vimeo[1]}` : null;
}
