import { useState, useRef, useEffect } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import {
  FiMenu,
  FiX,
  FiUser,
  FiLogIn,
  FiUserPlus,
  FiLogOut,
  FiLayout,
  FiChevronDown,
  FiAlertTriangle,
  FiShield,
} from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";

import { useI18n } from "@/i18n/i18n/context";
import { useAuth } from "@/context/AuthContext";
import { logout as authLogout } from "@/services/authService";
import AlfaLogo from "./common/AlfaLogo";
import ThemeToggle from "./common/ThemeToggle";

const NAV_ITEMS = [
  ["home", "nav.home", "الرئيسية"],
  ["about", "nav.about", "من نحن؟"],
  ["services", "nav.services", "خدماتنا"],
  ["branches", "nav.branches", "فروعنا"],
  ["contact", "nav.contact", "اتصل بنا"],
];

export default function NavbarLanding() {
  const { locale = "ar" } = useParams();
  const { t } = useI18n();
  const navigate = useNavigate();
  const { user, profile, role, canAccessDashboard } = useAuth();
  const isArabic = locale === "ar";

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [accountDropdownOpen, setAccountDropdownOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);
  const dropdownRef = useRef(null);

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setAccountDropdownOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const closeMenu = () => setMobileMenuOpen(false);

  const scrollToSection = (id) => {
    closeMenu();
    if (id === "home") {
      window.scrollTo({ top: 0, behavior: "smooth" });
      return;
    }
    const element = document.getElementById(id);
    if (element) {
      element.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    }
  };

  // Rule: Only super_admin, admin, and doctor can see or access the Dashboard.
  // Customers/patients and unauthenticated users CANNOT see or access the dashboard.
  const isCustomer = !role || role === "customer";
  const showDashboardButton = canAccessDashboard && !isCustomer;

  const userName =
    profile?.name ||
    user?.displayName ||
    user?.email?.split("@")[0] ||
    (isArabic ? "المستخدم" : "User");

  const roleLabel =
    role === "super_admin"
      ? (isArabic ? "سوبر أدمن ⭐" : "Super Admin ⭐")
      : role === "admin"
      ? (isArabic ? "أدمن 🛡️" : "Admin 🛡️")
      : role === "doctor"
      ? (isArabic ? "دكتور 🩺" : "Doctor 🩺")
      : (isArabic ? "مريض / كستمر 👤" : "Customer / Patient 👤");

  // Handle Logout Confirmation
  const handleConfirmLogout = async () => {
    setLoggingOut(true);
    try {
      await authLogout();
      localStorage.removeItem("token");
      localStorage.removeItem("talep_user");
      setShowLogoutModal(false);
      setAccountDropdownOpen(false);
      closeMenu();
      toast.success(
        isArabic ? "تم تسجيل الخروج بنجاح" : "Logged out successfully"
      );
      navigate(`/${locale}/login`);
    } catch (err) {
      console.error("Logout error:", err);
      toast.error(
        isArabic ? "حدث خطأ أثناء تسجيل الخروج" : "Error logging out"
      );
    } finally {
      setLoggingOut(false);
    }
  };

  return (
    <>
      <motion.header
        initial={{ y: -30, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.4, ease: "easeOut" }}
        className="fixed scroll-mt-20 inset-x-0 top-0 z-50 bg-white/95 dark:bg-[#0f141c]/95 backdrop-blur-md border-b border-gray-100 dark:border-gray-800/80 shadow-xs transition-colors duration-300"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-18 sm:h-20 items-center justify-between">
            {/* Logo */}
            <Link
              to={`/${locale}`}
              onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
              className="flex shrink-0 items-center hover:opacity-95 transition"
            >
              <AlfaLogo />
            </Link>

            {/* Desktop Navigation Links */}
            <nav className="hidden items-center gap-6 lg:flex">
              {NAV_ITEMS.map(([id, key, fallback]) => (
                <motion.button
                  key={id}
                  whileHover={{ y: -2 }}
                  whileTap={{ scale: 0.95 }}
                  type="button"
                  onClick={() => scrollToSection(id)}
                  className="text-sm font-semibold text-gray-700 dark:text-gray-200 hover:text-[#88a531] dark:hover:text-[#c2d547] transition-colors cursor-pointer"
                >
                  {t(key) || fallback}
                </motion.button>
              ))}
            </nav>

            {/* Desktop Actions */}
            <div className="hidden items-center gap-3 md:flex">
              {/* Theme Toggle */}
              <ThemeToggle />

              {/* Language Switch */}
              <Link
                to={`/${isArabic ? "en" : "ar"}`}
                className="px-2.5 py-1.5 text-xs font-bold text-gray-600 dark:text-gray-300 hover:text-[#88a531] dark:hover:text-[#c2d547] transition border border-gray-200 dark:border-gray-700 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800/60"
              >
                {isArabic ? "EN" : "العربية"}
              </Link>

              {/* Simplified Account Dropdown */}
              <div className="relative" ref={dropdownRef}>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  type="button"
                  onClick={() => setAccountDropdownOpen((prev) => !prev)}
                  className={`flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-bold transition border cursor-pointer shadow-xs ${
                    accountDropdownOpen
                      ? "bg-[#88a531] text-white border-[#88a531]"
                      : "bg-gray-50 dark:bg-[#161e29] text-gray-800 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:border-[#88a531]"
                  }`}
                >
                  {user ? (
                    <>
                      <span className="w-5 h-5 rounded-full bg-[#88a531]/20 text-[#88a531] dark:text-[#c2d547] flex items-center justify-center text-[10px] font-black uppercase">
                        {userName.charAt(0)}
                      </span>
                      <span className="max-w-[110px] truncate">{userName}</span>
                    </>
                  ) : (
                    <>
                      <FiUser className="text-sm text-[#88a531]" />
                      <span>{isArabic ? "حسابي" : "Account"}</span>
                    </>
                  )}
                  <FiChevronDown
                    className={`text-xs transition-transform duration-200 ${
                      accountDropdownOpen ? "rotate-180" : ""
                    }`}
                  />
                </motion.button>

                {/* Dropdown Menu */}
                <AnimatePresence>
                  {accountDropdownOpen && (
                    <motion.div
                      initial={{ opacity: 0, y: 8, scale: 0.96 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      exit={{ opacity: 0, y: 8, scale: 0.96 }}
                      transition={{ duration: 0.18 }}
                      className={`absolute ${
                        isArabic ? "left-0" : "right-0"
                      } mt-2 w-56 rounded-2xl bg-white/95 dark:bg-[#161e29]/95 backdrop-blur-xl border border-gray-200/80 dark:border-gray-700 shadow-xl p-2 z-50`}
                      dir={isArabic ? "rtl" : "ltr"}
                    >
                      {!user ? (
                        /* Not Logged In -> Login & Register */
                        <div className="flex flex-col gap-1">
                          <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-800 mb-1">
                            <span className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                              {isArabic ? "الوصول لحسابك" : "Access your account"}
                            </span>
                          </div>

                          <Link
                            to={`/${locale}/login`}
                            onClick={() => setAccountDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-[#88a531]/10 hover:text-[#88a531] transition"
                          >
                            <FiLogIn className="text-sm text-[#88a531]" />
                            <span>{isArabic ? "تسجيل الدخول" : "Login"}</span>
                          </Link>

                          <Link
                            to={`/${locale}/register`}
                            onClick={() => setAccountDropdownOpen(false)}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-[#88a531]/10 hover:text-[#88a531] transition"
                          >
                            <FiUserPlus className="text-sm text-[#88a531]" />
                            <span>{isArabic ? "إنشاء حساب جديد" : "Create Account"}</span>
                          </Link>
                        </div>
                      ) : (
                        /* Logged In -> User Info, Dashboard (if permitted), Logout */
                        <div className="flex flex-col gap-1">
                          {/* User Header */}
                          <div className="px-3 py-2 border-b border-gray-100 dark:border-gray-800 mb-1">
                            <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                              {userName}
                            </p>
                            <span className="inline-block mt-1 text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-[#88a531]/15 text-[#88a531] dark:text-[#c2d547]">
                              {roleLabel}
                            </span>
                          </div>

                          {/* Dashboard Button: ONLY if permitted & NOT customer */}
                          {showDashboardButton && (
                            <Link
                              to={`/${locale}/dashboard`}
                              onClick={() => setAccountDropdownOpen(false)}
                              className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-gray-700 dark:text-gray-200 hover:bg-[#88a531]/10 hover:text-[#88a531] transition"
                            >
                              <FiLayout className="text-sm text-[#88a531]" />
                              <span>{isArabic ? "لوحة التحكم" : "Dashboard"}</span>
                            </Link>
                          )}

                          {/* Logout Button with Confirmation Modal Trigger */}
                          <button
                            type="button"
                            onClick={() => {
                              setAccountDropdownOpen(false);
                              setShowLogoutModal(true);
                            }}
                            className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 transition cursor-pointer text-start w-full"
                          >
                            <FiLogOut className="text-sm" />
                            <span>{isArabic ? "تسجيل الخروج" : "Logout"}</span>
                          </button>
                        </div>
                      )}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>

            {/* Mobile Header Toggle */}
            <div className="flex items-center gap-2 md:hidden">
              {/* Language Switch */}
              <Link
                to={`/${isArabic ? "en" : "ar"}`}
                className="min-w-9 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#161e29] px-2.5 py-1.5 text-xs font-bold text-gray-700 dark:text-gray-200 text-center"
              >
                {isArabic ? "EN" : "العربية"}
              </Link>

              {/* Theme Toggle */}
              <ThemeToggle className="h-9 w-9" />

              {/* Mobile Menu Button */}
              <button
                type="button"
                onClick={() => setMobileMenuOpen((open) => !open)}
                className="flex h-9 w-9 items-center justify-center rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#161e29] text-gray-800 dark:text-gray-200 cursor-pointer"
                aria-label="Toggle menu"
              >
                {mobileMenuOpen ? <FiX size={20} /> : <FiMenu size={20} />}
              </button>
            </div>
          </div>

          {/* Mobile Menu Dropdown Drawer */}
          <AnimatePresence>
            {mobileMenuOpen && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.25, ease: "easeInOut" }}
                className="overflow-hidden border-t border-gray-100 dark:border-gray-800 bg-white dark:bg-[#0f141c] py-4 md:hidden"
              >
                <div className="flex flex-col gap-2">
                  {/* Nav Links */}
                  {NAV_ITEMS.map(([id, key, fallback]) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => scrollToSection(id)}
                      className="rounded-xl px-4 py-2 text-start text-xs font-semibold text-gray-700 dark:text-gray-200 hover:bg-[#88a531]/10 hover:text-[#88a531] transition"
                    >
                      {t(key) || fallback}
                    </button>
                  ))}

                  <div className="my-2 border-t border-gray-100 dark:border-gray-800" />

                  {/* Mobile Auth Actions */}
                  {!user ? (
                    <div className="grid grid-cols-2 gap-2 px-2">
                      <Link
                        to={`/${locale}/login`}
                        onClick={closeMenu}
                        className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-gray-100 dark:bg-gray-800 text-gray-800 dark:text-gray-200 text-xs font-bold hover:bg-[#88a531]/20 transition"
                      >
                        <FiLogIn />
                        <span>{isArabic ? "تسجيل الدخول" : "Login"}</span>
                      </Link>

                      <Link
                        to={`/${locale}/register`}
                        onClick={closeMenu}
                        className="flex items-center justify-center gap-1.5 py-2.5 px-3 rounded-xl bg-[#88a531] text-white text-xs font-bold hover:bg-[#769226] transition shadow-xs"
                      >
                        <FiUserPlus />
                        <span>{isArabic ? "إنشاء حساب" : "Register"}</span>
                      </Link>
                    </div>
                  ) : (
                    <div className="flex flex-col gap-2 px-2">
                      <div className="p-2.5 rounded-xl bg-gray-50 dark:bg-[#161e29] border border-gray-200 dark:border-gray-800 flex items-center justify-between">
                        <span className="text-xs font-bold text-gray-900 dark:text-white truncate">
                          {userName}
                        </span>
                        <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-[#88a531]/15 text-[#88a531]">
                          {roleLabel}
                        </span>
                      </div>

                      {showDashboardButton && (
                        <Link
                          to={`/${locale}/dashboard`}
                          onClick={closeMenu}
                          className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-[#88a531] text-white text-xs font-bold hover:bg-[#769226] transition shadow-xs"
                        >
                          <FiLayout />
                          <span>{isArabic ? "لوحة التحكم" : "Dashboard"}</span>
                        </Link>
                      )}

                      <button
                        type="button"
                        onClick={() => {
                          closeMenu();
                          setShowLogoutModal(true);
                        }}
                        className="flex items-center justify-center gap-2 py-2 px-3 rounded-xl bg-red-500/10 text-red-500 dark:text-red-400 text-xs font-bold hover:bg-red-500/20 transition cursor-pointer"
                      >
                        <FiLogOut />
                        <span>{isArabic ? "تسجيل الخروج" : "Logout"}</span>
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.header>

      {/* Glassmorphism Blurred Logout Confirmation Modal */}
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
              {/* Decorative Glow */}
              <div className="absolute -top-10 -right-10 w-28 h-28 bg-red-500/10 rounded-full blur-2xl pointer-events-none" />

              {/* Icon */}
              <div className="mx-auto w-14 h-14 rounded-2xl bg-red-500/15 border border-red-500/30 flex items-center justify-center text-red-500 dark:text-red-400 mb-4 shadow-sm">
                <FiAlertTriangle className="text-2xl" />
              </div>

              {/* Title */}
              <h3 className="text-lg font-black text-gray-900 dark:text-white mb-2">
                {isArabic ? "تأكيد تسجيل الخروج" : "Confirm Logout"}
              </h3>

              {/* Description */}
              <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed mb-6">
                {isArabic
                  ? "هل أنت متأكد من رغبتك في تسجيل الخروج من حسابك؟ ستحتاج إلى إعادة تسجيل الدخول مرة أخرى للوصول إلى لوحة التحكم."
                  : "Are you sure you want to log out of your account? You will need to log in again to access the system."}
              </p>

              {/* Action Buttons */}
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setShowLogoutModal(false)}
                  disabled={loggingOut}
                  className="py-2.5 px-4 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs font-bold hover:bg-gray-100 dark:hover:bg-gray-700/80 transition cursor-pointer disabled:opacity-50"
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
