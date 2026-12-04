import {
  HiOutlineChartSquareBar,
  HiOutlineClipboardList,
  HiOutlineCreditCard,
  HiOutlineUsers,
} from "react-icons/hi";
import { FiUser } from "react-icons/fi";
import { TbFileText, TbSettings } from "react-icons/tb";

export const menuItems = [
  {
    name: "Dashboard",
    permissionKey: "dashboard",
    labelAr: "لوحة التحكم",
    labelEn: "Dashboard",
    path: "/dashboard",
    icon: HiOutlineChartSquareBar,
    allowedRoles: ["super_admin", "admin", "doctor"],
  },
  {
    name: "LandingPage",
    labelAr: "أقسام الصفحة الرئيسية",
    labelEn: "Landing Page Sections",
    path: "/dashboard/landing/hero-logo",
    icon: HiOutlineClipboardList,
    hasSubmenu: true,
    allowedRoles: ["super_admin", "admin", "doctor"],
    submenu: [
      {
        id: "hero-logo",
        permissionKey: "landing_hero_logo",
        name: "الهيرو واللوجو",
        nameEn: "Hero & Logo",
        path: "/dashboard/landing/hero-logo",
        icon: "🛡️",
      },
      {
        id: "quick-cards",
        permissionKey: "landing_quick_cards",
        name: "الكروت السريعة",
        nameEn: "Quick Cards",
        path: "/dashboard/landing/quick-cards",
        icon: "⚡",
      },
      {
        id: "about-us",
        permissionKey: "landing_about_us",
        name: "عن المركز",
        nameEn: "About Us",
        path: "/dashboard/landing/about-us",
        icon: "ℹ️",
      },
      {
        id: "services",
        permissionKey: "landing_services",
        name: "خدماتنا",
        nameEn: "Our Services",
        path: "/dashboard/landing/services",
        icon: "🩺",
      },
      {
        id: "doctors",
        permissionKey: "landing_doctors",
        name: "فريق الأطباء",
        nameEn: "Our Doctors",
        path: "/dashboard/landing/doctors",
        icon: "👨‍⚕️",
      },
      {
        id: "testimonials",
        permissionKey: "landing_testimonials",
        name: "آراء العملاء (حد 20)",
        nameEn: "Testimonials (20 Max)",
        path: "/dashboard/landing/testimonials",
        icon: "⭐",
      },
      {
        id: "branches",
        permissionKey: "landing_branches",
        name: "فروعنا",
        nameEn: "Our Branches",
        path: "/dashboard/landing/branches",
        icon: "🏢",
      },
      {
        id: "footer",
        permissionKey: "landing_footer",
        name: "معلومات الفوتر",
        nameEn: "Footer Info",
        path: "/dashboard/landing/footer",
        icon: "📑",
      },
      {
        id: "doctor-applications",
        permissionKey: "landing_doctor_applications",
        name: "طلبات توظيف الدكاترة",
        nameEn: "Doctor Applications",
        path: "/dashboard/landing/doctor-applications",
        icon: "📩",
      },
    ],
  },
  {
    name: "Profile",
    permissionKey: "profile",
    labelAr: "الملف الشخصي",
    labelEn: "Profile",
    path: "/profile",
    icon: FiUser,
    allowedRoles: ["super_admin", "admin", "doctor"],
  },
  {
    name: "Users",
    permissionKey: "users",
    labelAr: "المستخدمون والأدوار",
    labelEn: "Users & Roles",
    path: "/users",
    icon: HiOutlineUsers,
    allowedRoles: ["super_admin", "admin", "doctor"],
  },
  {
    name: "Wallet",
    permissionKey: "wallet",
    labelAr: "المحفظة والفواتير",
    labelEn: "Wallet & Billing",
    path: "/wallet",
    icon: HiOutlineCreditCard,
    hasSubmenu: false,
    allowedRoles: ["super_admin", "admin", "doctor"],
  },
  {
    name: "Reports",
    permissionKey: "reports",
    labelAr: "التقارير الطبية",
    labelEn: "Medical Reports",
    path: "/reports",
    icon: TbFileText,
    allowedRoles: ["super_admin", "admin", "doctor"],
  },
  {
    name: "Settings",
    permissionKey: "setting",
    labelAr: "الإعدادات",
    labelEn: "Settings",
    path: "/setting",
    icon: TbSettings,
    hasSubmenu: false,
    allowedRoles: ["super_admin", "admin", "doctor"],
  },
];

export const pageTitles = {
  "/dashboard": {
    en: "Dashboard",
    ar: "لوحة التحكم",
  },
  "/profile": {
    en: "Profile",
    ar: "الملف الشخصي",
  },
  "/users": {
    en: "Users, Roles & Permissions",
    ar: "المستخدمون والأدوار والصلاحيات",
  },
  "/LandingPage": {
    en: "Landing Page Management",
    ar: "إدارة الصفحة الرئيسية",
  },
  "/dashboard/landing/hero-logo": {
    en: "Hero & Logo",
    ar: "الهيرو واللوجو",
  },
  "/dashboard/landing/quick-cards": {
    en: "Quick Cards",
    ar: "الكروت السريعة",
  },
  "/dashboard/landing/about-us": {
    en: "About Us",
    ar: "عن المركز",
  },
  "/dashboard/landing/services": {
    en: "Our Services",
    ar: "خدماتنا",
  },
  "/dashboard/landing/doctors": {
    en: "Our Doctors",
    ar: "فريق الأطباء",
  },
  "/dashboard/landing/testimonials": {
    en: "Client Testimonials (20 Max)",
    ar: "آراء العملاء (بحد أقصى 20)",
  },
  "/dashboard/landing/branches": {
    en: "Our Branches",
    ar: "فروعنا",
  },
  "/dashboard/landing/footer": {
    en: "Footer Information",
    ar: "معلومات الفوتر",
  },
  "/dashboard/landing/doctor-applications": {
    en: "Doctor Applications",
    ar: "طلبات توظيف الدكاترة",
  },
  "/wallet": {
    en: "Wallet & Billing",
    ar: "المحفظة والفواتير",
  },
  "/reports": {
    en: "Medical Reports",
    ar: "التقارير الطبية",
  },
  "/setting": {
    en: "Settings",
    ar: "الإعدادات",
  },
};
