import { useState } from "react";
import { motion } from "framer-motion";
import { FiSave, FiRefreshCw, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import { useLandingContent } from "@/context/LandingContentContext";

function FooterInfoEditor({ fData, updateSection, resetSection, saving }) {
  const [formData, setFormData] = useState({
    contactTitle: { ar: fData.contactTitle?.ar || "تواصل معنا", en: fData.contactTitle?.en || "Contact Us" },
    hotline: fData.hotline || "15662",
    email: fData.email || "alfa-care@info.com",
    eventsTitle: { ar: fData.eventsTitle?.ar || "آخر الفعاليات", en: fData.eventsTitle?.en || "Latest Events" },
    event1: { ar: fData.event1?.ar || "تعاقد مع شركة SEHAONE", en: fData.event1?.en || "Contract with SEHAONE" },
    event1Date: { ar: fData.event1Date?.ar || "21 نوفمبر 2024", en: fData.event1Date?.en || "Nov 21, 2024" },
    event2: { ar: fData.event2?.ar || "تعاقد مع شركة RELIANCE HEALTH", en: fData.event2?.en || "Contract with RELIANCE HEALTH" },
    event2Date: { ar: fData.event2Date?.ar || "18 سبتمبر 2024", en: fData.event2Date?.en || "Sep 18, 2024" },
    copyright: {
      ar: fData.copyright?.ar || "Alfa Care © 2026. جميع الحقوق محفوظة.",
      en: fData.copyright?.en || "Alfa Care © 2026. All rights reserved.",
    },
  });

  const [feedback, setFeedback] = useState(null);

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await updateSection("footer", formData);
      setFeedback({ type: "success", msg: "تم حفظ معلومات الفوتر والتواصل بنجاح وتحديث الموقع فوراً!" });
    } catch (err) {
      setFeedback({ type: "error", msg: `فشل الحفظ: ${err.message}` });
    }
  };

  const handleReset = async () => {
    if (!confirm("هل تريد استعادة بيانات الفوتر الافتراضية؟")) return;
    try {
      await resetSection("footer");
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
            <span>📑</span>
            <span>إدارة معلومات الفوتر والتواصل (Footer Info)</span>
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            التحكم في بيانات التواصل والفعاليات وحقوق الملكية في أسفل صفحة الهبوط باللغتين العربية والإنجليزية.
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
        {/* Contact Column */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-border pb-3">
            بيانات التواصل (Contact Info)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                عنوان عمود التواصل (عربي)
              </label>
              <input
                type="text"
                value={formData.contactTitle.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    contactTitle: { ...prev.contactTitle, ar: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Contact Title (EN)
              </label>
              <input
                type="text"
                value={formData.contactTitle.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    contactTitle: { ...prev.contactTitle, en: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                الخط الساخن
              </label>
              <input
                type="text"
                value={formData.hotline}
                onChange={(e) => setFormData((prev) => ({ ...prev, hotline: e.target.value }))}
                dir="ltr"
                className="w-full h-10 px-3 text-sm font-bold rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                البريد الإلكتروني للدعم
              </label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData((prev) => ({ ...prev, email: e.target.value }))}
                dir="ltr"
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Events Column */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-border pb-3">
            آخر الفعاليات (Latest Events)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                عنوان عمود الفعاليات (عربي)
              </label>
              <input
                type="text"
                value={formData.eventsTitle.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    eventsTitle: { ...prev.eventsTitle, ar: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Events Title (EN)
              </label>
              <input
                type="text"
                value={formData.eventsTitle.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    eventsTitle: { ...prev.eventsTitle, en: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                الفعالية 1 (عربي)
              </label>
              <input
                type="text"
                value={formData.event1.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    event1: { ...prev.event1, ar: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Event 1 (EN)
              </label>
              <input
                type="text"
                value={formData.event1.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    event1: { ...prev.event1, en: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                تاريخ الفعالية 1 (عربي)
              </label>
              <input
                type="text"
                value={formData.event1Date.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    event1Date: { ...prev.event1Date, ar: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Event 1 Date (EN)
              </label>
              <input
                type="text"
                value={formData.event1Date.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    event1Date: { ...prev.event1Date, en: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                الفعالية 2 (عربي)
              </label>
              <input
                type="text"
                value={formData.event2.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    event2: { ...prev.event2, ar: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Event 2 (EN)
              </label>
              <input
                type="text"
                value={formData.event2.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    event2: { ...prev.event2, en: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                تاريخ الفعالية 2 (عربي)
              </label>
              <input
                type="text"
                value={formData.event2Date.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    event2Date: { ...prev.event2Date, ar: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Event 2 Date (EN)
              </label>
              <input
                type="text"
                value={formData.event2Date.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    event2Date: { ...prev.event2Date, en: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Copyright */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-border pb-3">
            حقوق الملكية والنشر (Copyright)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                نص الحقوق (عربي)
              </label>
              <input
                type="text"
                value={formData.copyright.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    copyright: { ...prev.copyright, ar: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Copyright Text (EN)
              </label>
              <input
                type="text"
                value={formData.copyright.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    copyright: { ...prev.copyright, en: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>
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

export default function FooterInfoManager() {
  const { content, updateSection, resetSection, saving } = useLandingContent();
  const fData = content?.footer || {};
  return (
    <FooterInfoEditor
      key={JSON.stringify(fData)}
      fData={fData}
      updateSection={updateSection}
      resetSection={resetSection}
      saving={saving}
    />
  );
}
