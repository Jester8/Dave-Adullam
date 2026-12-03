"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import type { Content } from "@/lib/content";

export default function Header({ brand, nav, whatsapp }: { brand: Content["brand"]; nav: Content["nav"]; whatsapp: string }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const links = [["/", nav.home], ["/gallery", nav.gallery], ["/about", nav.about], ["/services", nav.services]];
  return (
    <header className="header">
      <Link href="/" className="brand" onClick={() => setOpen(false)}>
        {brand.logoMark && <img src={brand.logoMark} alt="" />}
        <span>{brand.name}</span>
      </Link>
      <button className="burger" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Close" : "Menu"}</button>
      <nav className={open ? "nav open" : "nav"}>
        {links.map(([href, text]) => (
          <Link key={href} href={href} aria-current={path === href ? "page" : undefined} onClick={() => setOpen(false)}>{text}</Link>
        ))}
        {whatsapp && <a className="btn" href={whatsapp} target="_blank" rel="noreferrer">{nav.button}</a>}
      </nav>
    </header>
  );
}
