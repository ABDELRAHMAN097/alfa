import { useState } from "react";
import { Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { motion } from "framer-motion";
import { useFormik } from "formik";
import { toast } from "react-toastify";
import {
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiLogIn
} from "react-icons/fi";
import { FcGoogle } from "react-icons/fc";

import {
  loginWithEmail,
  signInWithGoogle,
  getAuthErrorMessage,
} from "@/services/authService";
import { loginSchema } from "@/validations/authSchemas";
import { useI18n } from "@/i18n/i18n/context";

export default function Login() {
  const { locale = "ar" } = useParams();
  const { t } = useI18n();
  const navigate = useNavigate();
  const location = useLocation();

  const [loading, setLoading] = useState(false);
  const [googleLoading, setGoogleLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const formik = useFormik({
    initialValues: {
      email: location.state?.email || "",
      password: "",
      remember: true,
    },
    validationSchema: loginSchema,
    onSubmit: async (values) => {
      setLoading(true);
      try {
        const result = await loginWithEmail(values.email.trim(), values.password);
        toast.success("أهلاً بك مجدداً! تم تسجيل الدخول بنجاح.");
        if (result?.canAccessDashboard) {
          navigate(`/${locale}/dashboard`);
        } else {
          navigate(`/${locale}`);
        }
      } catch (error) {
        console.error("Login error:", error);
        toast.error(getAuthErrorMessage(error));
      } finally {
        setLoading(false);
      }
    },
  });

  const handleGoogleSignIn = async () => {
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
      console.error("Google sign in error:", error);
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
      className="w-full max-w-sm mx-auto scroll-hidden"
    >

      {/* Form */}
      <form onSubmit={formik.handleSubmit} noValidate className="space-y-2.5">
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
              className={`w-full h-9.5 bg-gray-800/80 border rounded-xl pr-9 pl-3 text-xs sm:text-sm text-white placeholder-gray-500 outline-none transition focus:ring-1 focus:ring-[#88a531] text-right ${formik.touched.email && formik.errors.email
                  ? "border-red-500 focus:border-red-500"
                  : "border-gray-700 focus:border-[#88a531]"
                }`}
            />
          </div>
          {formik.touched.email && formik.errors.email && (
            <p className="mt-0.5 text-[11px] text-red-400 text-right">{formik.errors.email}</p>
          )}
        </div>

        {/* Password */}
        <div>
          <div className="flex items-center justify-between mb-1">
            <Link
              to={`/${locale}/forgot-password`}
              className="text-[11px] text-[#88a531] hover:text-[#a0c239] transition hover:underline"
            >
              نسيت كلمة المرور؟
            </Link>
            <label className="text-[11px] font-semibold text-gray-300">
              كلمة المرور
            </label>
          </div>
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
              className={`w-full h-9.5 bg-gray-800/80 border rounded-xl pr-9 pl-9 text-xs sm:text-sm text-white placeholder-gray-500 outline-none transition focus:ring-1 focus:ring-[#88a531] ${formik.touched.password && formik.errors.password
                  ? "border-red-500 focus:border-red-500"
                  : "border-gray-700 focus:border-[#88a531]"
                }`}
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400 hover:text-white transition cursor-pointer"
              tabIndex={-1}
            >
              {showPassword ? <FiEyeOff className="text-sm" /> : <FiEye className="text-sm" />}
            </button>
          </div>
          {formik.touched.password && formik.errors.password && (
            <p className="mt-0.5 text-[11px] text-red-400 text-right">{formik.errors.password}</p>
          )}
        </div>

        {/* Remember Me */}
        <div className="flex items-center justify-between">
          <label className="flex items-center gap-1.5 text-[11px] text-gray-300 cursor-pointer">
            <input
              type="checkbox"
              name="remember"
              checked={formik.values.remember}
              onChange={formik.handleChange}
              className="h-3.5 w-3.5 rounded border-gray-700 bg-gray-800 text-[#88a531] focus:ring-[#88a531] cursor-pointer"
            />
            <span>تذكرني على هذا الجهاز</span>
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
              <FiLogIn className="text-base" />
              <span>تسجيل الدخول</span>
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
          onClick={handleGoogleSignIn}
          disabled={googleLoading || loading}
          className="w-full h-9.5 bg-gray-800 hover:bg-gray-750 border border-gray-700 rounded-xl text-xs sm:text-sm font-semibold text-white transition flex items-center justify-center gap-2 cursor-pointer"
        >
          <FcGoogle className="text-lg" />
          <span>الدخول بواسطة Google</span>
        </button>

        {/* Register Link */}
        <p className="text-center text-[11px] text-gray-400 pt-1">
          ليس لديك حساب بعد؟{" "}
          <Link
            to={`/${locale}/register`}
            className="text-[#88a531] hover:text-[#a0c239] font-bold hover:underline transition"
          >
            إنشاء حساب جديد
          </Link>
        </p>
      </form>
    </motion.div>
  );
}
