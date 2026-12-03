"use client";
import { useEffect, useRef } from "react";

// Scroll reveals, progress bar, parallax, magnetic buttons, 3D tilt and cursor.
export default function Effects({ cursor }: { cursor: boolean }) {
  const bar = useRef<HTMLDivElement>(null);
  const dot = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const root = document.documentElement;
    root.dataset.fx = "1";

    const seen = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        (e.target as HTMLElement).dataset.in = "1";
        seen.unobserve(e.target);
      });
    }, { threshold: 0.08 });
    const watch = () => document.querySelectorAll("[data-reveal]:not([data-in])").forEach((el) => seen.observe(el));
    watch();
    const added = new MutationObserver(watch);
    added.observe(document.body, { childList: true, subtree: true });

    let frame = 0;
    const onScroll = () => {
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(() => {
        const max = root.scrollHeight - innerHeight;
        if (bar.current) bar.current.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
        root.style.setProperty("--scroll", String(Math.min(scrollY, 1200)));
      });
    };

    const fine = window.matchMedia("(pointer: fine)").matches;
    let pulled: HTMLElement | null = null;
    const onMove = (e: PointerEvent) => {
      const target = e.target as HTMLElement;
      if (dot.current) {
        dot.current.style.translate = `${e.clientX}px ${e.clientY}px`;
        dot.current.dataset.on = "1";
        dot.current.dataset.big = target.closest("a, button, summary") ? "1" : "";
      }
      const btn = target.closest<HTMLElement>(".btn");
      if (pulled && pulled !== btn) pulled.style.translate = "";
      pulled = btn;
      if (btn) {
        const r = btn.getBoundingClientRect();
        btn.style.translate = `${(e.clientX - r.left - r.width / 2) * 0.25}px ${(e.clientY - r.top - r.height / 2) * 0.35}px`;
      }
      const tile = target.closest<HTMLElement>("[data-tilt]");
      if (tile) {
        const r = tile.getBoundingClientRect();
        tile.style.setProperty("--ry", `${((e.clientX - r.left) / r.width - 0.5) * 12}deg`);
        tile.style.setProperty("--rx", `${(0.5 - (e.clientY - r.top) / r.height) * 12}deg`);
      }
    };
    const onOut = (e: PointerEvent) => {
      const tile = (e.target as HTMLElement).closest<HTMLElement>("[data-tilt]");
      if (tile && !tile.contains(e.relatedTarget as Node)) { tile.style.removeProperty("--rx"); tile.style.removeProperty("--ry"); }
    };

    addEventListener("scroll", onScroll, { passive: true });
    if (fine) { addEventListener("pointermove", onMove); addEventListener("pointerout", onOut); }
    onScroll();
    return () => {
      delete root.dataset.fx;
      seen.disconnect(); added.disconnect(); cancelAnimationFrame(frame);
      removeEventListener("scroll", onScroll); removeEventListener("pointermove", onMove); removeEventListener("pointerout", onOut);
    };
  }, []);

  return (
    <>
      <div ref={bar} className="progress" />
      {cursor && <div ref={dot} className="cursor" />}
    </>
  );
}
