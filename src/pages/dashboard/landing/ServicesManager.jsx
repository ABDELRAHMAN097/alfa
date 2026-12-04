import { useState } from "react";
import { motion } from "framer-motion";
import { FiSave, FiRefreshCw, FiPlus, FiTrash2, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import { useLandingContent } from "@/context/LandingContentContext";

function ServicesEditor({ services, updateSection, resetSection, saving }) {
  const [formData, setFormData] = useState({
    title: { ar: services.title?.ar || "خدماتنا", en: services.title?.en || "Our Services" },
    allServicesText: { ar: services.allServicesText?.ar || "كل الخدمات", en: services.allServicesText?.en || "All Services" },
    items: services.items || [],
  });

  const [feedback, setFeedback] = useState(null);

  const handleItemChange = (index, field, lang, value) => {
    setFormData((prev) => {
      const updated = [...prev.items];
      updated[index] = {
        ...updated[index],
        [field]: {
          ...updated[index][field],
          [lang]: value,
        },
      };
      return { ...prev, items: updated };
    });
  };

  const handleAddItem = () => {
    const newItem = {
      id: "service_" + Date.now(),
      title: { ar: "خدمة علاج طبيعي جديدة", en: "New Physical Therapy Service" },
      desc: { ar: "تفاصيل ووصف الخدمة الطبية المتخصصة المقدمة من خبراء المركز.", en: "Details and description of the specialized physical therapy service." },
    };
    setFormData((prev) => ({
      ...prev,
      items: [newItem, ...prev.items],
    }));
  };

  const handleRemoveItem = (index) => {
    if (!confirm("هل أنت متأكد من حذف هذه الخدمة؟")) return;
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await updateSection("services", formData);
      setFeedback({ type: "success", msg: "تم حفظ خدمات المركز بنجاح وتحديث الموقع فوراً!" });
    } catch (err) {
      setFeedback({ type: "error", msg: `فشل الحفظ: ${err.message}` });
    }
  };

  const handleReset = async () => {
    if (!confirm("هل تريد استعادة الخدمات الافتراضية؟")) return;
    try {
      await resetSection("services");
      setFeedback({ type: "success", msg: "تمت استعادة الخدمات الافتراضية بنجاح!" });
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
            <span>🩺</span>
            <span>إدارة قسم (خدماتنا - Services)</span>
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            إضافة وتعديل وحذف خدمات العلاج الطبيعي المقدمة باللغتين العربية والإنجليزية.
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
        {/* Header Texts */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-border pb-3">
            عناوين القسم (Section Headers)
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                عنوان القسم (عربي)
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
                نص زر جميع الخدمات (عربي)
              </label>
              <input
                type="text"
                value={formData.allServicesText.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    allServicesText: { ...prev.allServicesText, ar: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                All Services Button (EN)
              </label>
              <input
                type="text"
                value={formData.allServicesText.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    allServicesText: { ...prev.allServicesText, en: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Services List */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              قائمة الخدمات ({formData.items.length})
            </h2>

            <button
              type="button"
              onClick={handleAddItem}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[var(--alfa-green,#88a531)] hover:bg-[var(--alfa-green-hover,#769226)] rounded-lg transition"
            >
              <FiPlus />
              <span>إضافة خدمة جديدة</span>
            </button>
          </div>

          <div className="space-y-4">
            {formData.items.map((item, idx) => (
              <div
                key={item.id || idx}
                className="p-4 rounded-xl bg-gray-50/70 dark:bg-[#121822]/60 border border-gray-200/80 dark:border-gray-800 space-y-3 relative group"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                    خدمة #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveItem(idx)}
                    className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition"
                    title="حذف الخدمة"
                  >
                    <FiTrash2 className="text-sm" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      اسم الخدمة (عربي)
                    </label>
                    <input
                      type="text"
                      value={item.title.ar}
                      onChange={(e) => handleItemChange(idx, "title", "ar", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      Service Title (EN)
                    </label>
                    <input
                      type="text"
                      value={item.title.en}
                      onChange={(e) => handleItemChange(idx, "title", "en", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      وصف الخدمة (عربي)
                    </label>
                    <textarea
                      rows={2}
                      value={item.desc.ar}
                      onChange={(e) => handleItemChange(idx, "desc", "ar", e.target.value)}
                      className="w-full p-2 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      Service Description (EN)
                    </label>
                    <textarea
                      rows={2}
                      value={item.desc.en}
                      onChange={(e) => handleItemChange(idx, "desc", "en", e.target.value)}
                      className="w-full p-2 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none resize-none"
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

export default function ServicesManager() {
  const { content, updateSection, resetSection, saving } = useLandingContent();
  const services = content?.services || {};
  return (
    <ServicesEditor
      key={JSON.stringify(services)}
      services={services}
      updateSection={updateSection}
      resetSection={resetSection}
      saving={saving}
    />
  );
}
