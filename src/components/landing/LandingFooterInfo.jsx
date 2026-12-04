import { useState, useEffect, useMemo } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FiPhone, FiMail, FiCheckCircle, FiLock, FiLogIn, FiUserPlus } from "react-icons/fi";
import { motion } from "framer-motion";
import { useFormik } from "formik";
import { toast } from "react-toastify";
import { useI18n } from "@/i18n/i18n/context";
import { useAuth } from "@/context/AuthContext";
import { useLandingContent } from "@/context/LandingContentContext";
import { submitDoctorApplication } from "@/services/doctorApplicationsService";
import { getDoctorApplicationSchema } from "@/validations/authSchemas";

const colVariants = {
  hidden: { opacity: 0, y: 25 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] },
  },
};

function FooterContact({ data, lang }) {
  const { t, dir } = useI18n();
  const contactTitle = data?.contactTitle?.[lang] || t("landing.footer.contactTitle") || "تواصل معنا";
  const hotline = data?.hotline || "15662";
  const email = data?.email || "alfa-care@info.com";

  return (
    <motion.div variants={colVariants} className="w-full" dir={dir}>
      <h3 className="mb-4 border-b border-[#9CA3AF] dark:border-gray-700 pb-2 text-start text-base font-bold text-[#333] dark:text-white">
        {contactTitle}
      </h3>

      <div className="flex flex-col gap-4">
        <motion.a
          whileHover={{ x: -4 }}
          href={`tel:${hotline}`}
          className="flex items-center gap-3 text-xs font-semibold text-[#444] dark:text-gray-300 transition hover:text-[#85A52C] dark:hover:text-[#c2d547]"
          dir="ltr"
        >
          <FiPhone className="h-4 w-4 text-[#85A52C]" />
          <span>{hotline}</span>
        </motion.a>

        <motion.a
          whileHover={{ x: -4 }}
          href={`mailto:${email}`}
          className="flex items-center gap-3 text-xs font-semibold text-[#444] dark:text-gray-300 transition hover:text-[#85A52C] dark:hover:text-[#c2d547]"
          dir="ltr"
        >
          <FiMail className="h-4 w-4 text-[#85A52C]" />
          <span>{email}</span>
        </motion.a>
      </div>
    </motion.div>
  );
}

