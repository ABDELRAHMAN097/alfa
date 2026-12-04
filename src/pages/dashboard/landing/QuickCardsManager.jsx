import { useState } from "react";
import { motion } from "framer-motion";
import { FiSave, FiRefreshCw, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import { useLandingContent } from "@/context/LandingContentContext";

function QuickCardsEditor({ qc, updateSection, resetSection, saving }) {
  const [formData, setFormData] = useState({
    booking: {
      title: { ar: qc.booking?.title?.ar || "احجز موعداً", en: qc.booking?.title?.en || "Book Appointment" },
      buttonText: { ar: qc.booking?.buttonText?.ar || "حجز موعد متاح", en: qc.booking?.buttonText?.en || "Book Available Appointment" },
      phonePlaceholder: { ar: qc.booking?.phonePlaceholder?.ar || "رقم التليفون", en: qc.booking?.phonePlaceholder?.en || "Phone Number" },
      emailPlaceholder: { ar: qc.booking?.emailPlaceholder?.ar || "الإيميل الإلكتروني", en: qc.booking?.emailPlaceholder?.en || "Email Address" },
    },
    branches: {
      title: { ar: qc.branches?.title?.ar || "فروعنا", en: qc.branches?.title?.en || "Our Branches" },
      buttonText: { ar: qc.branches?.buttonText?.ar || "اضغط هنا لمعرفة الفروع", en: qc.branches?.buttonText?.en || "Click to View Branches" },
    },
    contact: {
      title: { ar: qc.contact?.title?.ar || "اتصل بنا", en: qc.contact?.title?.en || "Contact Us" },
      desc1: { ar: qc.contact?.desc1?.ar || "تقدر تكلمنا على الخط الساخن طوال أيام الأسبوع", en: qc.contact?.desc1?.en || "Call our hotline 7 days a week" },
      desc2: { ar: qc.contact?.desc2?.ar || "من 10 صباحاً حتى 10 مساءً", en: qc.contact?.desc2?.en || "From 10:00 AM to 10:00 PM" },
      hotline: qc.contact?.hotline || "15662",
    },
  });

  const [feedback, setFeedback] = useState(null);

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await updateSection("quickCards", formData);
      setFeedback({ type: "success", msg: "تم حفظ كروت الهيرو السريعة بنجاح وتحديث الموقع فوراً!" });
    } catch (err) {
      setFeedback({ type: "error", msg: `فشل الحفظ: ${err.message}` });
    }
  };

  const handleReset = async () => {
    if (!confirm("هل تريد استعادة النصوص الافتراضية للكروت السريعة؟")) return;
    try {
      await resetSection("quickCards");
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
            <span>⚡</span>
            <span>إدارة الكروت السريعة (Quick Cards)</span>
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            التحكم الكامل في كروت الحجز والفروع ورقم الخط الساخن باللغتين العربية والإنجليزية.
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
        {/* Card 1: Booking */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span>📅</span>
              <span>1. كارت الحجز السريع (Booking Card)</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                عنوان الكارت (عربي)
              </label>
              <input
                type="text"
                value={formData.booking.title.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    booking: {
                      ...prev.booking,
                      title: { ...prev.booking.title, ar: e.target.value },
                    },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Booking Title (EN)
              </label>
              <input
                type="text"
                value={formData.booking.title.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    booking: {
                      ...prev.booking,
                      title: { ...prev.booking.title, en: e.target.value },
                    },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                نص زر الحجز (عربي)
              </label>
              <input
                type="text"
                value={formData.booking.buttonText.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    booking: {
                      ...prev.booking,
                      buttonText: { ...prev.booking.buttonText, ar: e.target.value },
                    },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Button Text (EN)
              </label>
              <input
                type="text"
                value={formData.booking.buttonText.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    booking: {
                      ...prev.booking,
                      buttonText: { ...prev.booking.buttonText, en: e.target.value },
                    },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Card 2: Branches */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span>📍</span>
              <span>2. كارت الفروع (Branches Card)</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                عنوان الكارت (عربي)
              </label>
              <input
                type="text"
                value={formData.branches.title.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    branches: {
                      ...prev.branches,
                      title: { ...prev.branches.title, ar: e.target.value },
                    },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Branches Title (EN)
              </label>
              <input
                type="text"
                value={formData.branches.title.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    branches: {
                      ...prev.branches,
                      title: { ...prev.branches.title, en: e.target.value },
                    },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                نص الزر (عربي)
              </label>
              <input
                type="text"
                value={formData.branches.buttonText.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    branches: {
                      ...prev.branches,
                      buttonText: { ...prev.branches.buttonText, ar: e.target.value },
                    },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Branches Button Text (EN)
              </label>
              <input
                type="text"
                value={formData.branches.buttonText.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    branches: {
                      ...prev.branches,
                      buttonText: { ...prev.branches.buttonText, en: e.target.value },
                    },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Card 3: Contact */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span>📞</span>
              <span>3. كارت الاتصال والخط الساخن (Contact Card)</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                رقم الخط الساخن (Hotline)
              </label>
              <input
                type="text"
                value={formData.contact.hotline}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    contact: { ...prev.contact, hotline: e.target.value },
                  }))
                }
                dir="ltr"
                className="w-full md:w-64 h-10 px-3 text-sm font-bold rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                العنوان (عربي)
              </label>
              <input
                type="text"
                value={formData.contact.title.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    contact: {
                      ...prev.contact,
                      title: { ...prev.contact.title, ar: e.target.value },
                    },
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
                value={formData.contact.title.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    contact: {
                      ...prev.contact,
                      title: { ...prev.contact.title, en: e.target.value },
                    },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                الوصف 1 (عربي)
              </label>
              <input
                type="text"
                value={formData.contact.desc1.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    contact: {
                      ...prev.contact,
                      desc1: { ...prev.contact.desc1, ar: e.target.value },
                    },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Description 1 (EN)
              </label>
              <input
                type="text"
                value={formData.contact.desc1.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    contact: {
                      ...prev.contact,
                      desc1: { ...prev.contact.desc1, en: e.target.value },
                    },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                الوصف 2 (أوقات العمل - عربي)
              </label>
              <input
                type="text"
                value={formData.contact.desc2.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    contact: {
                      ...prev.contact,
                      desc2: { ...prev.contact.desc2, ar: e.target.value },
                    },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Description 2 (Working Hours - EN)
              </label>
              <input
                type="text"
                value={formData.contact.desc2.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    contact: {
                      ...prev.contact,
                      desc2: { ...prev.contact.desc2, en: e.target.value },
                    },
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

export default function QuickCardsManager() {
  const { content, updateSection, resetSection, saving } = useLandingContent();
  const qc = content?.quickCards || {};
  return (
    <QuickCardsEditor
      key={JSON.stringify(qc)}
      qc={qc}
      updateSection={updateSection}
      resetSection={resetSection}
      saving={saving}
    />
  );
}
