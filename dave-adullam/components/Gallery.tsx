"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import type { Photo } from "@/lib/content";

export default function Gallery({ photos, view = "collections" }: { photos: Photo[]; view?: "collections" | "grid" }) {
  const all = photos.filter((p) => p.src);
  const collections = all.reduce<{ name: string; photos: Photo[] }[]>((groups, photo) => {
    const name = photo.collection?.trim() || photo.category || "Portfolio";
    const group = groups.find((item) => item.name === name);
    if (group) group.photos.push(photo);
    else groups.push({ name, photos: [photo] });
    return groups;
  }, []);
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
  const [cat, setCat] = useState("All");
  const [active, setActive] = useState<number | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const currentCollection = view === "collections" ? collections.find((group) => group.name === selectedCollection) : undefined;
  const collectionPhotos = view === "grid" ? all : currentCollection?.photos ?? [];
  const categories = ["All", ...Array.from(new Set(collectionPhotos.map((p) => p.category).filter(Boolean)))];
  const shown = collectionPhotos.filter((p) => cat === "All" || p.category === cat);
  const photo = active === null ? null : shown[active];
  const step = (d: number) => setActive((a) => a === null || !shown.length ? a : (a + d + shown.length) % shown.length);

  useEffect(() => {
    if (active !== null && !dialog.current?.open) dialog.current?.showModal();
  }, [active]);

  return (
    <>
      {currentCollection ? (
        <>
          <div className="collection-heading">
            <button className="collection-back" onClick={() => { setSelectedCollection(null); setCat("All"); }}>
              All collections
            </button>
            <p>{currentCollection.name} <span>{currentCollection.photos.length} photos</span></p>
          </div>
          <div className="filters">
            {categories.map((c) => <button key={c} aria-pressed={c === cat} onClick={() => setCat(c)}>{c}</button>)}
          </div>
          <div className="masonry">
            {shown.map((p, n) => (
              <div key={cat + p.src + n} className="cell" data-reveal style={{ transitionDelay: `${(n % 3) * 110}ms` }}>
                <button className="tile" onClick={() => setActive(n)}>
                  <Image src={p.src} alt={p.title} width={p.w} height={p.h} sizes="(max-width: 800px) 50vw, 33vw" />
                  <span>{p.title}</span>
                </button>
              </div>
            ))}
          </div>
        </>
      ) : view === "grid" ? (
        <div className="masonry">
          {all.map((p, n) => (
            <div key={p.src + n} className="cell" data-reveal style={{ transitionDelay: `${(n % 3) * 110}ms` }}>
              <button className="tile" onClick={() => setActive(n)}>
                <Image src={p.src} alt={p.title} width={p.w} height={p.h} sizes="(max-width: 800px) 50vw, 33vw" />
                <span>{p.title}</span>
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="collections">
          {collections.map((group) => (
            <button className="collection-card" key={group.name} aria-label={`Open ${group.name} collection, ${group.photos.length} photos`}
              onClick={() => { setSelectedCollection(group.name); setCat("All"); }}>
              <span className="collection-stack" aria-hidden="true">
                {group.photos.slice(0, 3).map((p) => (
                  <span className="stack-card" key={p.src}>
                    <Image src={p.src} alt="" fill sizes="(max-width: 800px) 80vw, 28vw" />
                  </span>
                ))}
              </span>
              <span className="collection-meta">
                <strong>{group.name}</strong>
                <span>{group.photos.length} {group.photos.length === 1 ? "photo" : "photos"}</span>
              </span>
            </button>
          ))}
        </div>
      )}
      <dialog ref={dialog} className="lightbox" onClose={() => setActive(null)}
        onKeyDown={(e) => { if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); }}>
        {photo && <>
          <button className="lightbox-close" aria-label="Close photo" onClick={() => dialog.current?.close()}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="m6 6 12 12M18 6 6 18" /></svg>
          </button>
          <button className="lightbox-arrow previous" aria-label="Previous photo" onClick={() => step(-1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="m15 18-6-6 6-6" /></svg>
          </button>
          <Image key={photo.src} src={photo.src} alt={photo.title} width={photo.w} height={photo.h} sizes="100vw" />
          <button className="lightbox-arrow next" aria-label="Next photo" onClick={() => step(1)}>
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none"><path d="m9 18 6-6-6-6" /></svg>
          </button>
          <p className="lightbox-caption"><span>{photo.title}</span><span>{photo.collection || photo.category}</span></p>
        </>}
      </dialog>
    </>
  );
}
