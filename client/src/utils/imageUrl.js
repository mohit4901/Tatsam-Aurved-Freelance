/**
 * Optimizes image URLs:
 * - Local static assets (/images/*.webp) are already pre-compressed WebP.
 * - Cloudinary URLs receive automatic WebP/AVIF delivery (f_auto, q_auto) and width scaling.
 */
export function optimizeImageUrl(url, { width } = {}) {
  if (!url || typeof url !== "string") return "";
  if (url.startsWith("/")) return url;

  const marker = "/image/upload/";
  if (url.includes("res.cloudinary.com") && url.includes(marker)) {
    const idx = url.indexOf(marker);
    const prefix = url.slice(0, idx + marker.length);
    const rest = url.slice(idx + marker.length);
    if (rest.startsWith("f_auto,q_auto/")) {
      if (width && Number(width) > 0) {
        return `${prefix}f_auto,q_auto,w_${Math.round(Number(width))},c_limit/${rest.slice("f_auto,q_auto/".length)}`;
      }
      return url;
    }
    if (rest.startsWith("f_auto") || rest.startsWith("q_auto")) {
      return url;
    }
    const transforms = ["f_auto", "q_auto"];
    if (width && Number(width) > 0) {
      transforms.push(`w_${Math.round(Number(width))}`, "c_limit");
    }
    return `${prefix}${transforms.join(",")}/${rest}`;
  }
  return url;
}
