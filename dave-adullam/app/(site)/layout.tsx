import type { Metadata } from "next";
import Effects from "@/components/Effects";
import Footer from "@/components/Footer";
import Header from "@/components/Header";
import ScrollToTop from "@/components/ScrollToTop";
import { getContent } from "@/lib/site-content";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const { seo } = await getContent();
  return { title: seo.title, description: seo.description };
}

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const c = await getContent();
  const { theme } = c;
  return (
    <div className={theme.animations ? "site fx" : "site"}>
      <style>{`:root{--lime:${theme.accent};--black:${theme.background}}`}</style>
      {theme.animations && theme.intro && c.brand.logo && (
        <div className="intro" aria-hidden="true"><img src={c.brand.logo} alt="" /><i /></div>
      )}
      {theme.animations && <Effects />}
      <Header brand={c.brand} nav={c.nav} whatsapp={c.contact.whatsapp} />
      <main>{children}</main>
      <Footer content={c} />
      <ScrollToTop />
    </div>
  );
}
