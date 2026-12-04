"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import type { Content } from "@/lib/content";
import Split from "./Split";

export default function Hero({ hero }: { hero: Content["hero"] }) {
  const slides = [
    ...(hero.video ? [{ type: "video" as const, src: hero.video }] : []),
    ...hero.slides.filter((slide) => slide.image)
      .map((slide) => ({ type: "image" as const, src: slide.image })),
  ];
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);
  const activeIsVideo = slides[active]?.type === "video";
  const poster = hero.slides.find((slide) => slide.image)?.image;

  useEffect(() => {
    if (slides.length < 2 || paused || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const duration = activeIsVideo ? 20_000 : 6_500;
    const timer = window.setTimeout(() => {
      setActive((current) => (current + 1) % slides.length);
    }, duration);
    return () => window.clearTimeout(timer);
  }, [active, activeIsVideo, slides.length, paused]);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    if (!activeIsVideo) {
      video.pause();
      return;
    }
    video.currentTime = 0;
    void video.play().catch((error: unknown) => console.error("Could not play hero video", error));
  }, [active, activeIsVideo]);

  const move = (offset: number) => {
    setActive((current) => (current + offset + slides.length) % slides.length);
  };

  return (
    <section className="hero">
      {slides.map((slide, index) => (
        slide.type === "video" ? (
          <video
            key={`video-${slide.src}`}
            ref={videoRef}
            className={`hero-background hero-slide${index === active ? " is-active" : ""}`}
            src={slide.src}
            poster={poster}
            autoPlay={index === active}
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden={index !== active}
          />
        ) : (
          <Image
            key={`${slide.src}-${index}`}
            className={`hero-background hero-slide${index === active ? " is-active" : ""}`}
            src={slide.src}
            alt=""
            fill
            priority={index === active}
            sizes="100vw"
            aria-hidden={index !== active}
          />
        )
      ))}
      <div className="hero-copy">
        <h1><Split text={hero.title} /></h1>
        <p className="sub">{hero.subtitle}</p>
        <Link className="btn" href="/gallery">{hero.button}</Link>
      </div>
      {slides.length > 1 && (
        <div className="hero-controls" role="group" aria-label="Hero media controls">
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
