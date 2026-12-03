"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import type { Content } from "@/lib/content";
import Split from "./Split";

export default function Hero({ hero }: { hero: Content["hero"] }) {
  const slides = hero.slides.filter((slide) => slide.image);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (slides.length < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length);
    }, 6500);
    return () => window.clearInterval(timer);
  }, [slides.length, paused]);

  const move = (offset: number) => {
    setActive((current) => (current + offset + slides.length) % slides.length);
  };

  return (
    <section className="hero">
      {slides.map((slide, index) => (
        <Image
          key={`${slide.image}-${index}`}
          className={`hero-background hero-slide${index === active ? " is-active" : ""}`}
          src={slide.image}
          alt=""
          fill
          priority={index === 0}
          sizes="100vw"
          aria-hidden={index !== active}
        />
      ))}
      <div className="hero-copy">
        <h1><Split text={hero.title} /></h1>
        <p className="sub">{hero.subtitle}</p>
        <Link className="btn" href="/gallery">{hero.button}</Link>
      </div>
      {slides.length > 1 && (
        <div className="hero-controls" role="group" aria-label="Hero photo controls">
          <span className="hero-count" aria-live="off">
            {String(active + 1).padStart(2, "0")} / {String(slides.length).padStart(2, "0")}
          </span>
          <button type="button" aria-label="Previous hero photo" onClick={() => move(-1)}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <button
            type="button"
            aria-label={paused ? "Resume hero slideshow" : "Pause hero slideshow"}
            aria-pressed={paused}
            onClick={() => setPaused((value) => !value)}
          >
            {paused
              ? <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 6 10 6-10 6V6Z" /></svg>
              : <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 6v12M15 6v12" /></svg>}
          </button>
          <button type="button" aria-label="Next hero photo" onClick={() => move(1)}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </div>
      )}
    </section>
  );
}
