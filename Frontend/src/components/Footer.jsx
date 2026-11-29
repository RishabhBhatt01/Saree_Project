const EMAIL = "waseemjim@gmail.com";
const PHONES = ["8564952065", "8687918795"];
const FACEBOOK_URL =
  "https://www.facebook.com/share/1Va5g2hrju/?mibextid=wwXIfr";
const WHATSAPP_URL = "https://wa.me/918564952065";

const iconBtn =
  "flex h-10 w-10 items-center justify-center rounded-full border border-dashed border-gold/60 text-ivory transition hover:bg-gold hover:text-ink";

export default function Footer() {
  return (
    <footer className="mt-16 bg-teal-dark text-ivory">
      <div className="mx-auto grid max-w-5xl gap-8 px-6 py-10 sm:grid-cols-3">
        <div>
          <h3 className="font-display text-2xl">Thread Sutra</h3>
          <p className="mt-2 font-body text-sm text-ivory/70">
            Handloom sarees, woven with care and sent to your door.
          </p>
        </div>

        <div>
          <h4 className="mb-3 font-display text-lg text-gold">Contact us</h4>
          <ul className="space-y-2 font-body text-sm text-ivory/80">
            <li>
              <a href={`mailto:${EMAIL}`} className="hover:text-gold hover:underline">
                {EMAIL}
              </a>
            </li>
            {PHONES.map((p) => (
              <li key={p}>
                <a href={`tel:+91${p}`} className="hover:text-gold hover:underline">
                  +91 {p}
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h4 className="mb-3 font-display text-lg text-gold">Follow us</h4>
          <div className="flex gap-3">
            <a
              href={FACEBOOK_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Thread Sutra on Facebook"
              className={iconBtn}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M13.5 21v-7.5h2.6l.4-3h-3V8.6c0-.9.3-1.5 1.6-1.5h1.5V4.4c-.3 0-1.2-.1-2.2-.1-2.3 0-3.9 1.4-3.9 4v2.2H8v3h2.5V21h3z" />
              </svg>
            </a>
            <a
              href={WHATSAPP_URL}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="Chat with Thread Sutra on WhatsApp"
              className={iconBtn}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                <path d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2c-1.5 0-3-.4-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.200zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1-1.500-.700-2.500-1.300-3.400-2.900-.3-.4.2-.4.700-1.300.1-.2 0-.3 0-.5l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.5.1-.7.300-.2.300-.9.900-.9 2.200s.9 2.500 1.100 2.700c.1.200 1.800 2.800 4.400 3.900 1.600.7 2.200.7 3 .6.500-.1 1.500-.6 1.700-1.200.2-.6.200-1.100.2-1.200-.1-.1-.2-.2-.5-.3z" />
              </svg>
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-gold/20 py-4 text-center font-body text-xs text-ivory/50">
        © {new Date().getFullYear()} Thread Sutra. All rights reserved.
      </div>
    </footer>
  );
}