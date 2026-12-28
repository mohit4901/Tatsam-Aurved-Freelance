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

function ZoomableCanvas({
  src,
  alt,
  imgClassName = "",
  isLightbox = false,
  externalScale = null,
  onScaleChange,
  onOpenLightbox,
}) {
  const containerRef = useRef(null);
  const imgRef = useRef(null);
  const scaleRef = useRef(1);
  const offsetRef = useRef({ x: 0, y: 0 });
  const hoverOriginRef = useRef({ x: 50, y: 50 });
  const hoveringRef = useRef(false);
  const [zoomed, setZoomed] = useState(false);

  const applyTransform = (animate = false) => {
    const img = imgRef.current;
    const container = containerRef.current;
    if (!img) return;
    const s = scaleRef.current;
    const { x, y } = offsetRef.current;
    const hover = !isLightbox && hoveringRef.current && s <= 1.02;

    img.style.transition = animate ? "transform 180ms ease-out" : "none";
    if (s > 1.02) {
      img.style.transformOrigin = "center center";
      img.style.transform = `translate3d(${x}px, ${y}px, 0) scale(${s})`;
    } else if (hover) {
      img.style.transformOrigin = `${hoverOriginRef.current.x}% ${hoverOriginRef.current.y}%`;
      img.style.transform = "scale(1.9)";
    } else {
      img.style.transformOrigin = "center center";
      img.style.transform = "scale(1)";
    }

    if (container) {
      container.style.touchAction = s > 1.02 ? "none" : "pan-y";
    }
  };

  // Reset cleanly on image change
  useEffect(() => {
    scaleRef.current = 1;
    offsetRef.current = { x: 0, y: 0 };
    hoveringRef.current = false;
    setZoomed(false);
    applyTransform(false);
    if (onScaleChange) onScaleChange(1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [src]);

  // Sync external +/-/Reset button scale changes in Lightbox
  useEffect(() => {
    if (externalScale === null) return;
    const clamped = clamp(externalScale, 1, 3.5);
    scaleRef.current = clamped;
    if (clamped <= 1.02) {
      offsetRef.current = { x: 0, y: 0 };
      setZoomed(false);
    } else {
      setZoomed(true);
    }
    applyTransform(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [externalScale]);

  // Attach native non-passive touch & iOS gesture listeners ONCE (never detached mid-pinch!)
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    const g = {
      pinching: false,
      panning: false,
      startDist: 0,
      startScale: 1,
      startX: 0,
      startY: 0,
      startOx: 0,
      startOy: 0,
      lastTap: 0,
    };

    const clampOffset = (nx, ny, s) => {
      const rect = el.getBoundingClientRect();
      const maxX = ((s - 1) * rect.width) / 2;
      const maxY = ((s - 1) * rect.height) / 2;
      return { x: clamp(nx, -maxX, maxX), y: clamp(ny, -maxY, maxY) };
    };

    const onGesture = (e) => {
      e.preventDefault();
      e.stopPropagation();
    };

    const onTouchStart = (e) => {
      if (e.touches.length >= 2) {
        e.preventDefault();
        e.stopPropagation();
        g.pinching = true;
        g.panning = false;
        g.startDist = getDistance(e.touches[0], e.touches[1]);
        g.startScale = scaleRef.current;
        return;
      }

      if (e.touches.length === 1) {
        const now = Date.now();
        if (now - g.lastTap < 280) {
          e.preventDefault();
          e.stopPropagation();
          g.lastTap = 0;
          if (scaleRef.current > 1.05) {
            scaleRef.current = 1;
            offsetRef.current = { x: 0, y: 0 };
            setZoomed(false);
            if (onScaleChange) onScaleChange(1);
          } else {
            const rect = el.getBoundingClientRect();
            const tapX = e.touches[0].clientX - rect.left - rect.width / 2;
            const tapY = e.touches[0].clientY - rect.top - rect.height / 2;
            const nextScale = 2.25;
            scaleRef.current = nextScale;
            offsetRef.current = clampOffset(-tapX * 0.75, -tapY * 0.75, nextScale);
            setZoomed(true);
            if (onScaleChange) onScaleChange(nextScale);
          }
          applyTransform(true);
          return;
        }
        g.lastTap = now;

        if (scaleRef.current > 1.05) {
          g.panning = true;
          g.startX = e.touches[0].clientX;
          g.startY = e.touches[0].clientY;
          g.startOx = offsetRef.current.x;
          g.startOy = offsetRef.current.y;
        }
      }
    };

    const onTouchMove = (e) => {
      if (g.pinching || e.touches.length >= 2) {
        e.preventDefault();
        e.stopPropagation();
        if (e.touches.length >= 2) {
          const dist = getDistance(e.touches[0], e.touches[1]);
          if (g.startDist <= 0) {
            g.startDist = dist;
            g.startScale = scaleRef.current;
          }
          const nextScale = clamp((dist / Math.max(1, g.startDist)) * g.startScale, 1, 3.5);
          scaleRef.current = nextScale;
          if (nextScale <= 1.02) {
            offsetRef.current = { x: 0, y: 0 };
          } else {
            offsetRef.current = clampOffset(offsetRef.current.x, offsetRef.current.y, nextScale);
          }
          applyTransform(false);
        }
        return;
      }

      if (g.panning && e.touches.length === 1 && scaleRef.current > 1.05) {
        e.preventDefault();
        e.stopPropagation();
        const nx = g.startOx + (e.touches[0].clientX - g.startX);
        const ny = g.startOy + (e.touches[0].clientY - g.startY);
        offsetRef.current = clampOffset(nx, ny, scaleRef.current);
        applyTransform(false);
      }
    };

    const onTouchEnd = (e) => {
      if (e.touches.length < 2) {
        g.pinching = false;
        g.startDist = 0;
      }
      if (e.touches.length === 0) {
        g.panning = false;
        if (scaleRef.current < 1.06) {
          scaleRef.current = 1;
          offsetRef.current = { x: 0, y: 0 };
          setZoomed(false);
          applyTransform(true);
        } else {
          setZoomed(true);
        }
        if (onScaleChange) onScaleChange(Number(scaleRef.current.toFixed(2)));
      }
    };

    el.addEventListener("gesturestart", onGesture, { passive: false });
    el.addEventListener("gesturechange", onGesture, { passive: false });
    el.addEventListener("gestureend", onGesture, { passive: false });
    el.addEventListener("touchstart", onTouchStart, { passive: false });
    el.addEventListener("touchmove", onTouchMove, { passive: false });
    el.addEventListener("touchend", onTouchEnd);
    el.addEventListener("touchcancel", onTouchEnd);

    return () => {
      el.removeEventListener("gesturestart", onGesture);
      el.removeEventListener("gesturechange", onGesture);
      el.removeEventListener("gestureend", onGesture);
      el.removeEventListener("touchstart", onTouchStart);
      el.removeEventListener("touchmove", onTouchMove);
      el.removeEventListener("touchend", onTouchEnd);
      el.removeEventListener("touchcancel", onTouchEnd);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleMouseMove = (e) => {
    if (isLightbox || scaleRef.current > 1.05 || !hoveringRef.current) return;
    const rect = containerRef.current?.getBoundingClientRect();
    if (!rect) return;
    hoverOriginRef.current = {
      x: clamp(((e.clientX - rect.left) / rect.width) * 100, 0, 100),
      y: clamp(((e.clientY - rect.top) / rect.height) * 100, 0, 100),
    };
    applyTransform(false);
  };

  return (
    <div
      ref={containerRef}
      onMouseEnter={() => {
        if (!isLightbox && window.matchMedia("(pointer: fine)").matches) {
          hoveringRef.current = true;
          applyTransform(true);
        }
      }}
      onMouseLeave={() => {
        hoveringRef.current = false;
        applyTransform(true);
      }}
      onMouseMove={handleMouseMove}
      onClick={() => {
        if (!isLightbox && !zoomed && scaleRef.current <= 1.05 && onOpenLightbox) {
          onOpenLightbox();
        }
      }}
      style={{ touchAction: zoomed ? "none" : "pan-y" }}
      className={`w-full h-full flex items-center justify-center overflow-hidden select-none ${
        !isLightbox ? "cursor-zoom-in" : ""
      }`}
    >
      <img
        ref={imgRef}
        src={src}
        alt={alt}
        draggable={false}
        decoding="async"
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
  const hdUrl = optimizeImageUrl(activeUrl, { width: 2048, quality: "auto:best" });

  return (
    <>
      <div className="aspect-square w-full rounded-[8px] bg-[#f8faf6] border border-[#efefef] flex items-center justify-center p-5 md:p-9 overflow-hidden relative">
        {topLeftSlot}
        {topRightSlot}

        <ZoomableCanvas
          key={`inline-${activeUrl}`}
          src={optimizeImageUrl(activeUrl, { width: 1200, quality: "auto:best" })}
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
          style={{ touchAction: "none" }}
          className="fixed inset-0 z-[100] bg-black/94 flex flex-col overscroll-none"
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

          {/* Pinch / Double-Tap Zoomable Full-Screen HD Area */}
          <div className="flex-1 min-h-0 flex items-center justify-center p-3 overflow-hidden">
            <ZoomableCanvas
              key={`lb-${activeUrl}`}
              src={hdUrl}
              alt={alt}
              isLightbox
              externalScale={lbScale}
              onScaleChange={setLbScale}
              imgClassName="rounded-[6px] bg-white p-2"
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
              Pinch or double-tap photo to zoom • Tap × to close
            </p>
          </div>
        </div>
      )}
    </>
  );
}
