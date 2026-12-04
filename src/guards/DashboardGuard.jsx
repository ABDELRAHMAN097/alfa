import { Navigate, Outlet, useParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import AccessDenied from "@/components/common/AccessDenied";

export default function DashboardGuard({ children }) {
  const { user, canAccessDashboard, loading } = useAuth();
  const { locale = "ar" } = useParams();
  const isArabic = locale !== "en";

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0f141c]">
        <div className="flex flex-col items-center gap-3">
          <span className="w-10 h-10 border-3 border-[#88a531] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-gray-500 dark:text-gray-300">
            {isArabic
              ? "جاري التحقق من الصلاحيات..."
              : "Verifying permissions..."}
          </p>
        </div>
      </div>
    );
  }

  // Not logged in -> redirect to login
  if (!user) {
    return <Navigate to={`/${locale}/login`} replace />;
  }

  // Logged in but not in DASHBOARD_ROLES (e.g. customer)
  if (!canAccessDashboard) {
    return (
      <AccessDenied
        title={isArabic ? "دخول الداشبورد محظور" : "Dashboard Access Denied"}
        message={
          isArabic
            ? "لوحة التحكم مخصصة فقط للأدوار المعتمدة (سوبر أدمن، أدمن، دكتور). حسابك الحالي لا يمتلك صلاحية الدخول."
            : "The dashboard is restricted to authorized roles (Super Admin, Admin, Doctor). Your current account does not have access."
        }
      />
    );
  }

  return children || <Outlet />;
}
