"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Content } from "@/lib/content";
import Split from "./Split";

export default function Hero({ hero }: { hero: Content["hero"] }) {
  const slides = hero.slides.filter((s) => s.image);
  const [[i, prev], set] = useState([0, -1]);
  const go = (n: number) => set(([now, before]) => (n === now ? [now, before] : [n, now]));
  useEffect(() => {
    if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => go((i + 1) % slides.length), 5000);
    return () => clearTimeout(t);
  }, [i, slides.length]);

  return (
    <section className="hero">
      {slides.map((s, n) => (
        <div key={n} className={n === i ? "slide on" : n === prev ? "slide was" : "slide"}>
          <Image src={s.image} alt={n === i ? s.label : ""} fill sizes="100vw" priority={n === 0} />
        </div>
      ))}
      <div className="hero-copy">
        {slides[i] && <p className="kicker" key={i}>{String(i + 1).padStart(2, "0")} / {slides[i].label}</p>}
        <h1><Split text={hero.title} /></h1>
        <p className="sub">{hero.subtitle}</p>
        <Link className="btn" href="/gallery">{hero.button}</Link>
      </div>
      <div className="thumbs">
        {slides.map((s, n) => (
          <button key={n} className={n === i ? "on" : ""} onClick={() => go(n)} aria-label={`Show ${s.label}`}>
            <Image src={s.image} alt="" fill sizes="80px" />
          </button>
        ))}
      </div>
    </section>
  );
}
