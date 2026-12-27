import { useEffect, useRef, useState } from "react";
import { Minus, Plus, RotateCcw, X, ZoomIn } from "lucide-react";
import { optimizeImageUrl } from "../utils/imageUrl";

function getDistance(t1, t2) {
  const dx = t1.clientX - t2.clientX;
  const dy = t1.clientY - t2.clientY;
  return Math.hypot(dx, dy);
}

function clamp(val, min, max) {
  return Math.min(max, Math.max(min, val));
}

function ZoomableCanvas({ src, alt, imgClassName = "", isLightbox = false, onOpenLightbox }) {
  const containerRef = useRef(null);
  const [scale, setScale] = useState(1);
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  const [hoverOrigin, setHoverOrigin] = useState({ x: 50, y: 50 });
  const [isHovering, setIsHovering] = useState(false);

  const gestureRef = useRef({
    pinching: false,
    panning: false,
    startDist: 0,
    startScale: 1,
    startX: 0,
    startY: 0,
    startOx: 0,
    startOy: 0,
    lastTap: 0,
  });

  useEffect(() => {
    setScale(1);
    setOffset({ x: 0, y: 0 });
    setIsHovering(false);
  }, [src]);

  // Attach non-passive touch listeners so 2-finger pinch zooms ONLY the photo, never the page
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const handleTouchStart = (e) => {
      const g = gestureRef.current;
      if (e.touches.length === 2) {
        e.preventDefault();
        g.pinching = true;
        g.panning = false;
        g.startDist = getDistance(e.touches[0], e.touches[1]);
        g.startScale = scale;
      } else if (e.touches.length === 1) {
        const now = Date.now();
        if (now - g.lastTap < 280) {
          e.preventDefault();
          g.lastTap = 0;
          if (scale > 1.05) {
            setScale(1);
            setOffset({ x: 0, y: 0 });
          } else {
            const rect = el.getBoundingClientRect();
            const tapX = e.touches[0].clientX - rect.left - rect.width / 2;
            const tapY = e.touches[0].clientY - rect.top - rect.height / 2;
            const nextScale = 2.2;
            setScale(nextScale);
            setOffset({ x: -tapX * 0.7, y: -tapY * 0.7 });
          }
          return;
        }
        g.lastTap = now;
        if (scale > 1.05) {
          g.panning = true;
          g.startX = e.touches[0].clientX;
          g.startY = e.touches[0].clientY;
          g.startOx = offset.x;
          g.startOy = offset.y;
        }
      }
    };

    const handleTouchMove = (e) => {
      const g = gestureRef.current;
      if (g.pinching && e.touches.length === 2) {
        e.preventDefault();
        const dist = getDistance(e.touches[0], e.touches[1]);
        const nextScale = clamp((dist / Math.max(1, g.startDist)) * g.startScale, 1, 3.5);
        setScale(nextScale);
        if (nextScale <= 1.02) setOffset({ x: 0, y: 0 });
      } else if (g.panning && e.touches.length === 1 && scale > 1.05) {
        e.preventDefault();
        const rect = el.getBoundingClientRect();
        const maxX = ((scale - 1) * rect.width) / 2;
        const maxY = ((scale - 1) * rect.height) / 2;
        const nx = clamp(g.startOx + (e.touches[0].clientX - g.startX), -maxX, maxX);
        const ny = clamp(g.startOy + (e.touches[0].clientY - g.startY), -maxY, maxY);
        setOffset({ x: nx, y: ny });
      }
    };

    const handleTouchEnd = (e) => {
      const g = gestureRef.current;
      if (e.touches.length < 2) g.pinching = false;
      if (e.touches.length === 0) {
        g.panning = false;
        if (scale < 1.06) {
          setScale(1);
          setOffset({ x: 0, y: 0 });
        }
      }
    };

    el.addEventListener("touchstart", handleTouchStart, { passive: false });
    el.addEventListener("touchmove", handleTouchMove, { passive: false });
    el.addEventListener("touchend", handleTouchEnd);
    el.addEventListener("touchcancel", handleTouchEnd);
    return () => {
      el.removeEventListener("touchstart", handleTouchStart);
      el.removeEventListener("touchmove", handleTouchMove);
      el.removeEventListener("touchend", handleTouchEnd);
      el.removeEventListener("touchcancel", handleTouchEnd);
    };
  }, [scale, offset.x, offset.y]);

  const handleMouseMove = (e) => {
    if (isLightbox || scale > 1.05) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = clamp(((e.clientX - rect.left) / rect.width) * 100, 0, 100);
    const y = clamp(((e.clientY - rect.top) / rect.height) * 100, 0, 100);
    setHoverOrigin({ x, y });
  };

  const showHoverZoom = !isLightbox && isHovering && scale <= 1.05;
  const activeTransform =
    scale > 1.05
      ? `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${scale})`
      : showHoverZoom
      ? "scale(1.9)"
      : "scale(1)";

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        if (!isLightbox && window.matchMedia("(pointer: fine)").matches) setIsHovering(true);
      }}
      onMouseLeave={() => setIsHovering(false)}
      onMouseMove={handleMouseMove}
      onClick={() => {
        if (!isLightbox && scale <= 1.05 && onOpenLightbox) onOpenLightbox();
      }}
      style={{ touchAction: scale > 1.05 ? "none" : "pan-y" }}
      className={`w-full h-full flex items-center justify-center overflow-hidden select-none ${
        !isLightbox ? "cursor-zoom-in" : ""
      }`}
    >
      <img
        src={src}
        alt={alt}
        draggable={false}
        decoding="async"
        style={{
          transform: activeTransform,
          transformOrigin: scale > 1.05 ? "center center" : `${hoverOrigin.x}% ${hoverOrigin.y}%`,
          transition: gestureRef.current.pinching || gestureRef.current.panning
            ? "none"
            : "transform 180ms ease-out",
        }}
        className={`max-h-full max-w-full object-contain will-change-transform ${imgClassName}`}
      />
    </div>
  );
}

