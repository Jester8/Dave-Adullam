"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/lib/content";

export default function Gallery({ photos }: { photos: Photo[] }) {
  const all = photos.filter((p) => p.src);
  const categories = ["All", ...Array.from(new Set(all.map((p) => p.category).filter(Boolean)))];
  const [cat, setCat] = useState("All");
  const [active, setActive] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const shown = all.filter((p) => cat === "All" || p.category === cat);
  const photo = active === null ? null : shown[active];
  const step = (d: number) => setActive((a) => (a === null ? a : (a + d + shown.length) % shown.length));

  useEffect(() => {
    if (active !== null && !dialog.current?.open) dialog.current?.showModal();
  }, [active]);

  return (
    <>
      <div className="filters">
        {categories.map((c) => <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}
      </div>
      <div className="masonry">
        {shown.map((p, n) => (
          <div key={cat + p.src + n} className="cell" data-reveal style={{ transitionDelay: `${(n % 3) * 110}ms` }}>
            <button className="tile" data-tilt onClick={() => setActive(n)}>
              <Image src={p.src} alt={p.title} width={p.w} height={p.h} sizes="(max-width: 800px) 50vw, 33vw" />
              <span>{p.title}</span>
            </button>
          </div>
        ))}
      </div>
      <dialog ref={dialog} className="lightbox" onClose={() => setActive(null)}
        onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
        {photo && <Image key={photo.src} src={photo.src} alt={photo.title} width={photo.w} height={photo.h} sizes="100vw" />}
        <div>
          <button onClick={() => step(-1)}>Previous</button>
          <button onClick={() => dialog.current?.close()}>Close</button>
          <button onClick={() => step(1)}>Next</button>
        </div>
      </dialog>
    </>
  );
}
