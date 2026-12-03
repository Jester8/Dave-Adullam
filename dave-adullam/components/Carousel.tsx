"use client";
import { useRef } from "react";

export default function Carousel({ children }: { children: React.ReactNode }) {
  const track = useRef<HTMLDivElement>(null);
  const move = (d: number) => track.current?.scrollBy({ left: d * track.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <>
      <div className="quotes" ref={track}>{children}</div>
      <div className="arrows">
        <button onClick={() => move(-1)} aria-label="Previous testimonial">‹</button>
        <button onClick={() => move(1)} aria-label="Next testimonial">›</button>
      </div>
    </>
  );
}
