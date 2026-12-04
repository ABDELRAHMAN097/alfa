import { useState } from "react";
import { motion } from "framer-motion";
import {
  FiSave,
  FiRefreshCw,
  FiPlus,
  FiTrash2,
  FiUploadCloud,
  FiCheckCircle,
  FiAlertCircle,
  FiStar,
  FiEye,
  FiEyeOff,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { useLandingContent } from "@/context/LandingContentContext";
import { replaceImage } from "@/services/cloudinaryApi";
import {
  normalizeTestimonialItem,
  normalizeTestimonialsSection,
} from "@/services/landingContentService";

const MAX_TESTIMONIALS_IMAGES = 20;

function TestimonialsEditorForm({
  initialSection,
  saving,
  onSave,
  onReset,
}) {
  const [formData, setFormData] = useState(() =>
    normalizeTestimonialsSection(initialSection)
  );
  const [uploadingIndex, setUploadingIndex] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const items = Array.isArray(formData.items) ? formData.items : [];
  const currentCount = items.length;
  const isAtLimit = currentCount >= MAX_TESTIMONIALS_IMAGES;

  // Handle Cloudinary Image Replacement for a client
  const handleClientImageReplace = async (index, file) => {
    if (!file) return;
    const targetItem = items[index];
    if (!targetItem) return;

    setUploadingIndex(index);
    setFeedback(null);

    try {
      const result = await replaceImage(file, targetItem.publicId);
      setFormData((prev) => {
        const updatedItems = [...prev.items];
        updatedItems[index] = normalizeTestimonialItem(
          {
            ...updatedItems[index],
            image: result.url,
            publicId: result.publicId,
          },
          index
        );
        return { ...prev, items: updatedItems };
      });
      setFeedback({
        type: "success",
        msg: `تم استبدال صورة العميل (${targetItem.name?.ar || ""}) بنجاح! اضغط حفظ لتأكيد التغييرات في قاعدة البيانات.`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        msg: `فشل استبدال صورة العميل: ${err.message}`,
      });
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleItemTextChange = (index, field, lang, value) => {
    setFormData((prev) => {
      const updated = [...prev.items];
      const current = normalizeTestimonialItem(updated[index], index);

      if (field === "text" || field === "review") {
        const updatedText = {
          ...(current.text || { ar: "", en: "" }),
          [lang]: value,
        };
        updated[index] = {
          ...current,
          text: updatedText,
          review: updatedText,
        };
      } else if (lang) {
        updated[index] = {
          ...current,
          [field]: {
            ...(current[field] || { ar: "", en: "" }),
            [lang]: value,
          },
        };
      } else {
        updated[index] = {
          ...current,
          [field]: value,
        };
      }

      return { ...prev, items: updated };
    });
  };

  const handleToggleVisibility = (index) => {
    setFormData((prev) => {
      const updated = [...prev.items];
      const current = normalizeTestimonialItem(updated[index], index);
      updated[index] = {
        ...current,
        visible: !current.visible,
      };
      return { ...prev, items: updated };
    });
  };

  const handleAddItem = () => {
    if (isAtLimit) {
      const msg = `عذراً، وصلت للحد الأقصى المسموح (${MAX_TESTIMONIALS_IMAGES} صورة). لا يمكن إضافة المزيد وفقاً للشروط.`;
      setFeedback({ type: "error", msg });
      toast.warning(msg);
      return;
    }

    const newItem = normalizeTestimonialItem(
      {
        id: "testimonial_" + Date.now(),
        name: { ar: "عميل جديد", en: "New Client" },
        text: {
          ar: "تجربة ممتازة في ألفا كير، تعافيت بفضل الله ثم خبرة الأطباء والاهتمام الكبير.",
          en: "Great experience at Alfa Care, recovered thanks to the doctors' expertise and great care.",
        },
        rating: 5,
        visible: true,
        image:
          "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&w=400&q=80",
        publicId: "",
      },
      items.length
    );

    setFormData((prev) => ({
      ...prev,
      items: [newItem, ...prev.items],
    }));
  };

  const handleRemoveItem = (index) => {
    if (!window.confirm("هل أنت متأكد من حذف هذا الرأي؟")) return;
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      const normalizedPayload = normalizeTestimonialsSection(formData);
      await onSave(normalizedPayload);
      const msg = "تم حفظ آراء وتقييمات العملاء بنجاح وتحديث الموقع فوراً!";
      setFeedback({ type: "success", msg });
      toast.success(msg);
    } catch (err) {
      const msg = `فشل الحفظ في قاعدة البيانات: ${err?.message || "غير مصرح لك أو حدث خطأ"}`;
      setFeedback({ type: "error", msg });
      toast.error(msg);
    }
  };

  const handleReset = async () => {
    if (!window.confirm("هل تريد استعادة الآراء الافتراضية؟")) return;
    setFeedback(null);
    try {
      await onReset();
      const msg = "تمت استعادة الآراء الافتراضية بنجاح!";
      setFeedback({ type: "success", msg });
      toast.success(msg);
    } catch (err) {
      const msg = `فشلت الاستعادة: ${err?.message || "حدث خطأ"}`;
      setFeedback({ type: "error", msg });
      toast.error(msg);
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
            <span>⭐</span>
            <span>إدارة آراء العملاء (Landing Testimonials)</span>
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            التحكم في صور وتجارب العملاء وإظهارها أو إخفائها مع تفعيل الحد الأقصى الصارم (20 صورة فقط).
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            disabled={saving}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition cursor-pointer disabled:opacity-50"
          >
            <FiRefreshCw />
            <span>استعادة الافتراضي</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving || uploadingIndex !== null}
            className="flex items-center gap-1.5 px-5 py-2 text-sm font-bold text-white bg-[var(--alfa-green,#88a531)] hover:bg-[var(--alfa-green-hover,#769226)] rounded-lg shadow-sm transition disabled:opacity-50 cursor-pointer"
          >
            <FiSave />
            <span>{saving ? "جاري الحفظ..." : "حفظ التعديلات"}</span>
          </button>
        </div>
      </div>

      {/* 20 Images Strict Limit Counter Card */}
      <div className="bg-card border border-border rounded-2xl p-5 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-sm font-bold text-gray-900 dark:text-white">
              عداد الصور المسموح بها (Image Limit Counter):
            </span>
            <span
              className={`text-sm font-black px-2.5 py-0.5 rounded-full ${
                isAtLimit
                  ? "bg-red-100 dark:bg-red-900/40 text-red-700 dark:text-red-300 border border-red-300"
                  : "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 border border-emerald-300"
              }`}
            >
              {currentCount} / {MAX_TESTIMONIALS_IMAGES} صور
            </span>
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
            {isAtLimit
              ? "⚠️ تم الوصول للحد الأقصى (20 صورة). لن تتمكن من إضافة صور جديدة إلا بعد حذف أخرى."
              : `يمكنك إضافة حتى ${MAX_TESTIMONIALS_IMAGES - currentCount} صورة أخرى قبل بلوغ الحد الأقصى.`}
          </p>
        </div>

        {/* Visual Progress Bar */}
        <div className="w-full sm:w-48 bg-gray-200 dark:bg-gray-800 h-3 rounded-full overflow-hidden">
          <div
            className={`h-full transition-all duration-300 ${
              isAtLimit ? "bg-red-500" : "bg-[var(--alfa-green,#88a531)]"
            }`}
            style={{
              width: `${Math.min(100, (currentCount / MAX_TESTIMONIALS_IMAGES) * 100)}%`,
            }}
          />
        </div>
      </div>

      {feedback && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className={`p-4 rounded-xl flex items-center gap-3 text-sm font-semibold border ${
            feedback.type === "success"
              ? "bg-emerald-50 dark:bg-emerald-950/40 text-emerald-800 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800"
              : "bg-red-50 dark:bg-red-950/40 text-red-800 dark:text-red-300 border-red-200 dark:border-red-800"
          }`}
        >
          {feedback.type === "success" ? (
            <FiCheckCircle className="text-lg shrink-0" />
          ) : (
            <FiAlertCircle className="text-lg shrink-0" />
          )}
          <span>{feedback.msg}</span>
        </motion.div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Section Title */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-border pb-3">
            عنوان القسم (Section Title)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                عنوان القسم (عربي)
              </label>
              <input
                type="text"
                value={formData.title?.ar || ""}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    title: { ...(prev.title || {}), ar: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Section Title (EN)
              </label>
              <input
                type="text"
                value={formData.title?.en || ""}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    title: { ...(prev.title || {}), en: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Testimonials List */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              قائمة آراء العملاء ({currentCount} / {MAX_TESTIMONIALS_IMAGES})
            </h2>

            <button
              type="button"
              onClick={handleAddItem}
              disabled={isAtLimit}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[var(--alfa-green,#88a531)] hover:bg-[var(--alfa-green-hover,#769226)] rounded-lg transition disabled:opacity-50 disabled:cursor-not-allowed cursor-pointer"
            >
              <FiPlus />
              <span>{isAtLimit ? "الحد الأقصى 20 مكتمل" : "إضافة رأي عميل"}</span>
            </button>
          </div>

          <div className="space-y-6">
            {items.map((rawItem, idx) => {
              const item = normalizeTestimonialItem(rawItem, idx);
              const isVisible = item.visible !== false;

              return (
                <div
                  key={item.id || idx}
                  className={`p-4 rounded-xl border space-y-4 transition ${
                    isVisible
                      ? "bg-gray-50/70 dark:bg-[#121822]/60 border-gray-200/80 dark:border-gray-800"
                      : "bg-gray-100/80 dark:bg-gray-900/40 border-dashed border-gray-300 dark:border-gray-700 opacity-75"
                  }`}
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-3 flex-wrap">
                      <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                        عميل #{idx + 1}
                      </span>

                      {/* Rating Stars Control */}
                      <div className="flex items-center gap-0.5 text-amber-400 text-xs">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <button
                            key={star}
                            type="button"
                            onClick={() =>
                              handleItemTextChange(idx, "rating", null, star)
                            }
                            className="cursor-pointer p-0.5"
                            title={`${star} / 5`}
                          >
                            <FiStar
                              className={
                                star <= item.rating
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-gray-400"
                              }
                            />
                          </button>
                        ))}
                      </div>

                      {/* Active / Hidden Toggle */}
                      <button
                        type="button"
                        onClick={() => handleToggleVisibility(idx)}
                        className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold transition cursor-pointer ${
                          isVisible
                            ? "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30"
                            : "bg-gray-500/15 text-gray-600 dark:text-gray-300 border border-gray-400/40"
                        }`}
                      >
                        {isVisible ? <FiEye /> : <FiEyeOff />}
                        <span>{isVisible ? "مفعّل بالموقع" : "مخفي"}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveItem(idx)}
                      className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition cursor-pointer"
                      title="حذف الرأي"
                    >
                      <FiTrash2 className="text-sm" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-[130px_1fr] gap-4 items-center">
                    {/* Client Photo & Replacement */}
                    <div className="flex flex-col items-center gap-2">
                      <div className="w-24 h-24 rounded-full overflow-hidden bg-gray-200 dark:bg-gray-800 border-2 border-[var(--alfa-green,#88a531)] relative">
                        <img
                          src={item.image || "/Client-1.png"}
                          alt={item.name?.ar || ""}
                          className="w-full h-full object-cover"
                        />
                        {uploadingIndex === idx && (
                          <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center text-white text-[9px] gap-1 px-1 text-center">
                            <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                            <span>جاري الاستبدال...</span>
                          </div>
                        )}
                      </div>

                      <label className="text-[11px] font-bold text-white bg-gray-900 dark:bg-white dark:text-gray-900 px-2.5 py-1 rounded-md cursor-pointer hover:opacity-90 transition flex items-center gap-1 shadow-xs">
                        <FiUploadCloud />
                        <span>استبدال الصورة</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) =>
                            handleClientImageReplace(idx, e.target.files?.[0])
                          }
                          disabled={uploadingIndex === idx}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {/* Client Details */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                          اسم العميل (عربي)
                        </label>
                        <input
                          type="text"
                          value={item.name?.ar || ""}
                          onChange={(e) =>
                            handleItemTextChange(idx, "name", "ar", e.target.value)
                          }
                          className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                          Client Name (EN)
                        </label>
                        <input
                          type="text"
                          value={item.name?.en || ""}
                          onChange={(e) =>
                            handleItemTextChange(idx, "name", "en", e.target.value)
                          }
                          className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                          نص الرأي (عربي)
                        </label>
                        <textarea
                          rows={2}
                          value={item.text?.ar ?? item.review?.ar ?? ""}
                          onChange={(e) =>
                            handleItemTextChange(idx, "text", "ar", e.target.value)
                          }
                          className="w-full p-2 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none resize-none"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                          Review Text (EN)
                        </label>
                        <textarea
                          rows={2}
                          value={item.text?.en ?? item.review?.en ?? ""}
                          onChange={(e) =>
                            handleItemTextChange(idx, "text", "en", e.target.value)
                          }
                          className="w-full p-2 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none resize-none"
                        />
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving || uploadingIndex !== null}
            className="flex items-center gap-2 px-8 py-3 text-sm font-bold text-white bg-[var(--alfa-green,#88a531)] hover:bg-[var(--alfa-green-hover,#769226)] rounded-xl shadow-md transition disabled:opacity-50 cursor-pointer"
          >
            <FiSave className="text-lg" />
            <span>{saving ? "جاري الحفظ..." : "حفظ التعديلات"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}

export default function TestimonialsManager() {
  const { content, loading, saving, updateSection, resetSection } =
    useLandingContent();

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <span className="w-9 h-9 border-3 border-[#88a531] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-gray-500 dark:text-gray-300">
            جاري تحميل آراء العملاء...
          </p>
        </div>
      </div>
    );
  }

  const syncKey = JSON.stringify(content?.testimonials || {});

  return (
    <TestimonialsEditorForm
      key={syncKey}
      initialSection={content?.testimonials}
      saving={saving}
      onSave={(payload) => updateSection("testimonials", payload)}
      onReset={() => resetSection("testimonials")}
    />
  );
}
