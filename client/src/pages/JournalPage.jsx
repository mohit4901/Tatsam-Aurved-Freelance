import { BookOpen, Clock, User } from "lucide-react";
import { useStore } from "../context/StoreContext";
import { JOURNAL_ARTICLES, getJournalBySlug } from "../data/journalData";
import { optimizeImageUrl } from "../utils/imageUrl";

export default function JournalPage({ slug = null }) {
  const { products, navigate } = useStore();

  const go = (e, to) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      navigate(to);
    }
  };

  if (slug) {
    const article = getJournalBySlug(slug);
    if (!article) {
      return (
        <div className="max-w-[780px] mx-auto px-4 py-16 text-center">
          <h1 className="text-2xl font-bold text-[#1e1f24]">Article Not Found (404)</h1>
          <p className="mt-2 text-sm text-[#62636c]">
            The requested Tatsam Ayurved Journal article could not be found.
          </p>
          <a
            href="/journal"
            onClick={(e) => go(e, "/journal")}
            className="mt-5 inline-flex items-center justify-center h-10 px-5 rounded-[4px] bg-[#75ba4b] text-white text-sm font-semibold"
          >
            Back to Journal
          </a>
        </div>
      );
    }

    const relatedProducts = products.filter((p) => article.relatedProductSlugs.includes(p.slug));

    return (
      <article className="bg-white py-10 md:py-16 px-4 lg:px-14">
        <div className="max-w-[860px] mx-auto">
          <nav aria-label="Breadcrumb" className="text-xs text-[#62636c] mb-5 flex flex-wrap items-center gap-1.5">
            <a href="/" onClick={(e) => go(e, "/")} className="hover:text-[#1e1f24]">
              Home
            </a>
            <span>/</span>
            <a href="/journal" onClick={(e) => go(e, "/journal")} className="hover:text-[#1e1f24]">
              Journal
            </a>
            <span>/</span>
            <span className="text-[#1e1f24] font-medium">{article.title}</span>
          </nav>

          <span className="inline-block px-2.5 py-1 rounded bg-[#f2f9eb] text-[#36851b] text-xs font-semibold uppercase tracking-wider">
            {article.category}
          </span>

          <h1 className="mt-3 text-2xl md:text-4xl font-bold tracking-[-0.4px] text-[#1e1f24]">
            {article.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-[#62636c] pb-6 border-b border-[#efefef]">
            <span className="inline-flex items-center gap-1">
              <User className="w-3.5 h-3.5 text-[#36851b]" />
              {article.author}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#36851b]" />
              {article.readingTime} • Updated {article.updatedAt}
            </span>
          </div>

          <div className="mt-6 rounded-[8px] bg-[#f8faf6] border border-[#e7e8ec] p-6 flex items-center justify-center">
            <img
              src={optimizeImageUrl(article.image, { width: 720 })}
              alt={article.title}
              className="max-h-[260px] object-contain mix-blend-multiply"
            />
          </div>

          <p className="mt-6 text-base md:text-lg leading-7 font-medium text-[#1e1f24]">
            {article.excerpt}
          </p>

          <div className="mt-8 space-y-7">
            {article.sections.map((sec) => (
              <section key={sec.heading}>
                <h2 className="text-xl font-bold text-[#1e1f24]">{sec.heading}</h2>
                <div className="mt-2.5 space-y-3">
                  {sec.paragraphs.map((p, idx) => (
                    <p key={idx} className="text-sm md:text-base leading-7 text-[#515151]">
                      {p}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          {/* Informational Note */}
          <div className="mt-8 p-4 rounded-[6px] bg-[#fffce9] border border-[#ffd816]/60 text-xs text-[#515151]">
            <strong>Educational Disclaimer:</strong> Content in the Tatsam Ayurved Journal is
            shared for general Ayurvedic wellness awareness only and is not a substitute for
            personalized diagnosis or treatment from a qualified healthcare practitioner.
          </div>

          {/* Related Formulations */}
          {relatedProducts.length > 0 && (
            <section className="mt-10 pt-8 border-t border-[#e7e8ec]">
              <h2 className="text-lg font-bold text-[#1e1f24] mb-4">
                Related Tatsam Ayurved Formulations
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {relatedProducts.map((p) => (
                  <a
                    key={p.slug}
                    href={`/products/${p.slug}`}
                    onClick={(e) => go(e, `/products/${p.slug}`)}
                    className="p-3 rounded-[8px] border border-[#e7e8ec] hover:border-[#75ba4b] flex items-center gap-3 transition-colors"
                  >
                    <img
                      src={optimizeImageUrl(p.primaryImage, { width: 160 })}
                      alt={p.name}
                      className="w-14 h-14 object-contain bg-[#f8faf6] rounded p-1 shrink-0 mix-blend-multiply"
                    />
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#1e1f24] line-clamp-2">{p.name}</p>
                      <p className="text-xs font-semibold text-[#36851b] mt-0.5">₹{p.salePrice}</p>
                    </div>
                  </a>
                ))}
              </div>
            </section>
          )}
        </div>
      </article>
    );
  }

  return (
    <div className="bg-[#f9f9fb] py-10 md:py-16 px-4 lg:px-14 min-h-[70vh]">
      <div className="max-w-[1140px] mx-auto">
        <nav aria-label="Breadcrumb" className="text-xs text-[#62636c] mb-4 flex items-center gap-1.5">
          <a href="/" onClick={(e) => go(e, "/")} className="hover:text-[#1e1f24]">
            Home
          </a>
          <span>/</span>
          <span className="text-[#1e1f24] font-medium">Wellness Journal</span>
        </nav>

        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-[#36851b]">
          <BookOpen className="w-4 h-4" />
          <span>Tatsam Ayurved Education</span>
        </div>
        <h1 className="mt-2 text-3xl md:text-4xl font-bold text-[#1e1f24]">
          Ayurvedic Wellness Journal &amp; Usage Guides
        </h1>
        <p className="mt-2 text-sm md:text-base text-[#515151] max-w-[680px]">
          Practical educational articles covering daily digestion habits, gentle skin care,
          cardiovascular lifestyle balance, and understanding traditional Ayurvedic forms.
        </p>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {JOURNAL_ARTICLES.map((art) => (
            <a
              key={art.slug}
              href={`/journal/${art.slug}`}
              onClick={(e) => go(e, `/journal/${art.slug}`)}
              className="group bg-white border border-[#e7e8ec] hover:border-[#75ba4b] rounded-[8px] overflow-hidden flex flex-col transition-colors shadow-xs"
            >
              <div className="h-44 bg-[#f8faf6] border-b border-[#efefef] p-4 flex items-center justify-center">
                <img
                  src={optimizeImageUrl(art.image, { width: 420 })}
                  alt={art.title}
                  loading="lazy"
                  className="max-h-full object-contain mix-blend-multiply group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-5 flex-1 flex flex-col">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-[#36851b]">
                  {art.category} • {art.readingTime}
                </span>
                <h2 className="mt-1.5 text-lg font-bold text-[#1e1f24] group-hover:text-[#36851b] transition-colors">
                  {art.title}
                </h2>
                <p className="mt-2 text-sm text-[#62636c] line-clamp-2">{art.excerpt}</p>
                <span className="mt-auto pt-4 text-xs font-bold text-[#36851b]">
                  Read Full Guide →
                </span>
              </div>
            </a>
          ))}
        </div>
      </div>
    </div>
  );
}