function FooterEvents({ data, lang }) {
  const { t, dir } = useI18n();
  const eventsTitle = data?.eventsTitle?.[lang] || t("landing.footer.eventsTitle") || "آخر الفعاليات";

  const event1 = data?.event1?.[lang] || t("landing.footer.event1") || "تعاقد مع شركة SEHAONE";
  const event1Date = data?.event1Date?.[lang] || t("landing.footer.event1Date") || "21 نوفمبر 2024";
  const event2 = data?.event2?.[lang] || t("landing.footer.event2") || "تعاقد مع شركة RELIANCE HEALTH";
  const event2Date = data?.event2Date?.[lang] || t("landing.footer.event2Date") || "18 سبتمبر 2024";

  const events = [
    { title: event1, date: event1Date },
    { title: event2, date: event2Date },
  ];

  return (
    <motion.div variants={colVariants} className="w-full" dir={dir}>
      <h3 className="mb-3 border-b border-[#9CA3AF] dark:border-gray-700 pb-2 text-start text-base font-bold text-[#333] dark:text-white">
        {eventsTitle}
      </h3>

      <div className="flex flex-col gap-3">
        {events.map((event, index) => (
          <motion.div
            key={index}
            whileHover={{ x: -4 }}
            transition={{ duration: 0.2 }}
            className="border-r-2 rtl:border-r-2 ltr:border-l-2 ltr:border-r-0 border-[#85A52C] px-2 text-start transition-colors"
          >
            <p className="text-[13px] leading-5 text-[#333] dark:text-gray-200 font-medium">
              {event.title}
            </p>

            <span className="block text-[9px] text-[#888888] dark:text-gray-400">
              {event.date}
            </span>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}

function FooterMessage() {
  const { t, dir, locale } = useI18n();
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const isArabic = locale !== "en";

  const [submitting, setSubmitting] = useState(false);
  const [sent, setSent] = useState(false);

  const validationSchema = useMemo(
    () => getDoctorApplicationSchema(isArabic),
    [isArabic]
  );

  const formik = useFormik({
    initialValues: {
      email: user?.email || profile?.email || "",
      phone: profile?.phone || "",
      message: "",
    },
    validationSchema,
    onSubmit: async (values, { resetForm }) => {
      if (!user) {
        toast.warning(
          isArabic
            ? "يجب إنشاء حساب وتسجيل الدخول أولاً لتقديم طلب التوظيف"
            : "You must create an account and log in first to apply"
        );
        navigate(`/${locale || "ar"}/login`);
        return;
      }

      setSubmitting(true);
      try {
        await submitDoctorApplication({
          email: values.email,
          phone: values.phone,
          message: values.message,
          userId: user.uid,
          userName: profile?.name || user.displayName || "",
        });
        resetForm({
          values: {
            email: user?.email || profile?.email || "",
            phone: values.phone,
            message: "",
          },
        });
        setSent(true);
        toast.success(
          isArabic
            ? "تم إرسال طلب التوظيف بنجاح! سيصل للإدارة للمراجعة."
            : "Application sent successfully!"
        );
        setTimeout(() => setSent(false), 4500);
      } catch (err) {
        toast.error(
          err?.message ||
            (isArabic ? "تعذر إرسال الطلب، حاول مجدداً" : "Failed to send request")
        );
      } finally {
        setSubmitting(false);
      }
    },
  });

  useEffect(() => {
    const accountEmail = user?.email || profile?.email || "";
    const accountPhone = profile?.phone || "";
    formik.setFieldValue("email", accountEmail, false);
    if (accountPhone) {
      formik.setFieldValue("phone", accountPhone, false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user?.uid, user?.email, profile?.email, profile?.phone]);

  return (
    <motion.div variants={colVariants} className="w-full" dir={dir}>
      <h3 className="mb-5 border-b border-[#9CA3AF] dark:border-gray-700 pb-2 text-start text-base font-bold text-[#333] dark:text-white">
        {t("landing.footer.messageTitle") || "تقديم طلب توظيف / أرسل رسالة"}
      </h3>

      {!user ? (
        <div className="rounded-md border border-gray-300 dark:border-gray-700 bg-white/90 dark:bg-[#161e29] p-4 text-start shadow-xs space-y-3">
          <div className="flex items-start gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-[#88A52C]/15 text-[#88A52C] flex items-center justify-center shrink-0 mt-0.5">
              <FiLock className="text-base" />
            </div>
            <div>
              <p className="text-xs font-bold text-gray-800 dark:text-white">
                {isArabic
                  ? "تسجيل الدخول مطلوب لتقديم طلب التوظيف"
                  : "Login required to submit an application"}
              </p>
              <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5 leading-relaxed">
                {isArabic
                  ? "يرجى تسجيل الدخول بحسابك أو إنشاء حساب جديد لتتمكن من إرسال طلب التوظيف والسيرة الذاتية."
                  : "Please log in or create an account first to submit your job application and CV link."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-1">
            <Link
              to={`/${locale || "ar"}/login`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm bg-[#88A52C] hover:bg-[#769226] text-white text-xs font-bold transition shadow-xs"
            >
              <FiLogIn className="text-xs" />
              <span>{isArabic ? "تسجيل الدخول" : "Login"}</span>
            </Link>
            <Link
              to={`/${locale || "ar"}/register`}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm border border-gray-300 dark:border-gray-600 bg-gray-50 dark:bg-gray-800 hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-800 dark:text-gray-200 text-xs font-bold transition"
            >
              <FiUserPlus className="text-xs" />
              <span>{isArabic ? "إنشاء حساب جديد" : "Create Account"}</span>
            </Link>
          </div>
        </div>
      ) : (
        <form
          className="flex flex-col gap-3 sm:flex-row sm:items-start"
          dir="ltr"
          noValidate
          onSubmit={formik.handleSubmit}
        >
          {/* Message Field */}
          <div className="w-full sm:flex-1 flex flex-col gap-1">
            <textarea
              name="message"
              value={formik.values.message}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              placeholder={
                t("landing.footer.messagePlaceholder") ||
                "اكتب بياناتك أو رسالة التوظيف أو رابط السيرة الذاتية..."
              }
              disabled={submitting}
              className={`h-[124px] w-full resize-none bg-white dark:bg-[#161e29] border px-3 py-2.5 text-start text-xs text-gray-700 dark:text-white outline-none placeholder:text-[#999999] focus:ring-1 rounded-sm transition-colors disabled:opacity-60 ${
                formik.touched.message && formik.errors.message
                  ? "border-red-500 focus:ring-red-500"
                  : "border-gray-200 dark:border-gray-700 focus:ring-[#85A52C]"
              }`}
              dir={dir}
            />
            {formik.touched.message && formik.errors.message && (
              <p className="text-[11px] font-medium text-red-500 text-start" dir={dir}>
                {formik.errors.message}
              </p>
            )}
          </div>

          {/* Right Column: Email, Phone, Submit */}
          <div className="flex w-full flex-col gap-2.5 sm:w-[190px] sm:shrink-0">
            <div>
              <input
                type="email"
                name="email"
                value={formik.values.email}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder={
                  t("landing.footer.emailPlaceholder") || "البريد الإلكتروني"
                }
                disabled={submitting}
                className={`h-[35px] w-full bg-white dark:bg-[#161e29] border px-3 text-start text-xs text-gray-700 dark:text-white outline-none placeholder:text-[#999999] focus:ring-1 rounded-sm transition-colors disabled:opacity-60 ${
                  formik.touched.email && formik.errors.email
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-200 dark:border-gray-700 focus:ring-[#85A52C]"
                }`}
                dir={dir}
              />
              {formik.touched.email && formik.errors.email && (
                <p className="mt-0.5 text-[10px] font-medium text-red-500 text-start" dir={dir}>
                  {formik.errors.email}
                </p>
              )}
            </div>

            <div>
              <input
                type="tel"
                name="phone"
                value={formik.values.phone}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                placeholder={
                  t("landing.footer.phonePlaceholder") ||
                  (isArabic ? "رقم التليفون" : "Phone Number")
                }
                disabled={submitting}
                className={`h-[35px] w-full bg-white dark:bg-[#161e29] border px-3 text-start text-xs text-gray-700 dark:text-white outline-none placeholder:text-[#999999] focus:ring-1 rounded-sm transition-colors disabled:opacity-60 ${
                  formik.touched.phone && formik.errors.phone
                    ? "border-red-500 focus:ring-red-500"
                    : "border-gray-200 dark:border-gray-700 focus:ring-[#85A52C]"
                }`}
                dir={dir}
              />
              {formik.touched.phone && formik.errors.phone && (
                <p className="mt-0.5 text-[10px] font-medium text-red-500 text-start" dir={dir}>
                  {formik.errors.phone}
                </p>
              )}
            </div>

            <motion.button
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              type="submit"
              disabled={submitting}
              className="h-[35px] w-full bg-[#88A52C] text-sm font-bold text-white transition hover:bg-[#769226] rounded-sm cursor-pointer shadow-xs disabled:opacity-60"
            >
              {submitting
                ? isArabic
                  ? "جاري الإرسال..."
                  : "Sending..."
                : t("landing.footer.send") || "إرسال"}
            </motion.button>
          </div>
        </form>
      )}

      {sent && (
        <div className="mt-2 flex items-center gap-1.5 text-xs font-semibold text-[#556e17] dark:text-[#c2d547]">
          <FiCheckCircle className="shrink-0" />
          <span>
            {isArabic
              ? "تم استلام طلبك بنجاح وسيتم مراجعته من الإدارة."
              : "Your application has been received."}
          </span>
        </div>
      )}
    </motion.div>
  );
}

export default function LandingFooterInfo() {
  const { dir, locale } = useI18n();
  const { content } = useLandingContent();
  const lang = locale === "en" ? "en" : "ar";
  const footerData = content?.footer || {};

  return (
    <footer className="w-full bg-[#EEEEEE] dark:bg-[#0c1017] border-t border-gray-200 dark:border-gray-800/80 px-5 py-10 sm:px-8 sm:py-12 transition-colors duration-300">
      <motion.div
        id="contact"
        dir={dir}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={{
          hidden: { opacity: 0 },
          visible: {
            opacity: 1,
            transition: {
              staggerChildren: 0.15,
            },
          },
        }}
        className="mx-auto grid w-full max-w-[1030px] grid-cols-1 gap-9 sm:grid-cols-2 sm:gap-x-10 lg:grid-cols-[188px_188px_minmax(0,400px)] lg:items-start lg:justify-between lg:gap-0"
      >
        <FooterContact data={footerData} lang={lang} />
        <FooterEvents data={footerData} lang={lang} />
        <FooterMessage />
      </motion.div>
    </footer>
  );
}