export default function ProductZoomImage({
  src,
  alt,
  gallery = [],
  activeIndex = 0,
  onChangeIndex,
  topLeftSlot = null,
  topRightSlot = null,
}) {
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [lbScale, setLbScale] = useState(1);

  useEffect(() => {
    if (!lightboxOpen) return;
    setLbScale(1);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (e) => {
      if (e.key === "Escape") setLightboxOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKey);
    };
  }, [lightboxOpen]);

  const activeUrl = gallery[activeIndex] || src;
  const hdUrl = optimizeImageUrl(activeUrl, { width: 1600 });

  return (
    <>
      <div className="aspect-square w-full rounded-[8px] bg-[#f8faf6] border border-[#efefef] flex items-center justify-center p-5 md:p-9 overflow-hidden relative">
        {topLeftSlot}
        {topRightSlot}

        <ZoomableCanvas
          key={activeUrl}
          src={optimizeImageUrl(activeUrl, { width: 1000 })}
          alt={alt}
          imgClassName="mix-blend-multiply"
          onOpenLightbox={() => setLightboxOpen(true)}
        />

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            setLightboxOpen(true);
          }}
          aria-label="Zoom product photo"
          className="absolute right-3 bottom-3 z-20 inline-flex items-center gap-1 rounded-full bg-white/95 border border-[#d8d9e0] px-2.5 py-1.5 text-[11px] font-semibold text-[#1e1f24] shadow-xs hover:border-[#36851b] transition-colors"
        >
          <ZoomIn className="w-3.5 h-3.5 text-[#36851b]" />
          <span className="hidden sm:inline">Zoom</span>
        </button>
      </div>

      {lightboxOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Zoomed product photo"
          className="fixed inset-0 z-[100] bg-black/92 flex flex-col"
        >
          {/* Top Bar */}
          <div className="flex items-center justify-between px-4 py-3 text-white shrink-0">
            <span className="text-xs sm:text-sm font-medium truncate pr-4 opacity-90">
              {alt}
            </span>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => setLbScale((s) => clamp(Number((s - 0.5).toFixed(2)), 1, 3.5))}
                aria-label="Zoom out"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="text-xs font-semibold w-10 text-center tabular-nums">
                {Math.round(lbScale * 100)}%
              </span>
              <button
                type="button"
                onClick={() => setLbScale((s) => clamp(Number((s + 0.5).toFixed(2)), 1, 3.5))}
                aria-label="Zoom in"
                className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
              >
                <Plus className="w-4 h-4" />
              </button>
              {lbScale > 1 && (
                <button
                  type="button"
                  onClick={() => setLbScale(1)}
                  aria-label="Reset zoom"
                  className="w-9 h-9 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              )}
              <button
                type="button"
                onClick={() => setLightboxOpen(false)}
                aria-label="Close zoom view"
                className="w-9 h-9 rounded-full bg-white text-[#1e1f24] hover:bg-white/90 flex items-center justify-center ml-1"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Zoomable Full-Screen Area */}
          <div className="flex-1 min-h-0 flex items-center justify-center p-3 overflow-auto">
            <img
              src={hdUrl}
              alt={alt}
              draggable={false}
              style={{
                transform: `scale(${lbScale})`,
                transformOrigin: "center center",
                transition: "transform 180ms ease-out",
              }}
              className="max-h-full max-w-full object-contain rounded-[6px] bg-white p-2 will-change-transform"
            />
          </div>

          {/* Bottom Hint & Thumbnail Switcher */}
          <div className="px-4 py-3 flex flex-col items-center gap-2 shrink-0">
            {gallery.length > 1 && onChangeIndex && (
              <div className="flex items-center gap-2 overflow-x-auto no-scrollbar max-w-full">
                {gallery.map((url, idx) => (
                  <button
                    key={`${url}-${idx}`}
                    type="button"
                    onClick={() => {
                      onChangeIndex(idx);
                      setLbScale(1);
                    }}
                    className={`w-12 h-12 rounded-[6px] bg-white p-1 border-2 shrink-0 overflow-hidden ${
                      idx === activeIndex ? "border-[#75ba4b]" : "border-transparent opacity-60"
                    }`}
                  >
                    <img
                      src={optimizeImageUrl(url, { width: 160 })}
                      alt={`${alt} thumbnail ${idx + 1}`}
                      className="w-full h-full object-contain"
                    />
                  </button>
                ))}
              </div>
            )}
            <p className="text-[11px] text-white/60">
              Use + / − buttons to zoom HD photo • Tap × to close
            </p>
          </div>
        </div>
      )}
    </>
  );
}
