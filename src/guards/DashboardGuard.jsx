import { Navigate, Outlet, useParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import AccessDenied from "@/components/common/AccessDenied";

export default function DashboardGuard({ children }) {
  const { user, canAccessDashboard, isBlocked, authError, loading } = useAuth();
  const { locale = "ar" } = useParams();
  const isArabic = locale !== "en";

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-[#f6f6f0] dark:bg-[#000000]">
        <div className="flex flex-col items-center gap-3">
          <span className="w-10 h-10 border-4 border-[#88a531] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-gray-600 dark:text-gray-300">
            {isArabic ? "جاري التحقق من الصلاحيات..." : "Verifying access..."}
          </p>
        </div>
      </div>
    );
  }

  if (isBlocked) {
    return (
      <AccessDenied
        title={isArabic ? "تم إيقاف الحساب" : "Account Disabled"}
        message={
          authError ||
          (isArabic
            ? "تم تعطيل هذا الحساب من قِبل الإدارة ولا يمكنه الدخول إلى لوحة التحكم."
            : "This account has been disabled by the administration and cannot access the dashboard.")
        }
      />
    );
  }

  if (!user) {
    return <Navigate to={`/${locale}/login`} replace />;
  }

  if (!canAccessDashboard) {
    return <Navigate to={`/${locale}`} replace />;
  }

  return children || <Outlet />;
}
