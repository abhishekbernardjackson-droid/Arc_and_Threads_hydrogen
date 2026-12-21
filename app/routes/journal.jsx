import {useState} from 'react';
import {JOURNAL_ARTICLES} from '~/lib/editorial';

export const meta = () => {
  return [{title: 'ARCH & THREAD | The Journal'}];
};

export default function JournalPage() {
  const [selected, setSelected] = useState(JOURNAL_ARTICLES[0]);

  return (
    <section className="mx-auto max-w-7xl px-6 py-16">
      <p className="text-[10px] uppercase tracking-[0.32em] text-[#9C7A3F]">
        Couture / Style / Stories
      </p>
      <h1 className="at-serif mt-2 text-5xl font-light text-[#D4B478] sm:text-6xl">
        The Journal
      </h1>

      {/* Featured Reader */}
      <article className="mt-10 grid grid-cols-1 gap-10 rounded-[28px] border border-[#9C7A3F]/25 bg-[#181511] p-6 lg:grid-cols-12 lg:p-10">
        <div className="overflow-hidden rounded-[22px] lg:col-span-6">
          <img
            src={selected.image}
            alt={selected.title}
            className="at-img-luxury aspect-[4/3] w-full object-cover"
          />
        </div>
        <div className="flex flex-col justify-center lg:col-span-6">
          <p className="text-[10px] uppercase tracking-[0.26em] text-[#9C7A3F]">
            {selected.category} · {selected.date} · {selected.readTime}
          </p>
          <h2 className="at-serif mt-3 text-4xl font-light text-[#D4B478]">
            {selected.title}
          </h2>
          <div className="mt-5 space-y-4 text-sm leading-relaxed text-[#EFE8DA]/80">
            {selected.body.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        </div>
      </article>

      {/* Story Selector */}
      <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-3">
        {JOURNAL_ARTICLES.map((article) => (
          <button
            key={article.id}
            type="button"
            onClick={() => setSelected(article)}
            className={`rounded-[22px] border p-6 text-left transition ${
              selected.id === article.id
                ? 'border-[#D4B478] bg-[#1D1914]'
                : 'border-[#9C7A3F]/20 bg-[#181511] hover:border-[#9C7A3F]/60'
            }`}
          >
            <p className="text-[10px] uppercase tracking-[0.24em] text-[#9C7A3F]">
              {article.category} · {article.date}
            </p>
            <h3 className="at-serif mt-2 text-2xl font-light text-[#EFE8DA]">
              {article.title}
            </h3>
            <p className="mt-2 text-xs leading-relaxed text-[#EFE8DA]/65">
              {article.excerpt}
            </p>
          </button>
        ))}
      </div>
    </section>
  );
}
