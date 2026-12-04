import { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { motion } from "framer-motion";
import { useFormik } from "formik";
import { toast } from "react-toastify";
import {
  FiUser,
  FiMail,
  FiPhone,
  FiLock,
  FiEye,
  FiEyeOff,
  FiUserPlus,
  FiCheck,
} from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";

import {
  registerWithEmail,
  signInWithGoogle,
  sendVerificationCode,
  getAuthErrorMessage,
} from "@/services/authService";
import { registerSchema } from "@/validations/authSchemas";
import { useI18n } from "@/i18n/i18n/context";

export default function Register() {
  const { locale = "ar" } = useParams();
  const { t } = useI18n();
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
      terms: false,
    },
    validationSchema: registerSchema,
    onSubmit: async (values) => {
      if (!values.terms) {
        toast.warning("يرجى الموافقة على الشروط والأحكام للمتابعة");
        return;
      }

      setLoading(true);
      try {
        await registerWithEmail({
          name: values.name.trim(),
          email: values.email.trim(),
          phone: values.phone.trim(),
          password: values.password,
        });

        // Send a verification OTP code for confirmation
        sendVerificationCode(values.email.trim(), "register");

        toast.success("تم إنشاء حسابك بنجاح في ألفا كير!");
        navigate(`/${locale}/login`, {
          state: { email: values.email.trim(), purpose: "register" },
        });
      } catch (error) {
        console.error("Registration error:", error);
        toast.error(getAuthErrorMessage(error));
      } finally {
        setLoading(false);
      }
    },
  });

  const handleGoogleSignUp = async () => {
    setGoogleLoading(true);
    try {
      const result = await signInWithGoogle();
      toast.success("تم تسجيل الدخول عبر Google بنجاح!");
      if (result?.canAccessDashboard) {
        navigate(`/${locale}/dashboard`);
      } else {
        navigate(`/${locale}`);
      }
    } catch (error) {
      console.error("Google sign up error:", error);
      toast.error(getAuthErrorMessage(error));
    } finally {
      setGoogleLoading(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full max-w-sm mx-auto"
    >
      {/* Header */}
      <div className="text-center mb-3">
        <div className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-[#88a531]/15 text-[#88a531] mb-1">
          <FiUserPlus className="h-5 w-5" />
        </div>
        <h1 className="text-xl sm:text-2xl font-black text-white">
          إنشاء حساب جديد
        </h1>
        <p className="mt-0.5 text-xs text-gray-400">
          سجل الآن لمتابعة جلسات العلاج الطبيعي وملفك الطبي
        </p>
      </div>

      {/* Form */}
      <form onSubmit={formik.handleSubmit} noValidate className="space-y-2.5">
        {/* Full Name */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-300 mb-1 text-right">
            الاسم الكامل
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400">
              <FiUser className="text-sm" />
            </span>
            <input
              type="text"
              name="name"
              placeholder="مثال: أحمد محمد"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={loading}
              className={`w-full h-9.5 bg-gray-800/80 border rounded-xl pr-9 pl-3 text-xs sm:text-sm text-white placeholder-gray-500 outline-none transition focus:ring-1 focus:ring-[#88a531] ${
                formik.touched.name && formik.errors.name
                  ? "border-red-500 focus:border-red-500"
                  : "border-gray-700 focus:border-[#88a531]"
              }`}
            />
          </div>
          {formik.touched.name && formik.errors.name && (
            <p className="mt-0.5 text-[11px] text-red-400 text-right">{formik.errors.name}</p>
          )}
        </div>

        {/* Email */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-300 mb-1 text-right">
            البريد الإلكتروني
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400">
              <FiMail className="text-sm" />
            </span>
            <input
              type="email"
              name="email"
              dir="ltr"
              placeholder="name@example.com"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={loading}
              className={`w-full h-9.5 bg-gray-800/80 border rounded-xl pr-9 pl-3 text-xs sm:text-sm text-white placeholder-gray-500 outline-none transition focus:ring-1 focus:ring-[#88a531] text-right ${
                formik.touched.email && formik.errors.email
                  ? "border-red-500 focus:border-red-500"
                  : "border-gray-700 focus:border-[#88a531]"
              }`}
            />
          </div>
          {formik.touched.email && formik.errors.email && (
            <p className="mt-0.5 text-[11px] text-red-400 text-right">{formik.errors.email}</p>
          )}
        </div>

        {/* Phone */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-300 mb-1 text-right">
            رقم الهاتف
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400">
              <FiPhone className="text-sm" />
            </span>
            <input
              type="tel"
              name="phone"
              dir="ltr"
              placeholder="01XXXXXXXXX"
              value={formik.values.phone}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={loading}
              className={`w-full h-9.5 bg-gray-800/80 border rounded-xl pr-9 pl-3 text-xs sm:text-sm text-white placeholder-gray-500 outline-none transition focus:ring-1 focus:ring-[#88a531] text-right ${
                formik.touched.phone && formik.errors.phone
                  ? "border-red-500 focus:border-red-500"
                  : "border-gray-700 focus:border-[#88a531]"
              }`}
            />
          </div>
          {formik.touched.phone && formik.errors.phone && (
            <p className="mt-0.5 text-[11px] text-red-400 text-right">{formik.errors.phone}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-300 mb-1 text-right">
            كلمة المرور
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400">
              <FiLock className="text-sm" />
            </span>
            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="••••••••"
              value={formik.values.password}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={loading}
              className={`w-full h-9.5 bg-gray-800/80 border rounded-xl pr-9 pl-9 text-xs sm:text-sm text-white placeholder-gray-500 outline-none transition focus:ring-1 focus:ring-[#88a531] ${
                formik.touched.password && formik.errors.password
                  ? "border-red-500 focus:border-red-500"
                  : "border-gray-700 focus:border-[#88a531]"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 hover:text-white transition"
              tabIndex={-1}
            >
              {showPassword ? <FiEyeOff className="text-sm" /> : <FiEye className="text-sm" />}
            </button>
          </div>
          {formik.touched.password && formik.errors.password && (
            <p className="mt-0.5 text-[11px] text-red-400 text-right">{formik.errors.password}</p>
          )}
        </div>

        {/* Confirm Password */}
        <div>
          <label className="block text-[11px] font-semibold text-gray-300 mb-1 text-right">
            تأكيد كلمة المرور
          </label>
          <div className="relative">
            <span className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400">
              <FiLock className="text-sm" />
            </span>
            <input
              type={showConfirmPassword ? "text" : "password"}
              name="confirmPassword"
              placeholder="••••••••"
              value={formik.values.confirmPassword}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              disabled={loading}
              className={`w-full h-9.5 bg-gray-800/80 border rounded-xl pr-9 pl-9 text-xs sm:text-sm text-white placeholder-gray-500 outline-none transition focus:ring-1 focus:ring-[#88a531] ${
                formik.touched.confirmPassword && formik.errors.confirmPassword
                  ? "border-red-500 focus:border-red-500"
                  : "border-gray-700 focus:border-[#88a531]"
              }`}
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 hover:text-white transition"
              tabIndex={-1}
            >
              {showConfirmPassword ? <FiEyeOff className="text-sm" /> : <FiEye className="text-sm" />}
            </button>
          </div>
          {formik.touched.confirmPassword && formik.errors.confirmPassword && (
            <p className="mt-0.5 text-[11px] text-red-400 text-right">
              {formik.errors.confirmPassword}
            </p>
          )}
        </div>

        {/* Terms Checkbox */}
        <div className="flex items-start gap-2 pt-0.5">
          <input
            id="terms"
            name="terms"
            type="checkbox"
            checked={formik.values.terms}
            onChange={formik.handleChange}
            className="mt-0.5 h-3.5 w-3.5 rounded border-gray-700 bg-gray-800 text-[#88a531] focus:ring-[#88a531] cursor-pointer"
          />
          <label htmlFor="terms" className="text-[11px] text-gray-300 leading-relaxed cursor-pointer">
            أوافق على{" "}
            <span className="text-[#88a531] font-semibold underline">
              شروط الاستخدام
            </span>{" "}
            و{" "}
            <span className="text-[#88a531] font-semibold underline">
              سياسة الخصوصية
            </span>{" "}
            لمراكز ألفا كير.
          </label>
        </div>

        {/* Submit Button */}
        <motion.button
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.99 }}
          type="submit"
          disabled={loading}
          className="w-full h-10 bg-[#88a531] hover:bg-[#769226] disabled:opacity-60 text-white font-bold rounded-xl shadow-md shadow-[#88a531]/25 transition cursor-pointer flex items-center justify-center gap-2 mt-1 text-sm"
        >
          {loading ? (
            <span className="inline-block h-4 w-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <FiCheck className="text-base" />
              <span>إنشاء الحساب</span>
            </>
          )}
        </motion.button>

        {/* Divider */}
        <div className="relative my-2 flex items-center justify-center">
          <div className="border-t border-gray-800 w-full" />
          <span className="bg-gray-900 px-2.5 text-[10px] text-gray-500 absolute">أو</span>
        </div>

        {/* Google Sign-in */}
        <button
          type="button"
          onClick={handleGoogleSignUp}
          disabled={googleLoading || loading}
          className="w-full h-9.5 bg-gray-800 hover:bg-gray-750 border border-gray-700 rounded-xl text-xs sm:text-sm font-semibold text-white transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <FcGoogle className="text-lg" />
          <span>التسجيل بواسطة Google</span>
        </button>

        {/* Login Link */}
        <p className="text-center text-[11px] text-gray-400 pt-1">
          لديك حساب بالفعل؟{" "}
          <Link
            to={`/${locale}/login`}
            className="text-[#88a531] hover:text-[#a0c239] font-bold hover:underline transition"
          >
            تسجيل الدخول
          </Link>
        </p>
      </form>
    </motion.div>
  );
}
