"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { Content } from "@/lib/content";

export default function Header({ brand, nav, whatsapp }: { brand: Content["brand"]; nav: Content["nav"]; whatsapp: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const links = [["/", nav.home], ["/gallery", nav.gallery], ["/about", nav.about], ["/services", nav.services]];

  useEffect(() => {
    const update = () => setScrolled(window.scrollY > 24);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, []);

  return (
    <header className={`header${scrolled ? " scrolled" : ""}${open ? " menu-open" : ""}`}>
      <Link href="/" className="brand" onClick={() => setOpen(false)}>
        {brand.logoMark && <img src={brand.logoMark} alt="" />}
        <span>{brand.name}</span>
      </Link>
      <button className={open ? "burger open" : "burger"} aria-label={open ? "Close navigation" : "Open navigation"} aria-expanded={open} aria-controls="site-navigation" onClick={() => setOpen(!open)}>
        <span className="burger-icon" aria-hidden="true"><i /><i /><i /></span>
      </button>
      <nav id="site-navigation" className={open ? "nav open" : "nav"}>
        {links.map(([href, text]) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined} onClick={() => setOpen(false)}>{text}</Link>
        ))}
        {whatsapp && (
          <a className="btn nav-book" href={whatsapp} target="_blank" rel="noreferrer">
            {nav.button}
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none">
              <path d="M3.75 10h12.5m-4.75-4.75L16.25 10l-4.75 4.75" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </a>
        )}
      </nav>
    </header>
  );
}
