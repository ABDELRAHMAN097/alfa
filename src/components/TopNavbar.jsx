import { HiOutlineSearch, HiOutlineMenu } from "react-icons/hi";
import { GrLanguage } from "react-icons/gr";
import { FiUser } from "react-icons/fi";
import { Link } from "react-router-dom";
import { useI18n } from "@/i18n/i18n/context";
import { useAuth } from "@/context/AuthContext";
import ThemeToggle from "./common/ThemeToggle";

const ROLE_LABELS = {
  super_admin: { ar: "سوبر أدمن", en: "Super Admin" },
  admin: { ar: "أدمن", en: "Admin" },
  doctor: { ar: "دكتور", en: "Doctor" },
  customer: { ar: "مريض / عميل", en: "Customer" },
};

export default function TopNavbar({ onMenuClick }) {
  const { switchLocale, locale } = useI18n();
  const { user, profile, role } = useAuth();
  const isArabic = locale !== "en";

  const handleSwitchLocale = () => {
    const newLocale = locale === "en" ? "ar" : "en";
    switchLocale(newLocale);
  };

  const displayName =
    profile?.name ||
    user?.displayName ||
    (isArabic ? "مستخدم" : "User");
  const avatarUrl = profile?.imageUrl || profile?.avatar || user?.photoURL;
  const roleDisplay =
    ROLE_LABELS[role]?.[isArabic ? "ar" : "en"] ||
    (role ? role.replace("_", " ") : isArabic ? "عضو" : "Member");

  return (
    <header className="w-full px-3 sm:px-5 py-2.5 flex items-center justify-between gap-4 bg-white dark:bg-[#141b24] border-b border-gray-200 dark:border-gray-800 transition-colors duration-300">
      <div className="flex items-center gap-3 flex-1">
        {/* Hamburger Menu for Mobile */}
        <button
          type="button"
          onClick={onMenuClick}
          className="lg:hidden p-2 rounded-xl hover:bg-gray-100 dark:hover:bg-white/10 text-gray-800 dark:text-white transition cursor-pointer"
          aria-label="Toggle Menu"
        >
          <HiOutlineMenu className="w-6 h-6" />
        </button>

        <div className="relative flex-1 max-w-sm md:max-w-xl">
          <HiOutlineSearch className="absolute start-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-400" />

          <input
            type="text"
            placeholder={isArabic ? "بحث..." : "Search..."}
            className="w-full bg-gray-100 dark:bg-[#182230] border border-gray-200 dark:border-gray-700 rounded-xl ps-10 pe-4 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:border-[#88a531] transition"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 md:gap-3">
        {/* Theme Toggle */}
        <ThemeToggle className="h-9 w-9 sm:h-10 sm:w-10" />

        {/* Language Switcher */}
        <button
          type="button"
          onClick={handleSwitchLocale}
          title={isArabic ? "Switch to English" : "التبديل للعربية"}
          className="flex items-center gap-1.5 px-2.5 py-2 bg-gray-50 dark:bg-[#182230] border border-gray-200 dark:border-gray-700 text-gray-800 dark:text-gray-100 rounded-xl hover:border-[#88a531] hover:text-[#88a531] dark:hover:text-[#c2d547] transition cursor-pointer text-xs font-bold"
        >
          <GrLanguage className="w-4 h-4 shrink-0" />
          <span className="hidden sm:inline">{isArabic ? "EN" : "العربية"}</span>
        </button>

        {/* Profile Pill */}
        <div className="flex items-center gap-3">
          <Link
            to={`/${locale}/profile`}
            className="flex items-center gap-2.5 hover:opacity-90 transition"
          >
            <div className="text-end hidden sm:block">
              <p className="text-[11px] font-semibold text-gray-500 dark:text-gray-400">
                {roleDisplay}
              </p>
              <p className="font-bold text-gray-900 dark:text-white text-sm truncate max-w-[140px]">
                {displayName}
              </p>
            </div>
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt={displayName}
                className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl object-cover border border-gray-200 dark:border-gray-700"
              />
            ) : (
              <div className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#88a531]/15 text-[#6d8722] dark:text-[#c2d547] border border-[#88a531]/30 flex items-center justify-center font-bold text-sm">
                {displayName?.charAt(0)?.toUpperCase() || <FiUser size={18} />}
              </div>
            )}
          </Link>
        </div>
      </div>
    </header>
  );
}
