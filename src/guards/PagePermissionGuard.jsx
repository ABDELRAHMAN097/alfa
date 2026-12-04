import { Navigate, Outlet, useParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import AccessDenied from "@/components/common/AccessDenied";

export default function PagePermissionGuard({ pageKey, children }) {
  const { user, canAccessDashboard, isBlocked, authError, canAccessPage, loading } =
    useAuth();
  const { locale = "ar" } = useParams();
  const isArabic = locale !== "en";

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="flex flex-col items-center gap-3">
          <span className="w-9 h-9 border-3 border-[#88a531] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-gray-500 dark:text-gray-300">
            {isArabic
              ? "جاري التحقق من صلاحية الصفحة..."
              : "Checking page permissions..."}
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
            ? "تم تعطيل هذا الحساب من قِبل الإدارة."
            : "This account has been disabled by the administration.")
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

  if (!canAccessPage(pageKey)) {
    return (
      <AccessDenied
        title={isArabic ? "الصفحة محجوبة عن حسابك" : "Page Access Restricted"}
        message={
          isArabic
            ? "تم حظر الوصول إلى هذه الصفحة لحسابك من قِبل الإدارة (السوبر أدمن). لا يمكنك عرض محتواها أو تعديله."
            : "Access to this page has been restricted for your account by the Super Admin. You cannot view or modify this page."
        }
      />
    );
  }

  return children || <Outlet />;
}
