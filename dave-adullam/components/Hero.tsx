"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { embedUrl, type Content } from "@/lib/content";
import Split from "./Split";

type HeroSlide = { image: string; label: string; video?: string };

export default function Hero({ hero, films }: { hero: Content["hero"]; films: Content["films"]["items"] }) {
  const slides: HeroSlide[] = hero.slides.filter((s) => s.image).map((s) => ({ image: s.image, label: s.label }));
  const firstFilm = films.map((film) => ({ ...film, url: embedUrl(film.link) })).find((film) => film.url);
  if (slides.length && firstFilm?.url) {
    slides.splice(1, 0, { image: slides[0].image, label: firstFilm.title || "Film", video: firstFilm.url });
  }
  const [[i, prev], set] = useState([0, -1]);
  const go = (n: number) => set(([now, before]) => (n === now ? [now, before] : [n, now]));
  useEffect(() => {
    if (slides.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => go((i + 1) % slides.length), slides[i]?.video ? 12000 : 5000);
    return () => clearTimeout(t);
  }, [i, slides.length, slides[i]?.video]);

  return (
    <section className="hero">
      {slides.map((s, n) => (
        <div key={n} className={n === i ? "slide on" : n === prev ? "slide was" : "slide"}>
          {s.video && (n === i || n === prev) ? (
            <iframe
              className="hero-video"
              src={`${s.video}${s.video.includes("?") ? "&" : "?"}autoplay=1&mute=1`}
              title={`${s.label} video`}
              allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
              allowFullScreen
            />
          ) : (
            <Image src={s.image} alt={n === i ? s.label : ""} fill sizes="100vw" priority={n === 0} />
          )}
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
          <button key={n} className={n === i ? "on" : ""} onClick={() => go(n)} aria-label={`Show ${s.label}${s.video ? " video" : ""}`}>
            <Image src={s.image} alt="" fill sizes="80px" />
            {s.video && <span className="thumb-video-icon" aria-hidden="true">▶</span>}
          </button>
        ))}
      </div>
    </section>
  );
}
