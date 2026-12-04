export const ROLES = {
  SUPER_ADMIN: "super_admin",
  ADMIN: "admin",
  DOCTOR: "doctor",
  CUSTOMER: "customer",
};

export const DASHBOARD_ROLES = [
  ROLES.SUPER_ADMIN,
  ROLES.ADMIN,
  ROLES.DOCTOR,
];

/**
 * Normalizes role strings from Firestore / manual edits (handles casing/spaces/variants).
 */
export function normalizeRole(rawRole, isAdminFlag = false) {
  if (!rawRole && isAdminFlag) return ROLES.ADMIN;
  const clean = String(rawRole || "")
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_");

  if (
    clean === "super_admin" ||
    clean === "superadmin" ||
    clean === "super"
  ) {
    return ROLES.SUPER_ADMIN;
  }
  if (clean === "admin" || clean === "administrator") {
    return ROLES.ADMIN;
  }
  if (clean === "doctor" || clean === "dr") {
    return ROLES.DOCTOR;
  }
  return ROLES.CUSTOMER;
}

export const ROLE_META = {
  super_admin: {
    key: "super_admin",
    ar: "سوبر أدمن",
    en: "Super Admin",
    badgeClass:
      "bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30",
  },
  admin: {
    key: "admin",
    ar: "أدمن",
    en: "Admin",
    badgeClass:
      "bg-blue-500/15 text-blue-700 dark:text-blue-300 border-blue-500/30",
  },
  doctor: {
    key: "doctor",
    ar: "دكتور",
    en: "Doctor",
    badgeClass:
      "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30",
  },
  customer: {
    key: "customer",
    ar: "مريض / عميل",
    en: "Customer",
    badgeClass:
      "bg-gray-500/15 text-gray-700 dark:text-gray-300 border-gray-500/30",
  },
};

export const CONTROLLABLE_PAGES = [
  // Core Dashboard Pages
  {
    key: "dashboard",
    path: "/dashboard",
    labelAr: "لوحة التحكم الرئيسية",
    labelEn: "Main Dashboard",
    category: "core",
    defaultRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DOCTOR],
  },
  {
    key: "profile",
    path: "/profile",
    labelAr: "الملف الشخصي",
    labelEn: "Profile",
    category: "core",
    defaultRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DOCTOR],
  },
  {
    key: "users",
    path: "/users",
    labelAr: "المستخدمون والأدوار والصلاحيات",
    labelEn: "Users, Roles & Permissions",
    category: "core",
    defaultRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN],
  },
  {
    key: "wallet",
    path: "/wallet",
    labelAr: "المحفظة والفواتير",
    labelEn: "Wallet & Billing",
    category: "core",
    defaultRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN],
  },
  {
    key: "reports",
    path: "/reports",
    labelAr: "التقارير الطبية",
    labelEn: "Medical Reports",
    category: "core",
    defaultRoles: [ROLES.SUPER_ADMIN, ROLES.ADMIN, ROLES.DOCTOR],
  },
  {
    key: "setting",
    path: "/setting",
    labelAr: "الإعدادات",
    labelEn: "Settings",
    category: "core",
    defaultRoles: [ROLES.SUPER_ADMIN],
  },

  // Landing Page Sections
  {
    key: "landing_hero_logo",
    path: "/dashboard/landing/hero-logo",
    labelAr: "الهيرو واللوجو",
    labelEn: "Hero & Logo",
    category: "landing",
    defaultRoles: [ROLES.SUPER_ADMIN],
  },
  {
    key: "landing_quick_cards",
    path: "/dashboard/landing/quick-cards",
    labelAr: "الكروت السريعة",
    labelEn: "Quick Cards",
    category: "landing",
    defaultRoles: [ROLES.SUPER_ADMIN],
  },
  {
    key: "landing_about_us",
    path: "/dashboard/landing/about-us",
    labelAr: "عن المركز",
    labelEn: "About Us",
    category: "landing",
    defaultRoles: [ROLES.SUPER_ADMIN],
  },
  {
    key: "landing_services",
    path: "/dashboard/landing/services",
    labelAr: "خدماتنا",
    labelEn: "Our Services",
    category: "landing",
    defaultRoles: [ROLES.SUPER_ADMIN],
  },
  {
    key: "landing_doctors",
    path: "/dashboard/landing/doctors",
    labelAr: "فريق الأطباء",
    labelEn: "Our Doctors",
    category: "landing",
    defaultRoles: [ROLES.SUPER_ADMIN],
  },
  {
    key: "landing_testimonials",
    path: "/dashboard/landing/testimonials",
    labelAr: "آراء العملاء (حد 20)",
    labelEn: "Testimonials (20 Max)",
    category: "landing",
    defaultRoles: [ROLES.SUPER_ADMIN],
  },
  {
    key: "landing_branches",
    path: "/dashboard/landing/branches",
    labelAr: "فروعنا",
    labelEn: "Our Branches",
    category: "landing",
    defaultRoles: [ROLES.SUPER_ADMIN],
  },
  {
    key: "landing_footer",
    path: "/dashboard/landing/footer",
    labelAr: "معلومات الفوتر",
    labelEn: "Footer Info",
    category: "landing",
    defaultRoles: [ROLES.SUPER_ADMIN],
  },
  {
    key: "landing_doctor_applications",
    path: "/dashboard/landing/doctor-applications",
    labelAr: "طلبات توظيف الدكاترة",
    labelEn: "Doctor Applications",
    category: "landing",
    defaultRoles: [ROLES.SUPER_ADMIN],
  },
];

export const ALL_PAGE_KEYS = CONTROLLABLE_PAGES.map((p) => p.key);

/**
 * Returns the default allowed page keys for a given role.
 */
export function getDefaultAllowedPagesForRole(role) {
  if (!role || !DASHBOARD_ROLES.includes(role)) {
    return [];
  }
  return CONTROLLABLE_PAGES.filter((page) =>
    page.defaultRoles.includes(role)
  ).map((p) => p.key);
}

/**
 * Resolves the effective allowed page keys array for a user document.
 */
export function getEffectiveAllowedPages(userDoc) {
  const role = normalizeRole(userDoc?.role, userDoc?.isAdmin);

  if (!DASHBOARD_ROLES.includes(role)) {
    return [];
  }

  if (role === ROLES.SUPER_ADMIN) {
    return [...ALL_PAGE_KEYS];
  }

  const blocked = Array.isArray(userDoc?.blockedPages)
    ? userDoc.blockedPages
    : [];

  if (Array.isArray(userDoc?.allowedPages)) {
    return userDoc.allowedPages.filter(
      (key) => ALL_PAGE_KEYS.includes(key) && !blocked.includes(key)
    );
  }

  return getDefaultAllowedPagesForRole(role).filter(
    (key) => !blocked.includes(key)
  );
}

/**
 * Checks if a user can access a specific page key.
 */
export function canUserAccessPage(userDoc, pageKey) {
  if (!userDoc || !pageKey) return false;
  const role = normalizeRole(userDoc.role, userDoc.isAdmin);
  if (!role || !DASHBOARD_ROLES.includes(role)) return false;
  if (role === ROLES.SUPER_ADMIN) return true;

  if (
    Array.isArray(userDoc.blockedPages) &&
    userDoc.blockedPages.includes(pageKey)
  ) {
    return false;
  }

  if (Array.isArray(userDoc.allowedPages)) {
    return userDoc.allowedPages.includes(pageKey);
  }

  const pageMeta = CONTROLLABLE_PAGES.find((p) => p.key === pageKey);
  return pageMeta ? pageMeta.defaultRoles.includes(role) : false;
}
