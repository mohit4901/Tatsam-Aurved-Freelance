import { useState } from "react";
import { Send, X } from "lucide-react";
import { useStore } from "../context/StoreContext";

const QUICK_TOPICS = [
  "Hi Tatsam Ayurved! I need help choosing the right Ayurvedic combo / remedy.",
  "Hi Tatsam Ayurved! Please share usage & ingredient details for your formulations.",
  "Hi Tatsam Ayurved! I have an enquiry regarding my order or delivery.",
];

function WhatsAppSvg({ className = "w-6 h-6" }) {
  return (
    <svg viewBox="0 0 32 32" fill="currentColor" className={className} aria-hidden="true">
      <path d="M16.01 3.2c-7.07 0-12.8 5.73-12.8 12.8 0 2.26.59 4.46 1.71 6.4L3.1 29l6.77-1.78a12.75 12.75 0 0 0 6.14 1.56h.01c7.06 0 12.8-5.73 12.8-12.79 0-3.42-1.33-6.64-3.75-9.05A12.72 12.72 0 0 0 16.01 3.2zm7.44 18.08c-.31.88-1.82 1.68-2.53 1.78-.65.1-1.47.14-2.37-.15-.55-.18-1.25-.41-2.16-.8-3.8-1.64-6.28-5.47-6.47-5.73-.19-.25-1.55-2.06-1.55-3.93 0-1.87.98-2.79 1.33-3.17.35-.38.76-.48 1.01-.48h.73c.24 0 .55-.09.86.65.31.76 1.07 2.62 1.16 2.81.1.19.16.41.03.66-.13.25-.19.41-.38.63-.19.22-.4.49-.57.66-.19.19-.39.39-.17.77.22.38.98 1.61 2.1 2.61 1.44 1.29 2.66 1.69 3.04 1.88.38.19.6.16.82-.1.22-.25.95-1.11 1.2-1.49.25-.38.51-.31.85-.19.35.13 2.21 1.04 2.59 1.23.38.19.63.28.73.44.1.16.1.91-.21 1.79z" />
    </svg>
  );
}

export default function WhatsAppBot() {
  const {
    businessConfig,
    route,
    isCartOpen,
    isSearchOpen,
    isMobileMenuOpen,
    isAuthModalOpen,
  } = useStore();
  const [open, setOpen] = useState(false);
  const [message, setMessage] = useState(QUICK_TOPICS[0]);

  if (isCartOpen || isSearchOpen || isMobileMenuOpen || isAuthModalOpen) {
    return null;
  }

  const rawPhone = String(businessConfig?.supportPhone || "+91 98963 00893").replace(/\D/g, "");
  const waPhone = rawPhone.length === 10 ? `91${rawPhone}` : rawPhone || "919896300893";
  const waHref = `https://wa.me/${waPhone}?text=${encodeURIComponent(
    message.trim() || QUICK_TOPICS[0]
  )}`;

  // Clear fixed bottom Add to Cart / Buy Now bar on BOTH mobile and desktop product pages
  const isPdp = route.pathname.startsWith("/products/");

  return (
    <div
      className={`fixed right-4 sm:right-6 z-30 flex flex-col items-end ${
        isPdp ? "bottom-[86px]" : "bottom-4 sm:bottom-5"
      }`}
    >
      {open && (
        <div
          className="mb-3 w-[310px] sm:w-[340px] rounded-[12px] bg-white border border-[#d8d9e0] shadow-[0_16px_42px_rgba(30,31,36,0.2)] overflow-hidden animate-in fade-in"
          role="dialog"
          aria-label="WhatsApp Enquiry Assistant"
        >
          <div className="bg-[#16340c] text-white px-4 py-3.5 flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-full bg-[#25D366] text-white flex items-center justify-center shrink-0">
                <WhatsAppSvg className="w-5 h-5" />
              </div>
              <div>
                <p className="text-sm font-bold leading-tight">Tatsam Ayurved Helpdesk</p>
                <p className="text-[11px] text-[#b8e994] mt-0.5">
                  Direct WhatsApp Enquiry • +91 98963 00893
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close WhatsApp assistant"
              className="w-7 h-7 rounded-full hover:bg-white/10 flex items-center justify-center"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-4 bg-[#f9faf7] space-y-3">
            <div className="bg-white border border-[#e7e8ec] rounded-[8px] p-3 text-xs text-[#1e1f24] leading-5">
              Namaste! Tap a quick topic below or write your question to chat with our team directly on WhatsApp.
            </div>

            <div className="space-y-1.5">
              {[
                { label: "Recommend a Combo / Remedy", text: QUICK_TOPICS[0] },
                { label: "Usage & Ingredients Query", text: QUICK_TOPICS[1] },
                { label: "Order / Dispatch Enquiry", text: QUICK_TOPICS[2] },
              ].map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setMessage(opt.text)}
                  className={`w-full text-left px-3 py-2 rounded-[6px] border text-xs font-medium transition-colors ${
                    message === opt.text
                      ? "bg-[#f2f9eb] border-[#75ba4b] text-[#36851b]"
                      : "bg-white border-[#e7e8ec] text-[#1e1f24] hover:border-[#75ba4b]"
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>

            <textarea
              rows={2}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your enquiry..."
              className="w-full p-2.5 rounded-[6px] border border-[#d8d9e0] bg-white text-xs text-[#1e1f24] outline-none focus:border-[#36851b]"
            />

            <a
              href={waHref}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setOpen(false)}
              className="w-full h-10 rounded-[6px] bg-[#25D366] hover:bg-[#1fb959] text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors shadow-sm"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Chat on WhatsApp</span>
            </a>
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        aria-label="WhatsApp Enquiry Bot"
        aria-expanded={open}
        className="group flex items-center gap-2.5 h-12 sm:h-13 pl-3.5 pr-4 rounded-full bg-[#25D366] hover:bg-[#1fb959] text-white shadow-[0_10px_28px_rgba(37,211,102,0.38)] border-2 border-white transition-transform hover:scale-105 cursor-pointer"
      >
        <WhatsAppSvg className="w-6 h-6 shrink-0" />
        <span className="hidden sm:inline text-xs font-bold tracking-wide whitespace-nowrap">
          WhatsApp Enquiry
        </span>
      </button>
    </div>
  );
}
