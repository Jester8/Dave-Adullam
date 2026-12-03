import Link from "next/link";
import Carousel from "./Carousel";
import { Content, embedUrl } from "@/lib/content";

export function Title({ children }: { children: React.ReactNode }) {
  return <h2 className="title" data-reveal><span>{children}</span></h2>;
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
      <Title>{c.faq.title}</Title>
      <div className="faq">
        {c.faq.items.map((f, i) => (
          <details key={i} data-reveal><summary><span>{i + 1}. {f.question}</span></summary><p>{f.answer}</p></details>
        ))}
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
  return (
    <section className="cta">
      <i className="star" aria-hidden="true">✦</i>
      <p data-reveal>{c.cta.kicker}</p>
      <h2 data-reveal>{c.cta.title}</h2>
      <p data-reveal>{c.cta.text}</p>
      {c.contact.whatsapp && <a className="btn dark" href={c.contact.whatsapp} target="_blank" rel="noreferrer">{c.cta.button}</a>}
      <Link href="/services">{c.cta.link}</Link>
    </section>
  );
}
