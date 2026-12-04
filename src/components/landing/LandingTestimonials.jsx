import { useState } from "react";
import { motion } from "framer-motion";
import { useI18n } from "@/i18n/i18n/context";
import { useLandingContent } from "@/context/LandingContentContext";
import { normalizeTestimonialsSection } from "@/services/landingContentService";

export default function LandingTestimonials() {
  const { t, dir, locale = "ar" } = useI18n();
  const { testimonials: testimonialsData } = useLandingContent();
  const [activeIndex, setActiveIndex] = useState(0);

  const normalizedSection = normalizeTestimonialsSection(testimonialsData);
  const visibleItems = normalizedSection.items.filter(
    (item) => item.visible !== false
  );

  const testimonials = visibleItems.map((item, idx) => ({
    id: item.id || idx + 1,
    image: item.image || "/Client-1.png",
    name: item.name?.[locale] || item.name?.ar || "",
    text:
      item.text?.[locale] ||
      item.text?.ar ||
      item.review?.[locale] ||
      item.review?.ar ||
      "",
    rating: item.rating || 5,
  }));

  const safeActiveIndex =
    testimonials.length > 0 ? activeIndex % testimonials.length : 0;

  const sectionTitle =
    normalizedSection.title?.[locale] ||
    normalizedSection.title?.ar ||
    t("landing.testimonials.title") ||
    "تقييمات العملاء";

  const getOffset = (index) => {
    const total = testimonials.length;
    if (total <= 1) return 0;

    let offset = index - safeActiveIndex;
    const half = Math.floor(total / 2);

    if (offset > half) offset -= total;
    if (offset < -half) offset += total;

    return offset;
  };

  if (testimonials.length === 0) {
    return null;
  }

  return (
    <section className="w-full overflow-hidden bg-[#F5F5F5] dark:bg-[#111721] py-14 sm:py-16 lg:py-[65px] transition-colors duration-300">
      <div className="mx-auto w-full max-w-[1200px] px-4">
        {/* Section Title */}
        <motion.h2
          initial={{ opacity: 0, y: -20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
          className="mb-8 text-center text-3xl font-extrabold text-black dark:text-white sm:mb-9 sm:text-[34px]"
        >
          {sectionTitle}
        </motion.h2>

        {/* Testimonials Carousel */}
        <div className="relative mx-auto h-[300px] w-full max-w-[1100px]">
          {testimonials.map((item, index) => {
            const offset = getOffset(index);
            const isActive = offset === 0;

            return (
              <motion.div
                key={item.id}
                initial={false}
                animate={{
                  x: `calc(-50% + ${offset * 285}px)`,
                  y: "-50%",
                  scale: isActive ? 1 : 0.94,
                  opacity: isActive ? 1 : 0.65,
                }}
                transition={{
                  duration: 0.55,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="absolute left-1/2 top-1/2 cursor-pointer"
                style={{
                  width: isActive
                    ? "min(492px, calc(100vw - 40px))"
                    : "min(270px, calc(100vw - 40px))",
                  zIndex: isActive ? 10 : 2,
                  visibility: Math.abs(offset) > 1 ? "hidden" : "visible",
                  pointerEvents: Math.abs(offset) > 1 ? "none" : "auto",
                }}
                onClick={() => !isActive && setActiveIndex(index)}
              >
                {/* Outer Card */}
                <motion.div
                  whileHover={isActive ? { y: -4, scale: 1.01 } : {}}
                  transition={{ duration: 0.2 }}
                  className={`bg-white dark:bg-[#161e29] border border-transparent dark:border-gray-800/80 p-[14px] rounded-sm transition-all duration-300 ${
                    isActive
                      ? "shadow-lg dark:shadow-black/50"
                      : "shadow-none"
                  }`}
                >
                  {/* Inner Card */}
                  <div
                    className={`flex min-h-[241px] flex-col items-center justify-center border border-[#EEEEEE] dark:border-gray-800 px-4 py-5 text-center sm:px-6 rounded-xs ${
                      isActive
                        ? "bg-white dark:bg-[#161e29]"
                        : "bg-[#FAFAFA] dark:bg-[#131922]"
                    }`}
                    dir={dir}
                  >
                    {/* Client Image */}
                    <div className="mb-3 h-[64px] w-[64px] shrink-0 overflow-hidden rounded-full bg-gray-100 dark:bg-gray-700 shadow-[0_2px_8px_rgba(0,0,0,0.12)]">
                      <img
                        src={item.image}
                        alt={item.name}
                        loading="lazy"
                        className="h-full w-full object-cover"
                      />
                    </div>

                    {/* Review */}
                    <p className="mb-2 text-[14px] leading-[1.9] text-[#666666] dark:text-gray-300">
                      {item.text}
                    </p>

                    {/* Client Name */}
                    <h3 className="mt-1 text-base font-extrabold text-black dark:text-white">
                      {item.name}
                    </h3>
                  </div>
                </motion.div>
              </motion.div>
            );
          })}
        </div>

        {/* Navigation Dots */}
        <div
          className="mt-8 flex items-center justify-center gap-2.5 sm:mt-10"
          dir="ltr"
        >
          {testimonials.map((item, index) => {
            const isActive = index === safeActiveIndex;

            return (
              <motion.button
                key={item.id}
                type="button"
                whileHover={{ scale: 1.3 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setActiveIndex(index)}
                aria-label={`Testimonial ${index + 1}`}
                className={`h-[10px] w-[10px] rounded-full transition-colors duration-300 cursor-pointer ${
                  isActive
                    ? "bg-[#7FA127] dark:bg-[#bdd342] scale-115 shadow-xs"
                    : "bg-[#DCDCDC] dark:bg-gray-700 hover:bg-[#B8B8B8] dark:hover:bg-gray-600"
                }`}
              />
            );
          })}
        </div>
      </div>
    </section>
  );
}
