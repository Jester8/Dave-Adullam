"use client";
import { useEffect, useRef, useState } from "react";

type Film = { title: string; url: string };

export default function FilmSlider({ films }: { films: Film[] }) {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [inView, setInView] = useState(false);
  const container = useRef<HTMLDivElement>(null);
  const film = films[active];
  const isVideo = /\.(mp4|webm|mov|m4v)$/i.test(film.url);

  useEffect(() => {
    const node = container.current;
    if (!node) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.3 });
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (films.length < 2 || paused || !inView || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const timer = window.setTimeout(() => setActive((current) => (current + 1) % films.length), isVideo ? 20_000 : 8000);
    return () => window.clearTimeout(timer);
  }, [films.length, inView, isVideo, paused, active]);

  const move = (offset: number) => setActive((current) => (current + offset + films.length) % films.length);

  return (
    <div className="film-slider" ref={container}>
      <div className="film-screen" key={film.url} data-reveal>
        {isVideo
          ? <video src={film.url} title={film.title} controls playsInline preload="metadata" />
          : <iframe src={film.url} title={film.title} allow="autoplay; fullscreen" allowFullScreen />}
      </div>
      <div className="film-slider-footer">
        <strong>{film.title}</strong>
        <div className="film-controls">
          <button type="button" aria-label="Previous video" onClick={() => move(-1)}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <button type="button" aria-label={paused ? "Resume automatic video slides" : "Pause automatic video slides"}
            aria-pressed={paused} onClick={() => setPaused((value) => !value)}>
            {paused
              ? <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 6 10 6-10 6V6Z" /></svg>
              : <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M9 6v12M15 6v12" /></svg>}
          </button>
          <span>{String(active + 1).padStart(2, "0")} / {String(films.length).padStart(2, "0")}</span>
          <button type="button" aria-label="Next video" onClick={() => move(1)}>
            <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="m9 18 6-6-6-6" /></svg>
          </button>
        </div>
      </div>
    </div>
  );
}
