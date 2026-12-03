import type { Content } from "@/lib/content";

function ContactIcon({ kind }: { kind: "email" | "phone" | "location" }) {
  return (
    <svg className="contact-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {kind === "email" ? (
        <>
          <rect x="3" y="5" width="18" height="14" rx="2" />
          <path d="m3 7 9 6 9-6" />
        </>
      ) : kind === "phone" ? (
        <path d="M7.2 3.5h2.3l1.2 4-1.8 1.5a15 15 0 0 0 6.1 6.1l1.5-1.8 4 1.2v2.3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 5.2 5.7a2 2 0 0 1 2-2.2Z" />
      ) : (
        <>
          <path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 1 1 14 0Z" />
          <circle cx="12" cy="10" r="2.2" />
        </>
      )}
    </svg>
  );
}

export default function Footer({ content: c }: { content: Content }) {
  const { contact, brand, footer } = c;
  return (
    <footer className="footer">
      <div data-reveal>{brand.logo && <img src={brand.logo} alt={brand.name} className="foot-logo" />}</div>
      <div className="footer-contact" data-reveal>
        <h3>{footer.contactTitle}</h3>
        {contact.email && <a className="contact-item" href={`mailto:${contact.email}`}><ContactIcon kind="email" /><span>{contact.email}</span></a>}
        {contact.phones.map((p, i) => (
          <a className="contact-item" key={i} href={`tel:${p.replace(/\s/g, "")}`}><ContactIcon kind="phone" /><span>{p}</span></a>
        ))}
        {contact.address && <p className="contact-item"><ContactIcon kind="location" /><span>{contact.address}</span></p>}
      </div>
      <div data-reveal>
        <h3>{footer.studioTitle}</h3>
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
