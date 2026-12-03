import Gallery from "@/components/Gallery";
import Split from "@/components/Split";
import { Cta, Films } from "@/components/Sections";
import { getContent } from "@/lib/site-content";

export default async function GalleryPage() {
  const c = await getContent();
  return (
    <>
      <section className="section page">
        <h1><Split text={c.gallery.title} /></h1>
        <Gallery photos={c.gallery.photos} />
        <p className="center">
          {c.contact.portfolios.filter((p) => p.href).map((p, i) => <a key={i} className="btn outline" href={p.href} target="_blank" rel="noreferrer">{p.label}</a>)}
        </p>
      </section>
      <Films c={c} />
      <Cta c={c} />
    </>
  );
}
