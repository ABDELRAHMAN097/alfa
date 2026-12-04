import { useState } from "react";
import { motion } from "framer-motion";
import { FiSave, FiRefreshCw, FiPlus, FiTrash2, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import { useLandingContent } from "@/context/LandingContentContext";

function BranchesEditor({ bData, updateSection, resetSection, saving }) {
  const [formData, setFormData] = useState({
    title: {
      ar: bData.title?.ar || "أقرب مما تتخيل.. فروعنا تغطي محافظات مصر",
      en: bData.title?.en || "Closer than you think.. Our branches cover Egypt's governorates",
    },
    desc: {
      ar: bData.desc?.ar || "مجهزة بأحدث التقنيات الطبية لاستقبالكم طوال أيام الأسبوع وتوفير أعلى سبل الراحة.",
      en: bData.desc?.en || "Equipped with the latest medical technologies to welcome you throughout the week and provide maximum comfort.",
    },
    items: bData.items || [],
  });

  const [feedback, setFeedback] = useState(null);

  const handleBranchChange = (index, field, lang, value) => {
    setFormData((prev) => {
      const updated = [...prev.items];
      if (lang) {
        updated[index] = {
          ...updated[index],
          [field]: {
            ...updated[index][field],
            [lang]: value,
          },
        };
      } else {
        updated[index] = {
          ...updated[index],
          [field]: value,
        };
      }
      return { ...prev, items: updated };
    });
  };

  const handleAddBranch = () => {
    const newBranch = {
      id: "branch_" + Date.now(),
      city: { ar: "القاهرة", en: "Cairo" },
      name: { ar: "فرع جديد", en: "New Branch" },
      address: { ar: "عنوان الفرع الجديد بالتفصيل", en: "Detailed address of the new branch" },
      hours: { ar: "يومياً من ٩ صباحاً إلى ١٠ مساءً", en: "Daily 9:00 AM - 10:00 PM" },
      phone: "15662",
      whatsapp: "201026116087",
    };

    setFormData((prev) => ({
      ...prev,
      items: [newBranch, ...prev.items],
    }));
  };

  const handleRemoveBranch = (index) => {
    if (!confirm("هل أنت متأكد من حذف هذا الفرع؟")) return;
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await updateSection("branches", formData);
      setFeedback({ type: "success", msg: "تم حفظ الفروع بنجاح وتحديث الموقع فوراً!" });
    } catch (err) {
      setFeedback({ type: "error", msg: `فشل الحفظ: ${err.message}` });
    }
  };

  const handleReset = async () => {
    if (!confirm("هل تريد استعادة الفروع الافتراضية؟")) return;
    try {
      await resetSection("branches");
      setFeedback({ type: "success", msg: "تمت استعادة الفروع الافتراضية بنجاح!" });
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
            <span>🏢</span>
            <span>إدارة الفروع (Branches Management)</span>
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            إضافة وتعديل بيانات فروع المركز وعناوينها ومواعيد العمل وأرقام التواصل باللغتين.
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
        {/* Section Headers */}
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
                الوصف (عربي)
              </label>
              <textarea
                rows={2}
                value={formData.desc.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    desc: { ...prev.desc, ar: e.target.value },
                  }))
                }
                className="w-full p-2 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Description (EN)
              </label>
              <textarea
                rows={2}
                value={formData.desc.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    desc: { ...prev.desc, en: e.target.value },
                  }))
                }
                className="w-full p-2 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none resize-none"
              />
            </div>
          </div>
        </div>

        {/* Branches List */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white">
              قائمة الفروع ({formData.items.length})
            </h2>

            <button
              type="button"
              onClick={handleAddBranch}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[var(--alfa-green,#88a531)] hover:bg-[var(--alfa-green-hover,#769226)] rounded-lg transition"
            >
              <FiPlus />
              <span>إضافة فرع جديد</span>
            </button>
          </div>

          <div className="space-y-6">
            {formData.items.map((b, idx) => (
              <div
                key={b.id || idx}
                className="p-4 rounded-xl bg-gray-50/70 dark:bg-[#121822]/60 border border-gray-200/80 dark:border-gray-800 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                    فرع #{idx + 1}: {b.name?.ar}
                  </span>

                  <button
                    type="button"
                    onClick={() => handleRemoveBranch(idx)}
                    className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition"
                    title="حذف الفرع"
                  >
                    <FiTrash2 className="text-sm" />
                  </button>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      المحافظة / المدينة (عربي)
                    </label>
                    <input
                      type="text"
                      value={b.city?.ar || ""}
                      onChange={(e) => handleBranchChange(idx, "city", "ar", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      City (EN)
                    </label>
                    <input
                      type="text"
                      value={b.city?.en || ""}
                      onChange={(e) => handleBranchChange(idx, "city", "en", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      اسم الفرع (عربي)
                    </label>
                    <input
                      type="text"
                      value={b.name?.ar || ""}
                      onChange={(e) => handleBranchChange(idx, "name", "ar", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      Branch Name (EN)
                    </label>
                    <input
                      type="text"
                      value={b.name?.en || ""}
                      onChange={(e) => handleBranchChange(idx, "name", "en", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      الخط الساخن
                    </label>
                    <input
                      type="text"
                      value={b.phone || ""}
                      onChange={(e) => handleBranchChange(idx, "phone", null, e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                      dir="ltr"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      رقم الواتساب
                    </label>
                    <input
                      type="text"
                      value={b.whatsapp || ""}
                      onChange={(e) => handleBranchChange(idx, "whatsapp", null, e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                      dir="ltr"
                    />
                  </div>

                  <div className="sm:col-span-2 md:col-span-3">
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      العنوان بالتفصيل (عربي)
                    </label>
                    <input
                      type="text"
                      value={b.address?.ar || ""}
                      onChange={(e) => handleBranchChange(idx, "address", "ar", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2 md:col-span-3">
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      Detailed Address (EN)
                    </label>
                    <input
                      type="text"
                      value={b.address?.en || ""}
                      onChange={(e) => handleBranchChange(idx, "address", "en", e.target.value)}
                      className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                    />
                  </div>

                  <div className="sm:col-span-2 md:col-span-3">
                    <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                      مواعيد العمل (عربي)
                    </label>
                    <input
                      type="text"
                      value={b.hours?.ar || ""}
                      onChange={(e) => handleBranchChange(idx, "hours", "ar", e.target.value)}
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

export default function BranchesManager() {
  const { content, updateSection, resetSection, saving } = useLandingContent();
  const bData = content?.branches || {};
  return (
    <BranchesEditor
      key={JSON.stringify(bData)}
      bData={bData}
      updateSection={updateSection}
      resetSection={resetSection}
      saving={saving}
    />
  );
}
