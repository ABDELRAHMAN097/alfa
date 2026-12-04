import { useState } from "react";
import { motion } from "framer-motion";
import { FiSave, FiRefreshCw, FiPlus, FiTrash2, FiUploadCloud, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import { useLandingContent } from "@/context/LandingContentContext";
import { replaceImage } from "@/services/cloudinaryApi";

function DoctorsEditor({ docs, updateSection, resetSection, saving }) {
  const [formData, setFormData] = useState({
    title: { ar: docs.title?.ar || "فريق الأطباء", en: docs.title?.en || "Our Doctors" },
    allDoctorsText: { ar: docs.allDoctorsText?.ar || "كل الدكاترة", en: docs.allDoctorsText?.en || "All Doctors" },
    bannerTitle: { ar: docs.bannerTitle?.ar || "أطباء ألفا كير", en: docs.bannerTitle?.en || "Alfa Care Doctors" },
    bannerHighlight: { ar: docs.bannerHighlight?.ar || "معاك في كل خطوة لعلاج الألم واستعادة صحتك", en: docs.bannerHighlight?.en || "With you every step to treat pain and restore health" },
    bannerDesc: {
      ar: docs.bannerDesc?.ar || "نخبة من استشاريي العلاج الطبيعي والتأهيل الحركي بأعلى معايير الرعاية الطبية في مصر.",
      en: docs.bannerDesc?.en || "An elite group of physical therapy and motor rehabilitation consultants with highest medical care standards in Egypt.",
    },
    items: docs.items || [],
  });

  const [uploadingIndex, setUploadingIndex] = useState(null);
  const [feedback, setFeedback] = useState(null);

  // Handle Cloudinary Image Replacement for a doctor
  const handleDoctorImageReplace = async (index, file) => {
    if (!file) return;
    const targetDoctor = formData.items[index];
    setUploadingIndex(index);
    setFeedback(null);

    try {
      // replaceImage uploads new first, and if success deletes old
      const result = await replaceImage(file, targetDoctor.publicId);
      setFormData((prev) => {
        const updatedItems = [...prev.items];
        updatedItems[index] = {
          ...updatedItems[index],
          image: result.url,
          publicId: result.publicId,
        };
        return { ...prev, items: updatedItems };
      });
      setFeedback({
        type: "success",
        msg: `تم رفع واستبدال صورة الطبيب (${targetDoctor.name?.ar || ""}) بنجاح  !`,
      });
    } catch (err) {
      setFeedback({
        type: "error",
        msg: `فشل استبدال صورة الطبيب: ${err.message}`,
      });
    } finally {
      setUploadingIndex(null);
    }
  };

  const handleDoctorChange = (index, field, lang, value) => {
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

  const handleAddDoctor = () => {
    const newDoc = {
      id: "doc_" + Date.now(),
      name: { ar: "د. طبيب جديد", en: "Dr. New Doctor" },
      specialty: { ar: "استشاري علاج طبيعي وتأهيل", en: "Consultant of Physical Therapy & Rehab" },
      image: "https://images.unsplash.com/photo-1622253692010-333f2da6031d?auto=format&fit=crop&w=600&q=80",
      publicId: "",
    };
    setFormData((prev) => ({
      ...prev,
      items: [newDoc, ...prev.items],
    }));
  };

  const handleRemoveDoctor = (index) => {
    if (!confirm("هل أنت متأكد من حذف هذا الطبيب؟")) return;
    setFormData((prev) => ({
      ...prev,
      items: prev.items.filter((_, i) => i !== index),
    }));
  };

  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await updateSection("doctors", formData);
      setFeedback({ type: "success", msg: "تم حفظ بيانات فريق الأطباء بنجاح وتحديث الموقع فوراً!" });
    } catch (err) {
      setFeedback({ type: "error", msg: `فشل الحفظ: ${err.message}` });
    }
  };

  const handleReset = async () => {
    if (!confirm("هل تريد استعادة بيانات الأطباء الافتراضية؟")) return;
    try {
      await resetSection("doctors");
      setFeedback({ type: "success", msg: "تمت استعادة الأطباء الافتراضيين بنجاح!" });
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
            <span>👨‍⚕️</span>
            <span>إدارة فريق الأطباء (Doctors Management)</span>
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            إدارة أطباء المركز وصورهم مع استبدال سحابي آمن (رفع الجديد أولاً ثم حذف القديم) وتعديل الأسماء والتخصصات باللغتين.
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
            disabled={saving || uploadingIndex !== null}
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
        {/* Banner Texts */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
          <h2 className="text-lg font-bold text-gray-900 dark:text-white border-b border-border pb-3">
            عناوين وبانر قسم الأطباء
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
                عنوان البانر (عربي)
              </label>
              <input
                type="text"
                value={formData.bannerTitle.ar}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    bannerTitle: { ...prev.bannerTitle, ar: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1">
                Banner Title (EN)
              </label>
              <input
                type="text"
                value={formData.bannerTitle.en}
                onChange={(e) =>
                  setFormData((prev) => ({
                    ...prev,
                    bannerTitle: { ...prev.bannerTitle, en: e.target.value },
                  }))
                }
                className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
              />
            </div>
          </div>
        </div>

        {/* Doctors Grid */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between border-b border-border pb-3">
            <div>
              <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                أطباء المركز ({formData.items.length})
              </h2>
              <span className="text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                ✓ خاصية استبدال صور الدكاترة مفعّلة (تتأكد من نجاح الرفع أولاً)
              </span>
            </div>

            <button
              type="button"
              onClick={handleAddDoctor}
              className="flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-white bg-[var(--alfa-green,#88a531)] hover:bg-[var(--alfa-green-hover,#769226)] rounded-lg transition"
            >
              <FiPlus />
              <span>إضافة طبيب جديد</span>
            </button>
          </div>

          <div className="space-y-6">
            {formData.items.map((doc, idx) => (
              <div
                key={doc.id || idx}
                className="p-4 rounded-xl bg-gray-50/70 dark:bg-[#121822]/60 border border-gray-200/80 dark:border-gray-800 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-gray-700 dark:text-gray-300">
                    طبيب #{idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveDoctor(idx)}
                    className="p-1.5 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition"
                    title="حذف الطبيب"
                  >
                    <FiTrash2 className="text-sm" />
                  </button>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-[140px_1fr] gap-4 items-center">
                  {/* Doctor Image & Replacement */}
                  <div className="flex flex-col items-center gap-2">
                    <div className="w-28 h-32 rounded-xl overflow-hidden bg-gray-200 dark:bg-gray-800 border border-border relative">
                      <img
                        src={doc.image}
                        alt={doc.name?.ar}
                        className="w-full h-full object-cover"
                      />
                      {uploadingIndex === idx && (
                        <div className="absolute inset-0 bg-black/70 flex flex-col items-center justify-center text-white text-[10px] gap-1 px-1 text-center">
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
                        onChange={(e) => handleDoctorImageReplace(idx, e.target.files?.[0])}
                        disabled={uploadingIndex === idx}
                        className="hidden"
                      />
                    </label>
                  </div>

                  {/* Doctor Details */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                        اسم الطبيب (عربي)
                      </label>
                      <input
                        type="text"
                        value={doc.name.ar}
                        onChange={(e) => handleDoctorChange(idx, "name", "ar", e.target.value)}
                        className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                        Doctor Name (EN)
                      </label>
                      <input
                        type="text"
                        value={doc.name.en}
                        onChange={(e) => handleDoctorChange(idx, "name", "en", e.target.value)}
                        className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                        التخصص (عربي)
                      </label>
                      <input
                        type="text"
                        value={doc.specialty.ar}
                        onChange={(e) => handleDoctorChange(idx, "specialty", "ar", e.target.value)}
                        className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-semibold text-gray-600 dark:text-gray-400 mb-1">
                        Specialty (EN)
                      </label>
                      <input
                        type="text"
                        value={doc.specialty.en}
                        onChange={(e) => handleDoctorChange(idx, "specialty", "en", e.target.value)}
                        className="w-full h-9 px-3 text-xs rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none"
                      />
                    </div>
                  </div>
                </div>
              </div>
            ))}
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

export default function DoctorsManager() {
  const { content, updateSection, resetSection, saving } = useLandingContent();
  const docs = content?.doctors || {};
  return (
    <DoctorsEditor
      key={JSON.stringify(docs)}
      docs={docs}
      updateSection={updateSection}
      resetSection={resetSection}
      saving={saving}
    />
  );
}
