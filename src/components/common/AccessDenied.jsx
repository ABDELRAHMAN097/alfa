import { Link, useParams } from "react-router-dom";
import { FiShieldOff, FiArrowRight, FiHome } from "react-icons/fi";
import { useAuth } from "@/context/AuthContext";

export default function AccessDenied({
  title = "عذراً! غير مصرح لك بالدخول",
  message = "لا تمتلك الصلاحيات الكافية للوصول إلى هذه الصفحة أو تعديل محتواها. هذا الإجراء مسجل ومحمي أمنياً.",
  requiredRole = "super_admin",
}) {
  const { locale = "ar" } = useParams();
  const { role, user } = useAuth();

  return (
    <div className="min-h-[70vh] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-[#161e29] border border-red-500/20 rounded-3xl p-8 text-center shadow-2xl relative overflow-hidden">
        {/* Glow background accent */}
        <div className="absolute -top-16 -right-16 w-36 h-36 bg-red-500/10 rounded-full blur-2xl pointer-events-none" />
        <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

        <div className="w-18 h-18 mx-auto mb-5 rounded-2xl bg-red-500/10 text-red-500 flex items-center justify-center border border-red-500/20 shadow-inner">
          <FiShieldOff className="w-9 h-9" />
        </div>

        <span className="inline-block px-3 py-1 rounded-full text-xs font-mono font-bold bg-red-500/10 text-red-400 border border-red-500/20 mb-3">
          HTTP 403 - ACCESS FORBIDDEN
        </span>

        <h2 className="text-2xl font-black text-gray-900 dark:text-white mb-2">
          {title}
        </h2>

        <p className="text-sm text-gray-600 dark:text-gray-300 leading-relaxed mb-6">
          {message}
        </p>

        {user && (
          <div className="mb-6 p-3 rounded-xl bg-gray-100 dark:bg-gray-800/60 border border-gray-200 dark:border-gray-700/60 text-xs text-gray-500 dark:text-gray-400 flex items-center justify-between">
            <span>دورك الحالي:</span>
            <span className="font-bold text-amber-500 dark:text-amber-400 font-mono">
              {role || "مستخدم عادي"}
            </span>
          </div>
        )}

        <div className="flex flex-col sm:flex-row gap-2.5 justify-center">
          <Link
            to={`/${locale}/dashboard`}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-gray-900 hover:bg-black dark:bg-gray-800 dark:hover:bg-gray-700 text-white font-semibold text-sm transition"
          >
            <FiArrowRight />
            <span>لوحة التحكم</span>
          </Link>
          <Link
            to={`/${locale}`}
            className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#88a531] hover:bg-[#738f25] text-white font-semibold text-sm shadow-md shadow-[#88a531]/20 transition"
          >
            <FiHome />
            <span>الصفحة الرئيسية</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
