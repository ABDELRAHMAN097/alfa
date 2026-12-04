import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { FiUploadCloud, FiSave, FiRefreshCw, FiCheckCircle, FiAlertCircle } from "react-icons/fi";
import { useLandingContent } from "@/context/LandingContentContext";
import { replaceImage } from "@/services/cloudinaryApi";
import AlfaLogo from "@/components/common/AlfaLogo";

export default function HeroLogoManager() {
  const { content, updateSection, resetSection, saving } = useLandingContent();
  const heroLogo = content?.heroLogo || {};

  const [formData, setFormData] = useState({
    logoUrl: heroLogo.logoUrl || "/logo.png",
    logoPublicId: heroLogo.logoPublicId || "",
    heroImageUrl: heroLogo.heroImageUrl || "/alfa-hero.jpg",
    heroImagePublicId: heroLogo.heroImagePublicId || "",
    title: {
      ar: heroLogo.title?.ar || "ألفا كير",
      en: heroLogo.title?.en || "Alfa Care",
    },
    subtitle: {
      ar: heroLogo.subtitle?.ar || "أول سلسلة علاج طبيعي في مصر",
      en: heroLogo.subtitle?.en || "The First Physical Therapy Chain in Egypt",
    },
  });

  const [uploadingLogo, setUploadingLogo] = useState(false);
  const [uploadingHero, setUploadingHero] = useState(false);
  const [feedback, setFeedback] = useState(null);

  useEffect(() => {
    if (content?.heroLogo) {
      setFormData({
        logoUrl: content.heroLogo.logoUrl || "/logo.png",
        logoPublicId: content.heroLogo.logoPublicId || "",
        heroImageUrl: content.heroLogo.heroImageUrl || "/alfa-hero.jpg",
        heroImagePublicId: content.heroLogo.heroImagePublicId || "",
        title: {
          ar: content.heroLogo.title?.ar || "ألفا كير",
          en: content.heroLogo.title?.en || "Alfa Care",
        },
        subtitle: {
          ar: content.heroLogo.subtitle?.ar || "أول سلسلة علاج طبيعي في مصر",
          en: content.heroLogo.subtitle?.en || "The First Physical Therapy Chain in Egypt",
        },
      });
    }
  }, [content?.heroLogo]);

  // Handle Logo Image Replacement (Cloudinary safe replace)
  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingLogo(true);
    setFeedback(null);
    try {
      const result = await replaceImage(file, formData.logoPublicId);
      setFormData((prev) => ({
        ...prev,
        logoUrl: result.url,
        logoPublicId: result.publicId,
      }));
      setFeedback({
        type: "success",
        msg: "تم رفع واستبدال اللوجو بنجاح وحذف القديم!",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        msg: `فشل استبدال اللوجو: ${err.message}`,
      });
    } finally {
      setUploadingLogo(false);
    }
  };

  // Handle Hero Image Replacement (Cloudinary safe replace)
  const handleHeroUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingHero(true);
    setFeedback(null);
    try {
      const result = await replaceImage(file, formData.heroImagePublicId);
      setFormData((prev) => ({
        ...prev,
        heroImageUrl: result.url,
        heroImagePublicId: result.publicId,
      }));
      setFeedback({
        type: "success",
        msg: "تم رفع واستبدال صورة الهيرو بنجاح وحذف القديمة!",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        msg: `فشل استبدال صورة الهيرو: ${err.message}`,
      });
    } finally {
      setUploadingHero(false);
    }
  };

  // Save all changes
  const handleSave = async (e) => {
    e.preventDefault();
    setFeedback(null);
    try {
      await updateSection("heroLogo", formData);
      setFeedback({
        type: "success",
        msg: "تم حفظ إعدادات الهيرو واللوجو بنجاح وتحديث الموقع فوراً!",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        msg: `حدث خطأ أثناء الحفظ: ${err.message}`,
      });
    }
  };

  const handleReset = async () => {
    if (!confirm("هل أنت متأكد من استعادة القيم الافتراضية للهيرو واللوجو؟")) return;
    try {
      await resetSection("heroLogo");
      setFeedback({
        type: "success",
        msg: "تمت استعادة القيم الافتراضية بنجاح!",
      });
    } catch (err) {
      setFeedback({
        type: "error",
        msg: `فشلت الاستعادة: ${err.message}`,
      });
    }
  };

  return (
    <div className="space-y-8 max-w-5xl">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
            <span>🛡️</span>
            <span>التحكم الموحد في الهيرو واللوجو (Hero & Logo)</span>
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            إدارة موحدة لصورة الهيرو وشعار الموقع والنصوص باللغتين العربية والإنجليزية مع استبدال سحابي فوري عبر Cloudinary.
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
            disabled={saving || uploadingLogo || uploadingHero}
            className="flex items-center gap-1.5 px-5 py-2 text-sm font-bold text-white bg-[var(--alfa-green,#88a531)] hover:bg-[var(--alfa-green-hover,#769226)] rounded-lg shadow-sm transition disabled:opacity-50 cursor-pointer"
          >
            <FiSave />
            <span>{saving ? "جاري الحفظ..." : "حفظ التعديلات"}</span>
          </button>
        </div>
      </div>

      {/* Feedback Banner */}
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

      {/* Form Controls */}
      <form onSubmit={handleSave} className="space-y-8">
        {/* Section 1: Images Grid (Logo & Hero) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Logo Card */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <span>🏷️</span>
                  <span>شعار الموقع (Logo)</span>
                </h2>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-blue-100 dark:bg-blue-900/40 text-blue-700 dark:text-blue-300 font-bold">
                 استبدال الصوره
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                يظهر الشعار في الناف بار العلوي والفوتر والسايد بار. عند اختيار ملف جديد يتم رفعه فوراً أولاً ثم حذف القديم تلقائياً.
              </p>

              {/* Logo Preview */}
              <div className="w-full h-36 bg-gray-50 dark:bg-black/30 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl flex items-center justify-center p-4 relative overflow-hidden">
                <img
                  src={formData.logoUrl}
                  alt="Current Logo"
                  className="max-h-24 max-w-full object-contain"
                />
                {uploadingLogo && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white text-xs gap-2">
                    <span className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>جاري الرفع ...</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5">
              <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-bold rounded-xl cursor-pointer hover:opacity-90 transition shadow-sm">
                <FiUploadCloud className="text-base" />
                <span>{uploadingLogo ? "جاري الاستبدال..." : "اختر صورة لوجو جديدة لاستبدالها"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleLogoUpload}
                  disabled={uploadingLogo}
                  className="hidden"
                />
              </label>
              {/* {formData.logoPublicId && (
                <p className="text-[11px] text-gray-400 dark:text-gray-500 mt-2 text-center truncate">
                  <code className="text-amber-500">{formData.logoPublicId}</code>
                </p>
              )} */}
            </div>
          </div>

          {/* Hero Image Card */}
          <div className="bg-card border border-border rounded-2xl p-6 shadow-xs flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <span>🌄</span>
                  <span>صورة خلفية الهيرو (Hero Image)</span>
                </h2>
                <span className="text-xs px-2.5 py-0.5 rounded-full bg-emerald-100 dark:bg-emerald-900/40 text-emerald-700 dark:text-emerald-300 font-bold">
                 استبدال الصوره
                </span>
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                الصورة الرئيسية التي تظهر في بداية الـ Landing Page خلف العناوين.
              </p>

              {/* Hero Image Preview */}
              <div className="w-full h-36 bg-gray-50 dark:bg-black/30 border border-dashed border-gray-300 dark:border-gray-700 rounded-xl flex items-center justify-center p-2 relative overflow-hidden">
                <img
                  src={formData.heroImageUrl}
                  alt="Current Hero"
                  className="w-full h-full object-cover rounded-lg"
                />
                {uploadingHero && (
                  <div className="absolute inset-0 bg-black/60 backdrop-blur-xs flex flex-col items-center justify-center text-white text-xs gap-2">
                    <span className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>جاري الرفع...</span>
                  </div>
                )}
              </div>
            </div>

            <div className="mt-5">
              <label className="flex items-center justify-center gap-2 w-full py-2.5 px-4 bg-gray-900 dark:bg-white text-white dark:text-gray-900 text-xs font-bold rounded-xl cursor-pointer hover:opacity-90 transition shadow-sm">
                <FiUploadCloud className="text-base" />
                <span>{uploadingHero ? "جاري الاستبدال..." : "اختر صورة هيرو جديدة لاستبدالها"}</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleHeroUpload}
                  disabled={uploadingHero}
                  className="hidden"
                />
              </label>
              
            </div>
          </div>
        </div>

        {/* Section 2: Bilingual Texts (Arabic & English) */}
        <div className="bg-card border border-border rounded-2xl p-6 shadow-xs space-y-6">
          <div className="border-b border-border pb-3">
            <h2 className="text-lg font-bold text-gray-900 dark:text-white flex items-center gap-2">
              <span>✍️</span>
              <span>نصوص قسم الهيرو (العنوان الرئيسي والفرعي - عربي وانجليزي)</span>
            </h2>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              يتم حفظ النصوص لكل لغة على حدة لتظهر تلقائياً لزوار الموقع عند تغيير لغة الواجهة.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Arabic Fields */}
            <div className="space-y-4 p-4 rounded-xl bg-gray-50/60 dark:bg-[#121822]/60 border border-gray-200/80 dark:border-gray-800" dir="rtl">
              <div className="flex items-center gap-2 text-sm font-bold text-gray-800 dark:text-gray-200">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span>المحتوى باللغة العربية (Arabic)</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">
                  العنوان الرئيسي (Title - AR)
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
                  required
                  className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">
                  العنوان الفرعي (Subtitle - AR)
                </label>
                <textarea
                  rows={2}
                  value={formData.subtitle.ar}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      subtitle: { ...prev.subtitle, ar: e.target.value },
                    }))
                  }
                  required
                  className="w-full p-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none transition resize-none"
                />
              </div>
            </div>

            {/* English Fields */}
            <div className="space-y-4 p-4 rounded-xl bg-gray-50/60 dark:bg-[#121822]/60 border border-gray-200/80 dark:border-gray-800" dir="ltr">
              <div className="flex items-center gap-2 text-sm font-bold text-gray-800 dark:text-gray-200">
                <span className="w-2 h-2 rounded-full bg-blue-500" />
                <span>English Content (English)</span>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">
                  Hero Title (EN)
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
                  required
                  className="w-full h-10 px-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none transition"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-600 dark:text-gray-300 mb-1.5">
                  Hero Subtitle (EN)
                </label>
                <textarea
                  rows={2}
                  value={formData.subtitle.en}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      subtitle: { ...prev.subtitle, en: e.target.value },
                    }))
                  }
                  required
                  className="w-full p-3 text-sm rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-900 dark:text-white focus:border-[var(--alfa-green)] outline-none transition resize-none"
                />
              </div>
            </div>
          </div>
        </div>

        {/* Submit Bar */}
        <div className="flex justify-end pt-4">
          <button
            type="submit"
            disabled={saving || uploadingLogo || uploadingHero}
            className="flex items-center gap-2 px-8 py-3 text-sm font-bold text-white bg-[var(--alfa-green,#88a531)] hover:bg-[var(--alfa-green-hover,#769226)] rounded-xl shadow-md transition disabled:opacity-50 cursor-pointer"
          >
            <FiSave className="text-lg" />
            <span>{saving ? "جاري الحفظ..." : "حفظ جميع التغييرات الآن"}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
