import Image from "next/image";
import Split from "@/components/Split";
import { Clients, Cta, Title } from "@/components/Sections";
import { getContent } from "@/lib/site-content";

export default async function About() {
  const c = await getContent();
  const { about, director } = c;
  return (
    <>
      <section className="section page split">
        <div>
          <h1><Split text={about.title} /></h1>
          {about.paragraphs.map((p, i) => <p key={i} data-reveal>{p}</p>)}
        </div>
        {about.image && <div className="frame wide" data-reveal><Image src={about.image} alt={about.title} fill sizes="(max-width: 800px) 100vw, 50vw" /></div>}
      </section>
      {director.show && (
        <section className="section light split director-section">
          {director.image && <div className="frame tall" data-reveal><Image src={director.image} alt={director.name} fill sizes="(max-width: 800px) 100vw, 50vw" /></div>}
          <div className="director-copy">
            <div className="director-intro">
              <p className="kicker">{director.label}</p>
              <Title>{director.name}</Title>
            </div>
            <div className="director-details">
              {director.paragraphs.map((p, i) => <p key={i} data-reveal>{p}</p>)}
              {director.quote && <blockquote data-reveal>{director.quote}</blockquote>}
            </div>
          </div>
        </section>
      )}
      <Clients c={c} />
      <Cta c={c} />
    </>
  );
}
