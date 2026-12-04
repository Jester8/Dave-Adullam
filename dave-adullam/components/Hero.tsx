import Link from "next/link";
import type { Content } from "@/lib/content";
import Split from "./Split";

export default function Hero({ hero }: { hero: Content["hero"] }) {
  return (
    <section className="hero">
      {hero.video && (
        <video
          className="hero-background"
          src={hero.video}
          autoPlay
          muted
          loop
          playsInline
          preload="auto"
          aria-hidden="true"
        />
      )}
      <div className="hero-copy">
        <h1><Split text={hero.title} /></h1>
        <p className="sub">{hero.subtitle}</p>
        <Link className="btn" href="/gallery">{hero.button}</Link>
      </div>
    </section>
  );
}
