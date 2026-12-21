import {useState} from 'react';
import {BESPOKE_EDITORIAL_IMAGE} from '~/lib/editorial';
import MagneticButton from '~/components/MagneticButton';

export const meta = () => {
  return [{title: 'ARCH & THREAD | Bespoke Commission'}];
};

export default function BespokePage() {
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState({
    name: '',
    email: '',
    commission: 'Heavyweight Sweatshirt',
    city: 'New Delhi',
    notes: '',
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <section className="mx-auto max-w-6xl px-6 py-16">
      <div className="grid grid-cols-1 gap-12 lg:grid-cols-12">
        <div className="lg:col-span-5">
          <p className="text-[10px] uppercase tracking-[0.32em] text-[#9C7A3F]">
            Private Appointments
          </p>
          <h1 className="at-serif mt-3 text-5xl font-light text-[#D4B478]">
            Bespoke Commission
          </h1>
          <p className="mt-5 text-sm leading-relaxed text-[#EFE8DA]/75">
            Collaborate one-on-one with our patternmakers on custom sizing,
            monogrammed finishes, and private archive editions.
          </p>
          <div className="mt-8 overflow-hidden rounded-[24px] border border-[#9C7A3F]/30">
            <img
              src={BESPOKE_EDITORIAL_IMAGE}
              alt="Bespoke Atelier"
              className="at-img-luxury aspect-[4/5] w-full object-cover"
            />
          </div>
        </div>

        <div className="lg:col-span-7">
          {submitted ? (
            <div className="rounded-[28px] border border-[#D4B478]/40 bg-[#181511] p-10">
              <p className="text-xs uppercase tracking-[0.26em] text-[#D4B478]">
                Enquiry Received
              </p>
              <h2 className="at-serif mt-3 text-4xl text-[#EFE8DA]">
                We await your arrival, {form.name || 'Guest'}.
              </h2>
              <p className="mt-4 text-sm text-[#EFE8DA]/75">
                Our {form.city} concierge will reach out to {form.email} within
                24 hours to confirm your private fitting.
              </p>
            </div>
          ) : (
            <form
              onSubmit={handleSubmit}
              className="space-y-6 rounded-[28px] border border-[#9C7A3F]/25 bg-[#181511] p-8 sm:p-10"
            >
              <div>
                <label
                  htmlFor="bespoke-name"
                  className="block text-[10px] uppercase tracking-[0.24em] text-[#9C7A3F]"
                >
                  Full Name
                </label>
                <input
                  id="bespoke-name"
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({...form, name: e.target.value})}
                  className="mt-2 w-full rounded-[16px] border border-[#9C7A3F]/35 bg-[#14120F] px-4 py-3 text-sm text-[#EFE8DA] focus:border-[#D4B478] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="bespoke-email"
                  className="block text-[10px] uppercase tracking-[0.24em] text-[#9C7A3F]"
                >
                  Email Address
                </label>
                <input
                  id="bespoke-email"
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({...form, email: e.target.value})}
                  className="mt-2 w-full rounded-[16px] border border-[#9C7A3F]/35 bg-[#14120F] px-4 py-3 text-sm text-[#EFE8DA] focus:border-[#D4B478] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="bespoke-commission"
                    className="block text-[10px] uppercase tracking-[0.24em] text-[#9C7A3F]"
                  >
                    Commission Type
                  </label>
                  <select
                    id="bespoke-commission"
                    value={form.commission}
                    onChange={(e) =>
                      setForm({...form, commission: e.target.value})
                    }
                    className="mt-2 w-full rounded-[16px] border border-[#9C7A3F]/35 bg-[#14120F] px-4 py-3 text-sm text-[#EFE8DA] focus:border-[#D4B478] focus:outline-none"
                  >
                    <option>Heavyweight Sweatshirt</option>
                    <option>Custom Footwear Last</option>
                    <option>Engraved Timepiece</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="bespoke-city"
                    className="block text-[10px] uppercase tracking-[0.24em] text-[#9C7A3F]"
                  >
                    Preferred Salon
                  </label>
                  <select
                    id="bespoke-city"
                    value={form.city}
                    onChange={(e) => setForm({...form, city: e.target.value})}
                    className="mt-2 w-full rounded-[16px] border border-[#9C7A3F]/35 bg-[#14120F] px-4 py-3 text-sm text-[#EFE8DA] focus:border-[#D4B478] focus:outline-none"
                  >
                    <option>New Delhi</option>
                    <option>Mumbai</option>
                    <option>Bengaluru</option>
                  </select>
                </div>
              </div>

              <div>
                <label
                  htmlFor="bespoke-notes"
                  className="block text-[10px] uppercase tracking-[0.24em] text-[#9C7A3F]"
                >
                  Measurements &amp; Notes
                </label>
                <textarea
                  id="bespoke-notes"
                  rows={4}
                  value={form.notes}
                  onChange={(e) => setForm({...form, notes: e.target.value})}
                  placeholder="Preferred fit, monogram initials, or dates..."
                  className="mt-2 w-full rounded-[16px] border border-[#9C7A3F]/35 bg-[#14120F] px-4 py-3 text-sm text-[#EFE8DA] placeholder:text-[#EFE8DA]/35 focus:border-[#D4B478] focus:outline-none"
                />
              </div>

              <MagneticButton type="submit">
                Submit Bespoke Request
              </MagneticButton>
            </form>
          )}
        </div>
      </div>
    </section>
  );
}
