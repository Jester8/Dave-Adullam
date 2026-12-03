import Image from "next/image";
import Split from "@/components/Split";
import { Cta, Faq, Marquee, Title } from "@/components/Sections";
import { getContent } from "@/lib/site-content";

export default async function Services() {
  const c = await getContent();
  const s = c.services;
  return (
    <>
      <section className="section page">
        <h1><Split text={s.title} /></h1>
        <div className="services">
          {s.items.map((x, i) => (
            <article key={i} data-reveal>
              {x.image && <div className="frame"><Image src={x.image} alt="" fill sizes="(max-width: 800px) 100vw, 50vw" /></div>}
              <p className="kicker">{String(i + 1).padStart(2, "0")}</p>
              <h2>{x.title}</h2>
              <p>{x.text}</p>
            </article>
          ))}
        </div>
      </section>
      <Marquee c={c} />
      <section className="section">
        <Title>{s.approachTitle}</Title>
        <p className="lead" data-reveal>{s.approachText}</p>
        <ol className="steps">{s.steps.map((t, i) => <li key={i} data-reveal>{t}</li>)}</ol>
      </section>
      <Faq c={c} />
      <Cta c={c} />
    </>
  );
}
