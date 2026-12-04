import { Navigate, Outlet, useParams } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import AccessDenied from "@/components/common/AccessDenied";

export default function SuperAdminGuard({ children }) {
  const { user, isSuperAdmin, loading } = useAuth();
  const { locale = "ar" } = useParams();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-[#0f141c]">
        <div className="flex flex-col items-center gap-3">
          <span className="w-10 h-10 border-3 border-amber-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm font-semibold text-gray-500">جاري فحص صلاحيات السوبر أدمن...</p>
        </div>
      </div>
    );
  }

  // Not logged in -> redirect to login
  if (!user) {
    return <Navigate to={`/${locale}/login`} replace />;
  }

  // Logged in but not super_admin -> strictly blocked
  if (!isSuperAdmin) {
    return (
      <AccessDenied
        title="صلاحية حصرية للسوبر أدمن"
        message="هذا القسم مخصص حصرياً للمدير العام (Super Admin). تم حظر محاولة العرض أو التعديل على محتوى Landing Page وفقاً للسياسات الأمنية الصارمة للمركز."
        requiredRole="super_admin"
      />
    );
  }

  return children || <Outlet />;
}
