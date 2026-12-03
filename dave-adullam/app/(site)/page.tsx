import Link from "next/link";
import Gallery from "@/components/Gallery";
import Hero from "@/components/Hero";
import { AboutPreview, Clients, Cta, Faq, Films, Marquee, Testimonials, Title } from "@/components/Sections";
import { getContent } from "@/lib/site-content";

export default async function Home() {
  const c = await getContent();
  return (
    <>
      <Hero hero={c.hero} films={c.films.items} />
      <Marquee c={c} />
      {c.gallery.show && (
        <section className="section">
          <Title>{c.gallery.title}</Title>
          <Gallery photos={c.gallery.photos.slice(0, 10)} view="grid" />
          <p className="center"><Link className="btn outline" href="/gallery">{c.gallery.button}</Link></p>
        </section>
      )}
      <AboutPreview c={c} />
      <Films c={c} />
      <Faq c={c} />
      <Testimonials c={c} />
      <Clients c={c} />
      <Marquee c={c} />
      <Cta c={c} />
    </>
  );
}
