import {useState} from 'react';
import {STORES} from '~/lib/editorial';
import MagneticButton from '~/components/MagneticButton';

export const meta = () => {
  return [{title: 'ARCH & THREAD | Contact & Stores'}];
};

export default function ContactStoresPage() {
  const [sent, setSent] = useState(false);

  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <p className="text-[10px] uppercase tracking-[0.32em] text-[#9C7A3F]">
        Salons &amp; Concierge
      </p>
      <h1 className="at-serif mt-2 text-5xl font-light text-[#D4B478] sm:text-6xl">
        Contact &amp; Stores
      </h1>

      <div className="mt-12 grid grid-cols-1 gap-8 md:grid-cols-3">
        {STORES.map((store) => (
          <div
            key={store.city}
            className="rounded-[24px] border border-[#9C7A3F]/25 bg-[#181511] p-7"
          >
            <p className="text-[10px] uppercase tracking-[0.26em] text-[#9C7A3F]">
              {store.city}
            </p>
            <h2 className="at-serif mt-2 text-2xl text-[#D4B478]">
              {store.name}
            </h2>
            <p className="mt-3 text-xs leading-relaxed text-[#EFE8DA]/75">
              {store.address}
            </p>
            <p className="mt-4 text-xs text-[#EFE8DA]/60">{store.hours}</p>
            <p className="mt-1 text-xs text-[#D4B478]">{store.phone}</p>
          </div>
        ))}
      </div>

      <div className="mt-14 max-w-2xl rounded-[28px] border border-[#9C7A3F]/25 bg-[#181511] p-8 sm:p-10">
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
