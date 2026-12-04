import { Outlet, useLocation, useParams } from "react-router-dom";
import { useEffect, useState } from "react";
import Sidebar from "../components/Sidebar";
import TopNavbar from "../components/TopNavbar";
import { pageTitles } from "../components/sidebarData";
import { useI18n } from "@/i18n/i18n/context";

export default function DashboardLayout({ children }) {
  const location = useLocation();
  const { locale = "ar" } = useParams();
  const { t } = useI18n();

  const currentPage = location.pathname.split("/").pop();
  const pathWithoutLocale = location.pathname.replace(/^\/(ar|en)/, "");

  const translatedPage = t(`pages.${currentPage}`);
  const hasPageTranslation =
    translatedPage && translatedPage !== `pages.${currentPage}`;

  const currentTitle =
    pageTitles[pathWithoutLocale]?.[locale] ||
    pageTitles[`/${currentPage}`]?.[locale] ||
    (hasPageTranslation ? translatedPage : null) ||
    pageTitles["/dashboard"]?.[locale] ||
    "Dashboard";

  const [isSidebarOpen, setIsSidebarOpen] = useState(
    window.innerWidth >= 1024
  );

  useEffect(() => {
    const handleResize = () => {
      setIsSidebarOpen(window.innerWidth >= 1024);
    };

    window.addEventListener("resize", handleResize);

    return () => {
      window.removeEventListener("resize", handleResize);
    };
  }, []);

  return (
    <div className="min-h-screen w-full flex bg-gray-50 dark:bg-[#0f141c] text-gray-900 dark:text-white transition-colors duration-300">
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <Sidebar
        isOpen={isSidebarOpen}
        setIsOpen={setIsSidebarOpen}
      />

      <div
        className={`flex-1 min-w-0 min-h-screen flex flex-col transition-all duration-300 ${
          isSidebarOpen ? "lg:ms-[270px]" : "lg:ms-[20px]"
        }`}
      >
        <TopNavbar
          onMenuClick={() => setIsSidebarOpen(!isSidebarOpen)}
        />

        <section className="flex items-center mx-2 sm:mx-4 my-4 p-3 sm:p-4 bg-white dark:bg-[#141b24] border border-gray-200 dark:border-gray-800 rounded-xl shadow-xs transition-colors duration-300">
          <h2 className="text-base sm:text-lg md:text-2xl font-bold text-gray-900 dark:text-white truncate">
            {currentTitle}
          </h2>
        </section>

        <main className="flex-1 px-2 sm:px-4">
          {children || <Outlet />}
        </main>
      </div>
    </div>
  );
}
