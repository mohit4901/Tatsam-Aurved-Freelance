/**
 * Optimizes image URLs:
 * - Local static assets (/images/*.webp) are already pre-compressed WebP.
 * - Cloudinary URLs receive automatic WebP/AVIF delivery (f_auto, q_auto) and width scaling.
 * - Optional `quality` (e.g. "auto:best" for PDP / Zoom Lightbox) keeps zoomed text razor-sharp
 *   while grid cards remain lightweight (q_auto, w_640).
 */
export function optimizeImageUrl(url, { width, quality } = {}) {
  if (!url || typeof url !== "string") return "";
  if (url.startsWith("/")) return url;

  const marker = "/image/upload/";
  if (url.includes("res.cloudinary.com") && url.includes(marker)) {
    const idx = url.indexOf(marker);
    const prefix = url.slice(0, idx + marker.length);
    const rest = url.slice(idx + marker.length);

    let stripped = rest;
    if (rest.startsWith("f_auto,q_auto:best/")) {
      // Preserve explicit best quality when no smaller override requested
      if (!quality) {
        if (width && Number(width) > 0) {
          return `${prefix}f_auto,q_auto:best,w_${Math.round(Number(width))},c_limit/${rest.slice("f_auto,q_auto:best/".length)}`;
        }
        return url;
      }
      stripped = rest.slice("f_auto,q_auto:best/".length);
    } else if (rest.startsWith("f_auto,q_auto/")) {
      stripped = rest.slice("f_auto,q_auto/".length);
    } else if (rest.startsWith("f_auto") || rest.startsWith("q_auto")) {
      return url;
    }

    const qToken = quality ? `q_${quality}` : "q_auto";
    const transforms = ["f_auto", qToken];
    if (width && Number(width) > 0) {
      transforms.push(`w_${Math.round(Number(width))}`, "c_limit");
    }
    return `${prefix}${transforms.join(",")}/${stripped}`;
  }
  return url;
}
