import { useEffect, useState } from "react";
import { CheckCircle2, Star } from "lucide-react";
import { api } from "../services/api";
import { useStore } from "../context/StoreContext";

function StarsRow({ value, size = "w-4 h-4" }) {
  return (
    <div className="inline-flex items-center gap-0.5" aria-label={`${value} out of 5 stars`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          className={`${size} ${
            n <= Math.round(value)
              ? "fill-[#f59e0b] text-[#f59e0b]"
              : "text-[#d4d6dc]"
          }`}
        />
      ))}
    </div>
  );
}

export default function ProductReviewsSection({ slug, productName }) {
  const { user, setIsAuthModalOpen } = useStore();
  const [reviews, setReviews] = useState([]);
  const [summary, setSummary] = useState({
    averageRating: 0,
    totalReviews: 0,
    distribution: { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 },
  });
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);

  const [rating, setRating] = useState(5);
  const [title, setTitle] = useState("");
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    let active = true;
    setLoading(true);
    api
      .getProductReviews(slug)
      .then((res) => {
        if (!active) return;
        setReviews(res.reviews || []);
        if (res.summary) setSummary(res.summary);
      })
      .catch(() => {
        if (active) setReviews([]);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [slug]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccessMsg("");
    if (!user) {
      setIsAuthModalOpen(true);
      return;
    }
    setSubmitting(true);
    try {
      const res = await api.submitProductReview(slug, { rating, title, comment });
      setReviews(res.reviews || []);
      if (res.summary) setSummary(res.summary);
      setTitle("");
      setComment("");
      setRating(5);
      setShowForm(false);
      setSuccessMsg(
        res.message ||
          "Thank you! Your review has been submitted and is pending approval."
      );
    } catch (err) {
      setError(err.message || "Could not submit review");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section
      id="reviews-section"
      className="max-w-[1358px] mx-auto px-4 lg:px-14 py-10 border-t border-[#efefef]"
    >
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl md:text-2xl font-bold text-[#1e1f24]">
            Customer Reviews
          </h2>
          <p className="text-xs sm:text-sm text-[#62636c] mt-0.5">
            Genuine customer feedback for {productName}
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            if (!user) {
              setIsAuthModalOpen(true);
              return;
            }
            setShowForm((prev) => !prev);
            setSuccessMsg("");
            setError("");
          }}
          className="h-10 px-5 rounded-[6px] bg-[#1e1f24] text-white text-xs sm:text-sm font-semibold hover:opacity-90 self-start sm:self-auto"
        >
          {showForm ? "Cancel" : "Write a Review"}
        </button>
      </div>

      {successMsg && (
        <div className="mb-5 p-3.5 rounded-[6px] bg-[#f2f9eb] border border-[#cde5b8] text-xs sm:text-sm font-medium text-[#2f661b]">
          {successMsg}
        </div>
      )}

      {/* Rating Summary Card */}
      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-6 bg-[#f9faf7] border border-[#e7eadf] rounded-[10px] p-5 md:p-6 mb-6">
        <div className="flex flex-col items-center justify-center text-center md:border-r md:border-[#e2e7d9] md:pr-6">
          <div className="text-4xl font-bold text-[#1e1f24]">
            {summary.totalReviews > 0 ? summary.averageRating.toFixed(1) : "—"}
          </div>
          <div className="mt-1.5">
            <StarsRow value={summary.averageRating} size="w-5 h-5" />
          </div>
          <p className="mt-1.5 text-xs text-[#62636c]">
            {summary.totalReviews === 0
              ? "No reviews yet"
              : `Based on ${summary.totalReviews} ${
                  summary.totalReviews === 1 ? "review" : "reviews"
                }`}
          </p>
        </div>

        <div className="flex flex-col justify-center space-y-2">
          {[5, 4, 3, 2, 1].map((star) => {
            const count = summary.distribution?.[star] || 0;
            const pct =
              summary.totalReviews > 0 ? Math.round((count / summary.totalReviews) * 100) : 0;
            return (
              <div key={star} className="flex items-center gap-3 text-xs">
                <span className="w-10 font-semibold text-[#1e1f24] shrink-0">
                  {star} star
                </span>
                <div className="flex-1 h-2.5 rounded-full bg-[#e6eadf] overflow-hidden">
                  <div
                    className="h-full bg-[#75ba4b] rounded-full transition-all"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="w-8 text-right text-[#62636c] shrink-0">{count}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Write a Review Form */}
      {showForm && (
        <form
          onSubmit={handleSubmit}
          className="mb-8 bg-white border border-[#d8d9e0] rounded-[10px] p-5 md:p-6 space-y-4 shadow-xs"
        >
          <h3 className="text-base font-bold text-[#1e1f24]">Share your experience</h3>

          <div>
            <label className="block text-xs font-semibold text-[#515151] mb-1.5">
              Your Rating *
            </label>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(n)}
                  aria-label={`Rate ${n} stars`}
                  className="p-1"
                >
                  <Star
                    className={`w-7 h-7 transition-colors ${
                      n <= rating
                        ? "fill-[#f59e0b] text-[#f59e0b]"
                        : "text-[#d4d6dc] hover:text-[#f59e0b]"
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-xs font-semibold text-[#1e1f24]">
                {rating} / 5
              </span>
            </div>
          </div>

          <input
            type="text"
            maxLength={120}
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Review headline (optional, e.g. Great quality resin)"
            className="w-full h-11 px-3.5 rounded-[6px] border border-[#d8d9e0] text-sm outline-none focus:border-[#36851b]"
          />

          <textarea
            required
            rows={4}
            minLength={5}
            maxLength={1200}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            placeholder="Tell others how you used this product and your honest experience..."
            className="w-full p-3.5 rounded-[6px] border border-[#d8d9e0] text-sm outline-none focus:border-[#36851b]"
          />

          {error && <p className="text-xs font-medium text-[#ef4444]">{error}</p>}

          <button
            type="submit"
            disabled={submitting}
            className="h-11 px-6 rounded-[6px] bg-[#75ba4b] text-white text-sm font-semibold hover:opacity-90 disabled:opacity-60"
          >
            {submitting ? "Submitting..." : "Submit Review"}
          </button>
        </form>
      )}

      {/* Review List */}
      {loading ? (
        <div className="space-y-3">
          {[0, 1].map((i) => (
            <div key={i} className="h-24 rounded-[8px] bg-[#f5f5f5] animate-pulse" />
          ))}
        </div>
      ) : reviews.length === 0 ? (
        <div className="rounded-[10px] border border-dashed border-[#d8d9e0] bg-white p-8 text-center">
          <p className="text-sm font-semibold text-[#1e1f24]">
            Be the first to review {productName}
          </p>
          <p className="text-xs text-[#62636c] mt-1">
            Verified buyers automatically receive a Verified Buyer badge.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {reviews.map((r) => {
            const initial = (r.reviewerName || "C").charAt(0).toUpperCase();
            return (
              <article
                key={r._id}
                className="bg-white border border-[#e7e8ec] rounded-[10px] p-5 space-y-2.5"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div className="w-9 h-9 rounded-full bg-[#eef4e7] text-[#2f661b] font-bold text-sm flex items-center justify-center shrink-0">
                      {initial}
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="text-sm font-bold text-[#1e1f24]">
                          {r.reviewerName}
                        </span>
                        {r.verifiedPurchase && (
                          <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded bg-[#f2f9eb] text-[#36851b] text-[10px] font-semibold">
                            <CheckCircle2 className="w-3 h-3" />
                            Verified Buyer
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-[#80828d]">
                        {r.createdAt
                          ? new Date(r.createdAt).toLocaleDateString("en-IN", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : ""}
                      </p>
                    </div>
                  </div>
                  <StarsRow value={r.rating} size="w-3.5 h-3.5" />
                </div>

                {r.title && (
                  <h4 className="text-sm font-bold text-[#1e1f24]">{r.title}</h4>
                )}
                <p className="text-sm leading-6 text-[#515151] whitespace-pre-line">
                  {r.comment}
                </p>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}
