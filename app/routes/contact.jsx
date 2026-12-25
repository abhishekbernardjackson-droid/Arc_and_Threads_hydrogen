import {useState} from 'react';
import {STORE_CONFIG} from '~/config/storeConfig';
import MagneticButton from '~/components/MagneticButton';

export const meta = () => {
  return [{title: 'ARCH & THREAD | Contact'}];
};

export default function ContactPage() {
  const [sent, setSent] = useState(false);

  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <p className="text-[10px] uppercase tracking-[0.32em] text-[#9C7A3F]">
        Client Concierge
      </p>
      <h1 className="at-serif mt-2 text-5xl font-light text-[#D4B478] sm:text-6xl">
        Contact
      </h1>

      <div className="mt-10 flex flex-wrap gap-6 text-xs text-[#EFE8DA]/75">
        {STORE_CONFIG.contactEmail ? (
          <a
            href={`mailto:${STORE_CONFIG.contactEmail}`}
            className="transition hover:text-[#D4B478]"
          >
            {STORE_CONFIG.contactEmail}
          </a>
        ) : null}
        {STORE_CONFIG.contactPhone ? (
          <a
            href={`tel:${STORE_CONFIG.contactPhone.replace(/\s+/g, '')}`}
            className="transition hover:text-[#D4B478]"
          >
            {STORE_CONFIG.contactPhone}
          </a>
        ) : null}
        <a
          href="https://instagram.com"
          rel="noopener noreferrer"
          target="_blank"
          className="transition hover:text-[#D4B478]"
        >
          Instagram — @archandthread
        </a>
      </div>

      <div className="mt-12 max-w-2xl rounded-[28px] border border-[#9C7A3F]/25 bg-[#181511] p-8 sm:p-10">
        <h2 className="at-serif text-3xl text-[#D4B478]">Direct Concierge</h2>
        {sent ? (
          <p className="mt-4 text-sm text-[#EFE8DA]/80">
            Thank you. Our client relations team will reply shortly.
          </p>
        ) : (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
            className="mt-6 space-y-4"
          >
            <input
              type="text"
              required
              placeholder="Your Name"
              className="w-full rounded-[16px] border border-[#9C7A3F]/35 bg-[#14120F] px-4 py-3 text-sm text-[#EFE8DA] focus:border-[#D4B478] focus:outline-none"
            />
            <input
              type="email"
              required
              placeholder="Email Address"
              className="w-full rounded-[16px] border border-[#9C7A3F]/35 bg-[#14120F] px-4 py-3 text-sm text-[#EFE8DA] focus:border-[#D4B478] focus:outline-none"
            />
            <textarea
              rows={4}
              required
              placeholder="How may our atelier assist you?"
              className="w-full rounded-[16px] border border-[#9C7A3F]/35 bg-[#14120F] px-4 py-3 text-sm text-[#EFE8DA] focus:border-[#D4B478] focus:outline-none"
            />
            <MagneticButton type="submit">Send Message</MagneticButton>
          </form>
        )}
      </div>
    </section>
  );
}
