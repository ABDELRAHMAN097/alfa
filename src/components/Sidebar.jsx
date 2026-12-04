import { useState, useEffect, useMemo } from "react";
import { NavLink, Link, useNavigate, useParams, useLocation } from "react-router-dom";
import { HiOutlineChevronDown } from "react-icons/hi";
import { RiLogoutBoxRLine as LogoutIcon } from "react-icons/ri";
import { FiAlertTriangle, FiLogOut } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";

import { menuItems } from "../components/sidebarData";
import { logout as firebaseLogout } from "@/services/authService";
import { useI18n } from "../i18n/i18n/context";
import { useAuth } from "@/context/AuthContext";
import AlfaLogo from "./common/AlfaLogo";

const ROLE_LABELS = {
  super_admin: { ar: "سوبر أدمن", en: "Super Admin" },
  admin: { ar: "أدمن", en: "Admin" },
  doctor: { ar: "دكتور", en: "Doctor" },
  customer: { ar: "مريض / عميل", en: "Customer" },
};

export default function Sidebar({ isOpen, setIsOpen }) {
  const navigate = useNavigate();
  const location = useLocation();
  const { locale = "ar" } = useParams();
  const { t } = useI18n();
  const { user, profile, role, isSuperAdmin, canAccessPage } = useAuth();
  const isArabic = locale !== "en";

  const isCurrentlyInLanding = location.pathname.includes("/dashboard/landing");
  const [landingOpen, setLandingOpen] = useState(isCurrentlyInLanding || true);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  useEffect(() => {
    if (isCurrentlyInLanding) {
      setLandingOpen(true);
    }
  }, [isCurrentlyInLanding]);

  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    try {
      await firebaseLogout();
      localStorage.removeItem("token");
      localStorage.removeItem("talep_user");
      setShowLogoutModal(false);
      toast.success(
        isArabic ? "تم تسجيل الخروج بنجاح" : "Logged out successfully"
      );
      navigate(`/${locale}/login`);
    } catch (error) {
      console.error("Logout error:", error);
      toast.error(
        isArabic ? "حدث خطأ أثناء تسجيل الخروج" : "Error logging out"
      );
    } finally {
      setLoggingOut(false);
    }
  };

  const userName =
    profile?.name ||
    user?.displayName ||
    user?.email?.split("@")[0] ||
    (isArabic ? "المستخدم" : "User");

  const roleSubtitle =
    ROLE_LABELS[role]?.[isArabic ? "ar" : "en"] ||
    (role ? role.replace("_", " ") : isArabic ? "عضو" : "Member");

  const initials = userName
    .split(" ")
    .filter(Boolean)
    .map((name) => name[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

  // Filter menu & submenu dynamically by user's effective page permissions
  const filteredMenuItems = useMemo(() => {
    return menuItems
      .map((item) => {
        if (item.submenu && item.submenu.length > 0) {
          const allowedSubmenu = item.submenu.filter((sub) =>
            canAccessPage(sub.permissionKey)
          );
          if (allowedSubmenu.length === 0) return null;
          return { ...item, submenu: allowedSubmenu };
        }

        if (item.permissionKey && !canAccessPage(item.permissionKey)) {
          return null;
        }
        return item;
      })
      .filter(Boolean);
  }, [canAccessPage]);

  // Unified tab styles: black text in Light Mode, white text in Dark Mode
  const baseTabClass =
    "w-full flex items-center justify-between px-4 py-3 rounded-xl text-sm font-semibold transition-all duration-200 cursor-pointer";
  const inactiveTabClass =
    "text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-white/10";
  const activeTabClass =
    "bg-[#88a531] text-white font-bold shadow-sm shadow-[#88a531]/25";

  return (
    <>
      <aside
        className={`
          fixed
          top-0
          bottom-0
          z-50
          w-[270px]
          bg-white
          dark:bg-[#141b24]
          border-gray-200
          dark:border-gray-800
          shadow-lg
          dark:shadow-black/40
          transition-[width,transform,background-color,border-color]
          duration-300
          ease-in-out

          ${isArabic ? "right-0 border-s" : "left-0 border-e"}

          /* Mobile */
          ${
            isOpen
              ? "translate-x-0"
              : isArabic
                ? "translate-x-full"
                : "-translate-x-full"
          }

          /* Desktop */
          lg:translate-x-0
          ${isOpen ? "lg:w-[270px]" : "lg:w-[20px]"}
        `}
      >
        {/* Desktop Collapse Toggle Handle */}
        <button
          type="button"
          onClick={() => setIsOpen((prev) => !prev)}
          aria-label={isArabic ? "تبديل القائمة الجانبية" : "Toggle sidebar"}
          className="
            absolute
            top-1/2
            -translate-y-1/2
            end-[-8px]
            z-50
            hidden
            lg:flex
            w-3.5
            h-16
            items-center
            justify-center
            bg-white
            dark:bg-[#182230]
            border
            border-gray-200
            dark:border-gray-700
            rounded-md
            shadow-sm
            cursor-pointer
            hover:bg-gray-100
            dark:hover:bg-gray-700
            transition-colors
            duration-200
          "
        >
          <span className="w-1 h-8 rounded-full bg-gray-400 dark:bg-gray-500" />
        </button>

        {/* Sidebar Content */}
        <div
          className={`
            h-full
            flex
            flex-col
            overflow-hidden
            transition-opacity
            duration-200
            ${isOpen ? "opacity-100" : "opacity-0 pointer-events-none"}
          `}
        >
          {/* Top Section */}
          <div className="flex-1 overflow-y-auto px-3 py-4 no-scrollbar">
            {/* Logo */}
            <div className="mb-5 px-1">
              <Link
                to={`/${locale}`}
                className="flex items-center justify-center rounded-xl py-2 px-3 bg-gray-50 dark:bg-white/5 border border-gray-200/80 dark:border-white/10 hover:border-[#88a531]/60 transition"
              >
                <AlfaLogo className="h-11" />
              </Link>
            </div>

            {/* Navigation */}
            <nav className="flex flex-col gap-1.5">
              {filteredMenuItems.map((item) => {
                const Icon = item.icon;
                const itemLabel = isArabic
                  ? item.labelAr || t(item.name)
                  : item.labelEn || t(item.name);

                // Dropdown item (LandingPage sections)
                if (item.submenu && item.submenu.length > 0) {
                  const hasActiveChild = item.submenu.some((sub) =>
                    location.pathname.includes(sub.path)
                  );

                  return (
                    <div key={item.name} className="flex flex-col">
                      <button
                        type="button"
                        onClick={() => setLandingOpen((prev) => !prev)}
                        className={`${baseTabClass} ${
                          hasActiveChild
                            ? "bg-[#88a531]/15 dark:bg-[#88a531]/20 text-gray-900 dark:text-white border border-[#88a531]/40 font-bold"
                            : inactiveTabClass
                        }`}
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={`w-5 h-5 shrink-0 ${
                              hasActiveChild
                                ? "text-[#6d8722] dark:text-[#c2d547]"
                                : "text-gray-800 dark:text-gray-100"
                            }`}
                          />
                          <span className="truncate">{itemLabel}</span>
                        </div>

                        <div className="flex items-center gap-1.5 shrink-0">
                          {isSuperAdmin && (
                            <span className="text-[10px] bg-amber-100 dark:bg-amber-400/20 text-amber-800 dark:text-amber-300 border border-amber-300/60 dark:border-amber-400/30 font-extrabold px-1.5 py-0.5 rounded">
                              Super ⭐
                            </span>
                          )}
                          <HiOutlineChevronDown
                            className={`w-4 h-4 shrink-0 text-gray-700 dark:text-gray-200 transition-transform duration-200 ${
                              landingOpen ? "rotate-180" : ""
                            }`}
                          />
                        </div>
                      </button>

                      {/* Submenu Items */}
                      <AnimatePresence initial={false}>
                        {landingOpen && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            transition={{ duration: 0.22, ease: "easeInOut" }}
                            className="overflow-hidden flex flex-col gap-1 ps-4 pe-1 mt-1.5 border-s-2 border-gray-200 dark:border-gray-700/70 ms-4"
                          >
                            {item.submenu.map((sub) => {
                              const subActive = location.pathname.includes(sub.path);

                              return (
                                <NavLink
                                  key={sub.path}
                                  to={`/${locale}${sub.path}`}
                                  className={`
                                    flex items-center gap-2.5 px-3 py-2 rounded-lg text-xs font-semibold transition-all duration-150
                                    ${
                                      subActive
                                        ? activeTabClass
                                        : "text-gray-900 dark:text-white hover:bg-gray-100 dark:hover:bg-white/10"
                                    }
                                  `}
                                >
                                  <span className="text-sm shrink-0">{sub.icon}</span>
                                  <span className="truncate">
                                    {isArabic ? sub.name : sub.nameEn}
                                  </span>
                                </NavLink>
                              );
                            })}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  );
                }

                // Normal Menu Item (Unified styling across all tabs)
                return (
                  <NavLink
                    key={item.path}
                    to={`/${locale}${item.path}`}
                    className={({ isActive }) =>
                      `${baseTabClass} ${isActive ? activeTabClass : inactiveTabClass}`
                    }
                  >
                    {({ isActive }) => (
                      <>
                        <div className="flex items-center gap-3 min-w-0">
                          <Icon
                            className={`w-5 h-5 shrink-0 ${
                              isActive
                                ? "text-white"
                                : "text-gray-800 dark:text-gray-100"
                            }`}
                          />

                          <span className="truncate">{itemLabel}</span>
                        </div>

                        {item.hasSubmenu && (
                          <HiOutlineChevronDown
                            className={`w-4 h-4 shrink-0 ${
                              isActive
                                ? "text-white"
                                : "text-gray-700 dark:text-gray-200"
                            }`}
                          />
                        )}
                      </>
                    )}
                  </NavLink>
                );
              })}
            </nav>
          </div>

          {/* Bottom Section */}
          <div className="shrink-0 border-t border-gray-200 dark:border-gray-800 pt-2">
            {/* Logout */}
            <div className="px-3">
              <button
                type="button"
                onClick={() => setShowLogoutModal(true)}
                className="
                  w-full
                  flex
                  items-center
                  gap-3
                  px-4
                  py-3
                  rounded-xl
                  text-sm
                  font-semibold
                  text-red-600
                  dark:text-red-400
                  hover:bg-red-50
                  dark:hover:bg-red-500/15
                  hover:text-red-700
                  dark:hover:text-red-300
                  transition-colors
                  duration-200
                  cursor-pointer
                "
              >
                <LogoutIcon className="w-5 h-5 shrink-0" />
                <span>{isArabic ? "تسجيل الخروج" : t("Logout")}</span>
              </button>
            </div>

            {/* User Profile Card */}
            <div className="p-3">
              <div className="w-full flex items-center gap-3 px-3 py-2.5 rounded-xl bg-gray-100 dark:bg-white/5 border border-gray-200 dark:border-white/10">
                {profile?.imageUrl || profile?.avatar || user?.photoURL ? (
                  <img
                    src={profile?.imageUrl || profile?.avatar || user?.photoURL}
                    alt={userName}
                    className="w-10 h-10 shrink-0 rounded-full object-cover border border-gray-300 dark:border-white/20 shadow-sm"
                  />
                ) : (
                  <div className="w-10 h-10 shrink-0 rounded-full bg-[#88a531] flex items-center justify-center text-white font-bold text-sm shadow-sm">
                    {initials || "أ"}
                  </div>
                )}

                <div className="min-w-0 flex flex-col flex-1">
                  <span className="text-sm font-bold text-gray-900 dark:text-white truncate">
                    {userName}
                  </span>

                  <div className="flex items-center gap-1.5 mt-0.5">
                    <span
                      className={`inline-block w-2 h-2 rounded-full shrink-0 ${
                        role === "super_admin"
                          ? "bg-amber-500"
                          : role === "admin"
                          ? "bg-blue-500"
                          : role === "doctor"
                          ? "bg-emerald-500"
                          : "bg-gray-400"
                      }`}
                    />
                    <span className="text-xs text-gray-700 dark:text-gray-300 font-medium truncate">
                      {roleSubtitle}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </aside>

      {/* Glassmorphism Logout Confirmation Modal */}
      <AnimatePresence>
        {showLogoutModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
            dir={isArabic ? "rtl" : "ltr"}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.9, opacity: 0, y: 15 }}
              transition={{ duration: 0.22, ease: "easeOut" }}
              className="bg-white/95 dark:bg-[#161e29]/95 backdrop-blur-2xl border border-white/20 dark:border-gray-700/80 rounded-3xl p-6 sm:p-7 max-w-sm w-full shadow-2xl text-center relative overflow-hidden"
            >
              <div className="mx-auto w-14 h-14 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-500 dark:text-red-400 mb-4 shadow-sm">
                <FiAlertTriangle className="text-2xl" />
              </div>

              <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2">
                {isArabic ? "تأكيد تسجيل الخروج" : "Confirm Logout"}
              </h3>

              <p className="text-xs text-gray-600 dark:text-gray-300 leading-relaxed mb-6">
                {isArabic
                  ? "هل أنت متأكد من رغبتك في تسجيل الخروج من حسابك؟"
                  : "Are you sure you want to log out of your account?"}
              </p>

              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setShowLogoutModal(false)}
                  disabled={loggingOut}
                  className="py-2.5 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-xs font-bold hover:bg-gray-100 dark:hover:bg-gray-700/80 transition cursor-pointer disabled:opacity-50"
                >
                  {isArabic ? "إلغاء" : "Cancel"}
                </button>

                <button
                  type="button"
                  onClick={handleConfirmLogout}
                  disabled={loggingOut}
                  className="py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-bold shadow-md shadow-red-600/25 transition cursor-pointer flex items-center justify-center gap-1.5 disabled:opacity-50"
                >
                  {loggingOut ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <>
                      <FiLogOut className="text-sm" />
                      <span>{isArabic ? "نعم، خروج" : "Yes, Log Out"}</span>
                    </>
                  )}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
