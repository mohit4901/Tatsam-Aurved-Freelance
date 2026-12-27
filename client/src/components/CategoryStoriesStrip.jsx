import { useStore } from "../context/StoreContext";
import { optimizeImageUrl } from "../utils/imageUrl";

const STORY_ITEMS = [
  {
    label: "Combos",
    slug: "combos",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1798367838/tatsam-ayurved/images/combos/luco-21-womens-wellness-combo-clean.jpg",
  },
  {
    label: "Bestsellers",
    slug: "bestseller",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797853/tatsam-ayurved/images/products/liv-pure-ds-syrup/primary.webp",
  },
  {
    label: "Liver Care",
    slug: "liver-care",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797853/tatsam-ayurved/images/products/liv-pure-ds-syrup/primary.webp",
  },
  {
    label: "Gut & Digestion",
    slug: "gut-and-digestion",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797845/tatsam-ayurved/images/products/gastro-syrup/primary.webp",
  },
  {
    label: "Skin Care",
    slug: "skin-and-allergy-care",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797841/tatsam-ayurved/images/products/allerzen-syrup/primary.webp",
  },
  {
    label: "Heart Care",
    slug: "heart-and-cardiovascular",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797861/tatsam-ayurved/images/products/relex-forte-syrup/primary.webp",
  },
  {
    label: "Vitality",
    slug: "immunity-and-vitality",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797857/tatsam-ayurved/images/products/purush-ratna-avleh/primary.webp",
  },
  {
    label: "Women's Care",
    slug: "womens-health",
    image:
      "https://res.cloudinary.com/aa5zio1k/image/upload/f_auto,q_auto/v1797797855/tatsam-ayurved/images/products/luco-21-syrup/primary.webp",
  },
];

export default function CategoryStoriesStrip() {
  const { route, navigate } = useStore();
  const activeCat = route?.search?.get("category") || "";
  const isBestseller = route?.search?.get("bestseller") === "true";

  const getHref = (slug) =>
    slug === "bestseller" ? "/shop?bestseller=true" : `/categories/${slug}`;

  const handleTap = (e, slug) => {
    if (!e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey) {
      e.preventDefault();
      navigate(getHref(slug));
    }
  };

  return (
    <nav aria-label="Shop by Category" className="w-full bg-white border-b border-[#efefef]">
      <div className="max-w-[1358px] mx-auto px-3 sm:px-4 lg:px-14 py-2.5 sm:py-3 flex items-start justify-start lg:justify-center gap-3.5 sm:gap-5 overflow-x-auto no-scrollbar">
        {STORY_ITEMS.map((item, idx) => {
          const isActive =
            (item.slug === "bestseller" && isBestseller) ||
            (item.slug !== "bestseller" && activeCat === item.slug) ||
            (route.pathname === "/" && idx === 0 && !activeCat);

          return (
            <a
              key={item.slug}
              href={getHref(item.slug)}
              onClick={(e) => handleTap(e, item.slug)}
              className={`group flex flex-col items-center shrink-0 w-[64px] sm:w-[76px] pb-1.5 border-b-2 transition-colors ${
                isActive ? "border-[#75ba4b]" : "border-transparent hover:border-[#75ba4b]/40"
              }`}
            >
              <div
                className={`w-12 h-12 sm:w-14 sm:h-14 rounded-full p-1 bg-[#f5faf0] border transition-transform duration-200 group-hover:scale-105 flex items-center justify-center overflow-hidden ${
                  isActive ? "border-[#75ba4b]" : "border-[#e2e7dd]"
                }`}
              >
                <img
                  src={optimizeImageUrl(item.image, { width: 160 })}
                  alt={`${item.label} category — Tatsam Ayurved`}
                  width={56}
                  height={56}
                  loading="eager"
                  decoding="async"
                  className="w-full h-full object-contain mix-blend-multiply"
                />
              </div>
              <span
                className={`mt-1 text-[11px] sm:text-xs leading-tight text-center line-clamp-2 ${
                  isActive ? "font-semibold text-[#1e1f24]" : "font-medium text-[#3b3d45]"
                }`}
              >
                {item.label}
              </span>
            </a>
          );
        })}
      </div>
    </nav>
  );
}
