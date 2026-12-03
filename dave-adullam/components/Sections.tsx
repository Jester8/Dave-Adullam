import Image from "next/image";
import Link from "next/link";
import Carousel from "./Carousel";
import { Content, embedUrl } from "@/lib/content";

function PhotoCollage({ photos, className }: { photos: Content["gallery"]["photos"]; className: string }) {
  const images = photos.filter((photo) => photo.src).slice(0, 3);
  if (!images.length) return null;

  return (
    <div className={`photo-collage ${className}`} aria-hidden="true">
      {images.map((photo) => (
        <div className="collage-photo" key={photo.src}>
          <Image src={photo.src} alt="" fill sizes="(max-width: 800px) 100vw, 45vw" />
        </div>
      ))}
    </div>
  );
}

export function Title({ children }: { children: React.ReactNode }) {
  return <h2 className="title" data-reveal><span>{children}</span></h2>;
}

export function AboutPreview({ c }: { c: Content }) {
  const { about } = c;
  return (
    <section className="section split home-about">
      <div>
        <p className="kicker">About Me</p>
        <Title>{about.title}</Title>
        {about.paragraphs.slice(0, 2).map((paragraph, i) => <p key={i} data-reveal>{paragraph}</p>)}
        <Link className="btn outline" href="/about">More About Dave</Link>
      </div>
      {about.image && (
        <div className="frame wide" data-reveal>
          <Image src={about.image} alt={about.title} fill sizes="(max-width: 800px) 100vw, 50vw" />
        </div>
      )}
    </section>
  );
}

export function Marquee({ c }: { c: Content }) {
  const { show, words } = c.marquee;
  if (!show || !words.length) return null;
  const row = [...words, ...words, ...words, ...words];
  return (
    <div className="bands" aria-hidden="true">
      <div className="marquee solid"><div>{row.map((w, i) => <span key={i}>{w} ★</span>)}</div></div>
      <div className="marquee hollow"><div>{row.map((w, i) => <span key={i}>{w} ✦</span>)}</div></div>
    </div>
  );
}

export function Films({ c }: { c: Content }) {
  const items = c.films.items.map((f) => ({ ...f, url: embedUrl(f.link) })).filter((f) => f.url);
  if (!c.films.show || !items.length) return null;
  return (
    <section className="section">
      <Title>{c.films.title}</Title>
      <div className="films">
        {items.map((f, i) => (
          <figure key={i} data-reveal>
            <iframe src={f.url!} title={f.title} allow="autoplay; fullscreen" allowFullScreen loading="lazy" />
            <figcaption>{f.title}</figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export function Testimonials({ c }: { c: Content }) {
  const t = c.testimonials;
  if (!t.show || !t.items.length) return null;
  return (
    <section className="section">
      <Title>{t.title}</Title>
      <Carousel>
        {t.items.map((q, i) => (
          <figure key={i}><p>“{q.quote}”</p><figcaption><strong>{q.name}</strong> {q.role}</figcaption></figure>
        ))}
      </Carousel>
    </section>
  );
}

export function Faq({ c }: { c: Content }) {
  if (!c.faq.show || !c.faq.items.length) return null;
  return (
    <section className="section light">
      <div className="faq-layout">
        <PhotoCollage photos={c.gallery.photos} className="faq-collage" />
        <div className="faq-content">
          <Title>{c.faq.title}</Title>
          <div className="faq">
            {c.faq.items.map((f, i) => (
              <details key={i} data-reveal><summary><span>{i + 1}. {f.question}</span></summary><p>{f.answer}</p></details>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function Clients({ c }: { c: Content }) {
  if (!c.clients.show || !c.clients.items.length) return null;
  return (
    <section className="section">
      <Title>{c.clients.title}</Title>
      <ul className="clients">
        {c.clients.items.map((x, i) => <li key={i} data-reveal><strong>{x.name}</strong><span>{x.work}</span></li>)}
      </ul>
    </section>
  );
}

export function Cta({ c }: { c: Content }) {
  const background = c.gallery.photos.find((photo) => photo.src);

  return (
    <section className="cta">
      {background && <Image className="cta-background" src={background.src} alt="" fill sizes="100vw" aria-hidden="true" />}
      <div className="cta-inner">
        <div className="cta-copy">
          <i className="star" aria-hidden="true">✦</i>
          <p data-reveal>{c.cta.kicker}</p>
          <h2 data-reveal>{c.cta.title}</h2>
          <p data-reveal>{c.cta.text}</p>
          {c.contact.whatsapp && <a className="btn dark" href={c.contact.whatsapp} target="_blank" rel="noreferrer">{c.cta.button}</a>}
          <Link href="/services">{c.cta.link}</Link>
        </div>
      </div>
    </section>
  );
}
