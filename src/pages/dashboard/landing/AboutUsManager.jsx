import { useState } from "react";
import { motion } from "framer-motion";
import { FiSave, FiRefreshCw, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import { useLandingContent } from "@/context/LandingContentContext";

function AboutUsEditor({ about, updateSection, resetSection, saving }) {
  const [formData, setFormData] = useState({
    title: { ar: about.title?.ar || "إحنا مين؟", en: about.title?.en || "Who Are We?" },
    highlight: { ar: about.highlight?.ar || "ألفا كير 15 سنة في مصر !", en: about.highlight?.en || "Alfa Care 15 Years in Egypt!" },
    desc1: {
      ar: about.desc1?.ar || "أقوى خبراء العلاج الطبيعي معاكم بقالنا 15 سنة في 25 فرع في مصر عشان نقضي على الألم.",
      en: about.desc1?.en || "The strongest physical therapy experts with you for 15 years across 25 branches in Egypt to eliminate pain.",
    },
    desc2: {
      ar: about.desc2?.ar || "من أول مرحلة الكشف وخبراء ألفا كير بيحددولك خطة العلاج على حسب حالتك والعلاج ده بيتضمن أحدث الأجهزة وأقوى التمرينات والعلاج اليدوي على يد أفضل المتخصصين في مصر.",
      en: about.desc2?.en || "From the initial examination stage, Alfa Care experts determine your treatment plan tailored to your condition, using the latest devices, intensive exercises, and manual therapy by top specialists.",
    },
    features: about.features || [],
  });

  const [feedback, setFeedback] = useState(null);

  const handleFeatureChange = (index, field, lang, value) => {
    setFormData((prev) => {
      const updatedFeatures = [...prev.features];
      updatedFeatures[index] = {
        ...updatedFeatures[index],
        [field]: {
          ...updatedFeatures[index][field],
          [lang]: value,
        },
      };
      return { ...prev, features: updatedFeatures };
    });
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await updateSection("aboutUs", formData);
      setFeedback({ type: "success", msg: "تم حفظ معلومات (عن المركز) بنجاح وتحديث الموقع فوراً!" });
    } catch (err) {
      setFeedback({ type: "error", msg: `فشل الحفظ: ${err.message}` });
    }
  };

  const handleReset = async () => {
    if (!confirm("هل تريد استعادة النصوص الافتراضية لقسم عن المركز؟")) return;
    try {
      await resetSection("aboutUs");
      setFeedback({ type: "success", msg: "تمت استعادة الإعدادات الافتراضية بنجاح!" });
    } catch (err) {
      setFeedback({ type: "error", msg: `فشلت الاستعادة: ${err.message}` });
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
            <span>ℹ️</span>
            <span>إدارة قسم (عن المركز - About Us)</span>
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            التحكم الكامل في نصوص التعريف بالمركز ومزايا الخدمة باللغتين العربية والإنجليزية.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleReset}
            className="flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-800 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition"
          >
            <FiRefreshCw />
            <span>استعادة الافتراضي</span>
          </button>

          <button
            type="button"
            onClick={handleSave}
            disabled={saving}
            className="flex items-center gap-1.5 px-5 py-2 text-sm font-bold text-white bg-[var(--alfa-green,#88a531)] hover:bg-[var(--alfa-green-hover,#769226)] rounded-lg shadow-sm transition disabled:opacity-50 cursor-pointer"
          >
            <FiSave />
            <span>{saving ? "جاري الحفظ..." : "حفظ التعديلات"}</span>
          </button>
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
          {feedback.type === "success" ? <FiCheckCircle className="text-lg shrink-0" /> : <FiAlertCircle className="text-lg shrink-0" />}
          <span>{feedback.msg}</span>
        </motion.div>
      )}

      <form onSubmit={handleSave} className="space-y-6">
        {/* Main Titles */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-border pb-3">
            العناوين الرئيسية (Main Titles)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                العنوان الصغير (عربي)
              </label>
              <input
                type="text"
                value={formData.title.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    title: { ...prev.title, ar: e.target.value },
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
                value={formData.title.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    title: { ...prev.title, en: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                العنوان البارز (عربي)
              </label>
              <input
                type="text"
                value={formData.highlight.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    highlight: { ...prev.highlight, ar: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Highlight Title (EN)
              </label>
              <input
                type="text"
                value={formData.highlight.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    highlight: { ...prev.highlight, en: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Paragraphs */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-border pb-3">
            الفقرات التوضيحية (Descriptions)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                الفقرة الأولى (عربي)
              </label>
              <textarea
                rows={3}
                value={formData.desc1.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    desc1: { ...prev.desc1, ar: e.target.value },
                  }))
                }
                className="w-full p-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Description 1 (EN)
              </label>
              <textarea
                rows={3}
                value={formData.desc1.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    desc1: { ...prev.desc1, en: e.target.value },
                  }))
                }
                className="w-full p-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                الفقرة الثانية (عربي)
              </label>
              <textarea
                rows={3}
                value={formData.desc2.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    desc2: { ...prev.desc2, ar: e.target.value },
                  }))
                }
                className="w-full p-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Description 2 (EN)
              </label>
              <textarea
                rows={3}
                value={formData.desc2.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    desc2: { ...prev.desc2, en: e.target.value },
                  }))
                }
                className="w-full p-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none resize-none"
              />
            </div>
          </div>
        </div>

        {/* 4 Feature Items */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-6">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-border pb-3">
            الميزات الأربعة (4 Core Features)
          </h2>

          <div className="space-y-6">
            {formData.features.map((feat, idx) => (
              <div
                key={feat.id || idx}
                className="p-4 rounded-xl bg-gray-50/70 dark:bg-[#121822]/60 border border-gray-200/80 dark:border-gray-800 space-y-3"
              >
                <div className="flex items-center justify-between text-xs font-bold text-[var(--alfa-green,#88a531)]">
                  <span>الميزة #{idx + 1} ({feat.id})</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      العنوان (عربي)
                    </label>
                    <input
                      type="text"
                      value={feat.title.ar}
                      onChange={(e) => handleFeatureChange(idx, "title", "ar", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      Title (EN)
                    </label>
                    <input
                      type="text"
                      value={feat.title.en}
                      onChange={(e) => handleFeatureChange(idx, "title", "en", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      الوصف (عربي)
                    </label>
                    <input
                      type="text"
                      value={feat.desc.ar}
                      onChange={(e) => handleFeatureChange(idx, "desc", "ar", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      Description (EN)
                    </label>
                    <input
                      type="text"
                      value={feat.desc.en}
                      onChange={(e) => handleFeatureChange(idx, "desc", "en", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving}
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

export default function AboutUsManager() {
  const { content, updateSection, resetSection, saving } = useLandingContent();
  const about = content?.aboutUs || {};
  return (
    <AboutUsEditor
      key={JSON.stringify(about)}
      about={about}
      updateSection={updateSection}
      resetSection={resetSection}
      saving={saving}
    />
  );
}
