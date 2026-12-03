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

function SocialIcon({ name }: { name: string }) {
  const platform = name.toLowerCase();
  return (
    <svg className="social-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      {platform.includes("instagram") ? (
        <>
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <path d="M17.5 6.5h.01" />
        </>
      ) : platform.includes("facebook") ? (
        <path d="M14 21v-8h3l.5-3H14V8c0-1 .4-1.6 1.7-1.6h1.7V3.7c-.4-.1-1.4-.2-2.5-.2-2.7 0-4.5 1.6-4.5 4.7V10H7.5v3h2.9v8" />
      ) : platform.includes("youtube") ? (
        <>
          <rect x="2.5" y="5" width="19" height="14" rx="4" />
          <path d="m10 9 5 3-5 3V9Z" />
        </>
      ) : platform.includes("linkedin") ? (
        <>
          <path d="M5 9v10M5 5h.01M10 19v-6a3 3 0 0 1 6 0v6M10 10v9M3 3h18v18H3z" />
        </>
      ) : platform.includes("tiktok") ? (
        <path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5c.5 0 1 .1 1.5.3M14 4c.5 3 2.5 4.5 5 4.8" />
      ) : platform === "x" || platform.includes("twitter") ? (
        <path d="m4 4 16 16M20 4 4 20" />
      ) : platform.includes("whatsapp") ? (
        <>
          <path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3 20l.9-4.5a8.5 8.5 0 1 1 16.6-3.9Z" />
          <path d="M8.5 8.5c.4 2.4 2.6 4.6 5 5l1-1 2 .7" />
        </>
      ) : (
        <path d="M10 14 21 3m0 0h-7m7 0v7M19 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h6" />
      )}
    </svg>
  );
}

export default function Footer({ content: c }: { content: Content }) {
  const { contact, brand, footer } = c;
  return (
    <footer className="footer">
      <div className="footer-brand" data-reveal>{brand.logo && <img src={brand.logo} alt={brand.name} className="foot-logo" />}</div>
      <div className="footer-contact" data-reveal>
        <h3>{footer.contactTitle}</h3>
        {contact.email && <a className="contact-item" href={`mailto:${contact.email}`}><ContactIcon kind="email" /><span>{contact.email}</span></a>}
        {contact.phones.map((p, i) => (
          <a className="contact-item" key={i} href={`tel:${p.replace(/\s/g, "")}`}><ContactIcon kind="phone" /><span>{p}</span></a>
        ))}
        {contact.address && <p className="contact-item"><ContactIcon kind="location" /><span>{contact.address}</span></p>}
      </div>
      {contact.socials.some((s) => s.href) && (
        <div className="footer-socials" data-reveal>
          <h3>Follow</h3>
          <div className="socials">
            {contact.socials.filter((s) => s.href).map((s, i) => (
              <a className="social-link" key={i} href={s.href} target="_blank" rel="noreferrer" aria-label={s.label} title={s.label}>
                <SocialIcon name={`${s.label} ${s.href}`} />
              </a>
            ))}
          </div>
        </div>
      )}
      <small>© {new Date().getFullYear()} {brand.name}. {footer.rights}</small>
    </footer>
  );
}
