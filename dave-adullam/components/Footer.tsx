import type { Content } from "@/lib/content";

export default function Footer({ content: c }: { content: Content }) {
  const { contact, brand, footer } = c;
  return (
    <footer className="footer">
      <div data-reveal>{brand.logo && <img src={brand.logo} alt={brand.name} className="foot-logo" />}</div>
      <div data-reveal>
        <h3>{footer.contactTitle}</h3>
        {contact.email && <a href={`mailto:${contact.email}`}>{contact.email}</a>}
        {contact.phones.map((p, i) => <a key={i} href={`tel:${p.replace(/\s/g, "")}`}>{p}</a>)}
      </div>
      <div data-reveal>
        <h3>{footer.studioTitle}</h3>
        <p>{contact.address}</p>
        {contact.portfolios.filter((p) => p.href).map((p, i) => <a key={i} href={p.href} target="_blank" rel="noreferrer">{p.label}</a>)}
      </div>
      {contact.socials.some((s) => s.href) && (
        <p className="socials">
          {contact.socials.filter((s) => s.href).map((s, i) => <a key={i} href={s.href} target="_blank" rel="noreferrer">{s.label}</a>)}
        </p>
      )}
      <small>© {new Date().getFullYear()} {brand.name}. {footer.rights}</small>
    </footer>
  );
}
