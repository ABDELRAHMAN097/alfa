import {
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
} from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  FiSearch,
  FiRefreshCw,
  FiChevronLeft,
  FiChevronRight,
  FiShield,
  FiLock,
  FiUnlock,
  FiCheck,
  FiX,
  FiSliders,
  FiUsers,
  FiPhone,
  FiMail,
  FiCopy,
  FiRotateCcw,
} from "react-icons/fi";
import { toast } from "react-toastify";

import { useI18n } from "@/i18n/i18n/context";
import { useAuth } from "@/context/AuthContext";
import {
  ROLES,
  DASHBOARD_ROLES,
  ROLE_META,
  CONTROLLABLE_PAGES,
  ALL_PAGE_KEYS,
  getDefaultAllowedPagesForRole,
  getEffectiveAllowedPages,
} from "@/config/permissions";
import {
  USERS_PAGE_SIZE,
  fetchUsersCount,
  fetchUsersPage,
  searchUsers,
  updateUserAccess,
} from "@/services/userService";

export default function Users() {
  const { locale } = useI18n();
  const { user: currentUser, isSuperAdmin } = useAuth();
  const isArabic = locale !== "en";

  // Search & Filter State
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [searchField, setSearchField] = useState("all"); // "all" | "name" | "phone" | "email"
  const [roleFilter, setRoleFilter] = useState("all");

  // Pagination & Data State
  const [users, setUsers] = useState([]);
  const [totalCount, setTotalCount] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);

  // Cursor history & in-memory page cache to avoid redundant DB reads
  const pageCursorsRef = useRef({ 1: null });
  const pageCacheRef = useRef(new Map());

  // Permissions Modal State
  const [editingUser, setEditingUser] = useState(null);
  const [draftRole, setDraftRole] = useState(ROLES.CUSTOMER);
  const [draftAllowedPages, setDraftAllowedPages] = useState([]);
  const [draftDisabled, setDraftDisabled] = useState(false);
  const [savingAccess, setSavingAccess] = useState(false);

  const resetPagination = useCallback(() => {
    setCurrentPage(1);
    pageCursorsRef.current = { 1: null };
    pageCacheRef.current.clear();
  }, []);

  // Debounce search input (350ms)
  useEffect(() => {
    const timer = setTimeout(() => {
      const next = searchTerm.trim();
      setDebouncedSearch((prev) => {
        if (prev !== next) {
          resetPagination();
        }
        return next;
      });
    }, 350);
    return () => clearTimeout(timer);
  }, [searchTerm, resetPagination]);

  // Fetch total count once per roleFilter change
  useEffect(() => {
    let active = true;
    fetchUsersCount(roleFilter).then((count) => {
      if (active) setTotalCount(count);
    });
    return () => {
      active = false;
    };
  }, [roleFilter]);

  const loadPage = useCallback(
    async (pageNumber, forceRefresh = false) => {
      setLoading(true);
      try {
        // Search mode -> targeted prefix query capped at 25
        if (debouncedSearch) {
          const result = await searchUsers({
            searchTerm: debouncedSearch,
            searchField,
            roleFilter,
            pageSize: USERS_PAGE_SIZE,
          });
          setUsers(result.users);
          setHasMore(false);
          return;
        }

        // Paginated mode -> check in-memory cache first
        const cacheKey = `${roleFilter}_${pageNumber}`;
        if (!forceRefresh && pageCacheRef.current.has(cacheKey)) {
          const cached = pageCacheRef.current.get(cacheKey);
          setUsers(cached.users);
          setHasMore(cached.hasMore);
          return;
        }

        const cursorDoc = pageCursorsRef.current[pageNumber] || null;
        const result = await fetchUsersPage({
          cursorDoc,
          roleFilter,
          pageSize: USERS_PAGE_SIZE,
        });

        pageCacheRef.current.set(cacheKey, {
          users: result.users,
          hasMore: result.hasMore,
        });

        if (result.hasMore && result.lastDoc) {
          pageCursorsRef.current[pageNumber + 1] = result.lastDoc;
        }

        setUsers(result.users);
        setHasMore(result.hasMore);
      } catch (err) {
        console.error("Failed to load users:", err);
        toast.error(
          isArabic
            ? "تعذر تحميل قائمة المستخدمين"
            : "Failed to load users list"
        );
      } finally {
        setLoading(false);
      }
    },
    [debouncedSearch, searchField, roleFilter, isArabic]
  );

  useEffect(() => {
    let active = true;
    Promise.resolve().then(() => {
      if (active) {
        loadPage(currentPage);
      }
    });
    return () => {
      active = false;
    };
  }, [currentPage, loadPage]);

  const handleRefresh = useCallback(() => {
    pageCacheRef.current.clear();
    pageCursorsRef.current = { 1: null };
    setCurrentPage(1);
    fetchUsersCount(roleFilter).then(setTotalCount);
    loadPage(1, true);
  }, [roleFilter, loadPage]);

  const handleNextPage = useCallback(() => {
    if (!hasMore || loading) return;
    setCurrentPage((prev) => prev + 1);
  }, [hasMore, loading]);

  const handlePrevPage = useCallback(() => {
    if (currentPage <= 1 || loading) return;
    setCurrentPage((prev) => prev - 1);
  }, [currentPage, loading]);

  // Open Permissions Modal
  const openPermissionsModal = useCallback((targetUser) => {
    const targetRole = targetUser.role || ROLES.CUSTOMER;
    setEditingUser(targetUser);
    setDraftRole(targetRole);
    setDraftAllowedPages(getEffectiveAllowedPages(targetUser));
    setDraftDisabled(Boolean(targetUser.disabled));
  }, []);

  const closePermissionsModal = useCallback(() => {
    if (savingAccess) return;
    setEditingUser(null);
  }, [savingAccess]);

  // When role changes inside modal, update default pages automatically
  const handleDraftRoleChange = useCallback((newRole) => {
    setDraftRole(newRole);
    if (newRole === ROLES.SUPER_ADMIN) {
      setDraftAllowedPages([...ALL_PAGE_KEYS]);
    } else if (!DASHBOARD_ROLES.includes(newRole)) {
      setDraftAllowedPages([]);
    } else {
      setDraftAllowedPages(getDefaultAllowedPagesForRole(newRole));
    }
  }, []);

  const handleTogglePage = useCallback(
    (pageKey) => {
      if (draftRole === ROLES.SUPER_ADMIN || !DASHBOARD_ROLES.includes(draftRole)) {
        return;
      }
      setDraftAllowedPages((prev) =>
        prev.includes(pageKey)
          ? prev.filter((k) => k !== pageKey)
          : [...prev, pageKey]
      );
    },
    [draftRole]
  );

  const handleAllowAllPages = useCallback(() => {
    if (!DASHBOARD_ROLES.includes(draftRole)) return;
    setDraftAllowedPages([...ALL_PAGE_KEYS]);
  }, [draftRole]);

  const handleBlockAllPages = useCallback(() => {
    if (draftRole === ROLES.SUPER_ADMIN) return;
    setDraftAllowedPages([]);
  }, [draftRole]);

  const handleResetDefaults = useCallback(() => {
    setDraftAllowedPages(getDefaultAllowedPagesForRole(draftRole));
  }, [draftRole]);

  const handleSavePermissions = useCallback(async () => {
    if (!editingUser) return;

    const isSelfTarget =
      editingUser.uid === currentUser?.uid || editingUser.id === currentUser?.uid;

    // Prevent non-super-admin from promoting to super_admin, editing super_admin, or editing own privileges
    if (!isSuperAdmin && (isSelfTarget || editingUser.role === ROLES.SUPER_ADMIN || draftRole === ROLES.SUPER_ADMIN)) {
      toast.error(
        isArabic
          ? "فقط السوبر أدمن يمكنه تعديل صلاحيات هذا الحساب"
          : "Only Super Admin can manage this account's permissions"
      );
      return;
    }

    // Prevent currently logged in user from accidentally revoking or disabling their own super_admin account
    if (
      isSelfTarget &&
      (draftRole !== editingUser.role || draftDisabled)
    ) {
      toast.warning(
        isArabic
          ? "لا يمكنك خفض صلاحية حسابك الحالي أو تعطيله بنفسك"
          : "You cannot demote or disable your own active account"
      );
      return;
    }

    setSavingAccess(true);
    try {
      const finalAllowed =
        draftRole === ROLES.SUPER_ADMIN
          ? [...ALL_PAGE_KEYS]
          : DASHBOARD_ROLES.includes(draftRole)
          ? draftAllowedPages
          : [];

      const finalBlocked =
        draftRole === ROLES.SUPER_ADMIN
          ? []
          : ALL_PAGE_KEYS.filter((k) => !finalAllowed.includes(k));

      const updatedUser = await updateUserAccess(editingUser, {
        role: draftRole,
        allowedPages: finalAllowed,
        blockedPages: finalBlocked,
        disabled: isSelfTarget ? false : draftDisabled,
      });

      // Update local state & cache in-place to save DB reads
      setUsers((prev) =>
        prev.map((u) =>
          u.id === updatedUser.id ? { ...u, ...updatedUser } : u
        )
      );
      const cacheKey = `${roleFilter}_${currentPage}`;
      if (pageCacheRef.current.has(cacheKey)) {
        const entry = pageCacheRef.current.get(cacheKey);
        pageCacheRef.current.set(cacheKey, {
          ...entry,
          users: entry.users.map((u) =>
            u.id === updatedUser.id ? { ...u, ...updatedUser } : u
          ),
        });
      }

      toast.success(
        isArabic
          ? `تم حفظ صلاحيات (${updatedUser.name}) بنجاح!`
          : `Permissions saved for ${updatedUser.name}!`
      );
      setEditingUser(null);
    } catch (err) {
      console.error("Save permissions error:", err);
      toast.error(
        err?.message ||
          (isArabic ? "فشل حفظ الصلاحيات" : "Failed to save permissions")
      );
    } finally {
      setSavingAccess(false);
    }
  }, [
    editingUser,
    draftRole,
    draftAllowedPages,
    draftDisabled,
    isSuperAdmin,
    currentUser?.uid,
    roleFilter,
    currentPage,
    isArabic,
  ]);

  // Memoized grouped pages for the permissions modal
  const groupedPages = useMemo(() => {
    return {
      core: CONTROLLABLE_PAGES.filter((p) => p.category === "core"),
      landing: CONTROLLABLE_PAGES.filter((p) => p.category === "landing"),
    };
  }, []);

  // Memoized search placeholder
  const searchPlaceholder = useMemo(() => {
    if (searchField === "phone") {
      return isArabic
        ? "ابحث برقم التليفون (مثال: 010)..."
        : "Search by phone number...";
    }
    if (searchField === "email") {
      return isArabic
        ? "ابحث بالبريد الإلكتروني..."
        : "Search by email address...";
    }
    if (searchField === "name") {
      return isArabic ? "ابحث باسم المستخدم..." : "Search by user name...";
    }
    return isArabic
      ? "ابحث بالاسم أو رقم التليفون أو البريد الإلكتروني..."
      : "Search by name, phone, or email...";
  }, [searchField, isArabic]);

  // Memoized range label
  const rangeLabel = useMemo(() => {
    if (users.length === 0) return isArabic ? "0 مستخدم" : "0 users";
    const start = (currentPage - 1) * USERS_PAGE_SIZE + 1;
    const end = start + users.length - 1;
    return isArabic
      ? `عرض ${start} - ${end}${totalCount !== null ? ` من أصل ${totalCount}` : ""}`
      : `Showing ${start} - ${end}${totalCount !== null ? ` of ${totalCount}` : ""}`;
  }, [users.length, currentPage, totalCount, isArabic]);

  const handleCopy = useCallback(
    (text) => {
      if (!text) return;
      navigator.clipboard?.writeText(text);
      toast.info(isArabic ? `تم النسخ: ${text}` : `Copied: ${text}`);
    },
    [isArabic]
  );

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-10">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-200 dark:border-gray-800 pb-5">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2.5">
            <span className="w-10 h-10 rounded-xl bg-[#88a531]/15 text-[#88a531] flex items-center justify-center">
              <FiUsers />
            </span>
            <span>
              {isArabic
                ? "إدارة المستخدمين والأدوار والصلاحيات"
                : "Users, Roles & Page Access Control"}
            </span>
          </h1>
          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
            {isArabic
              ? "تحكم كامل في دور كل مستخدم والصفحات المصرح له بالوصول إليها أو حجبها (25 مستخدم كحد أقصى في الصفحة)."
              : "Control each user's role and allowed/blocked dashboard pages (up to 25 users per page)."}
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start md:self-auto">
          {totalCount !== null && (
            <div className="px-3.5 py-2 rounded-xl bg-white dark:bg-[#182230] border border-gray-200 dark:border-gray-700 text-xs font-bold text-gray-800 dark:text-gray-200 shadow-xs">
              {isArabic
                ? `إجمالي المستخدمين: ${totalCount}`
                : `Total Users: ${totalCount}`}
            </div>
          )}

          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[#88a531] hover:bg-[#738f25] rounded-xl shadow-sm transition disabled:opacity-50 cursor-pointer"
          >
            <FiRefreshCw className={loading ? "animate-spin" : ""} />
            <span>{isArabic ? "تحديث البيانات" : "Refresh"}</span>
          </button>
        </div>
      </div>

      {/* Role Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {[
          { key: "all", ar: "جميع المستخدمين", en: "All Users" },
          { key: ROLES.SUPER_ADMIN, ar: "سوبر أدمن ⭐", en: "Super Admin ⭐" },
          { key: ROLES.ADMIN, ar: "أدمن 🛡️", en: "Admin 🛡️" },
          { key: ROLES.DOCTOR, ar: "دكتور 🩺", en: "Doctor 🩺" },
          { key: ROLES.CUSTOMER, ar: "مريض / عميل 👤", en: "Customer 👤" },
        ].map((tab) => {
          const active = roleFilter === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => {
                resetPagination();
                setRoleFilter(tab.key);
              }}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                active
                  ? "bg-[#88a531] text-white border-[#88a531] shadow-sm"
                  : "bg-white dark:bg-[#182230] text-gray-800 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:border-[#88a531]"
              }`}
            >
              {isArabic ? tab.ar : tab.en}
            </button>
          );
        })}
      </div>

      {/* Search Bar + Search Type Dropdown (Directly above table) */}
      <div className="bg-white dark:bg-[#141b24] border border-gray-200 dark:border-gray-800 rounded-2xl p-4 shadow-xs">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          {/* Search Input */}
          <div className="relative flex-1">
            <FiSearch className="absolute top-1/2 -translate-y-1/2 start-3.5 text-gray-400 text-base" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={searchPlaceholder}
              className="w-full h-11 ps-10 pe-9 text-sm rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#182230] text-gray-900 dark:text-white placeholder-gray-400 outline-none focus:border-[#88a531] transition"
            />
            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute top-1/2 -translate-y-1/2 end-3 text-gray-400 hover:text-gray-700 dark:hover:text-white cursor-pointer"
                aria-label="Clear search"
              >
                <FiX />
              </button>
            )}
          </div>

          {/* Search By Dropdown */}
          <div className="flex items-center gap-2 shrink-0">
            <label
              htmlFor="searchFieldSelect"
              className="text-xs font-bold text-gray-600 dark:text-gray-300 whitespace-nowrap"
            >
              {isArabic ? "بحث بواسطة:" : "Search by:"}
            </label>
            <select
              id="searchFieldSelect"
              value={searchField}
              onChange={(e) => {
                resetPagination();
                setSearchField(e.target.value);
              }}
              className="h-11 px-3.5 text-xs sm:text-sm font-bold rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#182230] text-gray-900 dark:text-white outline-none focus:border-[#88a531] cursor-pointer"
            >
              <option value="all">
                {isArabic ? "الكل (الاسم / الهاتف / البريد)" : "All Fields"}
              </option>
              <option value="name">
                {isArabic ? "الاسم" : "Name"}
              </option>
              <option value="phone">
                {isArabic ? "رقم التليفون" : "Phone Number"}
              </option>
              <option value="email">
                {isArabic ? "البريد الإلكتروني" : "Email Address"}
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Users Table */}
      <div className="bg-white dark:bg-[#141b24] border border-gray-200 dark:border-gray-800 rounded-2xl shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-start border-collapse">
            <thead>
              <tr className="bg-gray-50 dark:bg-[#182230] border-b border-gray-200 dark:border-gray-800 text-[11px] font-extrabold uppercase tracking-wide text-gray-600 dark:text-gray-300">
                <th className="py-3.5 px-4 text-start">#</th>
                <th className="py-3.5 px-4 text-start">
                  {isArabic ? "المستخدم" : "User"}
                </th>
                <th className="py-3.5 px-4 text-start">
                  {isArabic ? "البريد الإلكتروني" : "Email"}
                </th>
                <th className="py-3.5 px-4 text-start">
                  {isArabic ? "رقم التليفون" : "Phone"}
                </th>
                <th className="py-3.5 px-4 text-start">
                  {isArabic ? "الدور" : "Role"}
                </th>
                <th className="py-3.5 px-4 text-start">
                  {isArabic ? "صلاحيات الصفحات" : "Page Access"}
                </th>
                <th className="py-3.5 px-4 text-center">
                  {isArabic ? "التحكم" : "Actions"}
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100 dark:divide-gray-800/80 text-sm">
              {loading ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center">
                    <div className="flex flex-col items-center gap-3">
                      <span className="w-8 h-8 border-3 border-[#88a531] border-t-transparent rounded-full animate-spin" />
                      <span className="text-xs font-semibold text-gray-500 dark:text-gray-400">
                        {isArabic
                          ? "جاري تحميل المستخدمين..."
                          : "Loading users..."}
                      </span>
                    </div>
                  </td>
                </tr>
              ) : users.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-14 text-center">
                    <div className="flex flex-col items-center gap-2 text-gray-500 dark:text-gray-400">
                      <FiUsers className="text-3xl opacity-50" />
                      <p className="text-sm font-bold text-gray-800 dark:text-white">
                        {isArabic
                          ? "لا يوجد مستخدمون مطابقون"
                          : "No matching users found"}
                      </p>
                      <p className="text-xs">
                        {isArabic
                          ? "جرب تغيير كلمات البحث أو فلتر الدور."
                          : "Try adjusting your search query or role filter."}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                users.map((u, idx) => {
                  const rowNum = (currentPage - 1) * USERS_PAGE_SIZE + idx + 1;
                  const roleInfo = ROLE_META[u.role] || ROLE_META.customer;
                  const effective = getEffectiveAllowedPages(u);
                  const blockedCount =
                    u.role === ROLES.SUPER_ADMIN
                      ? 0
                      : ALL_PAGE_KEYS.length - effective.length;

                  const initials = (u.name || "U")
                    .split(" ")
                    .filter(Boolean)
                    .map((n) => n[0])
                    .slice(0, 2)
                    .join("")
                    .toUpperCase();

                  const isSelf =
                    u.uid === currentUser?.uid || u.id === currentUser?.uid;
                  const canEditTarget =
                    isSuperAdmin || (!isSelf && u.role !== ROLES.SUPER_ADMIN);

                  return (
                    <tr
                      key={u.id}
                      className="hover:bg-gray-50/80 dark:hover:bg-white/[0.03] transition-colors"
                    >
                      <td className="py-3.5 px-4 text-xs font-bold text-gray-500 dark:text-gray-400">
                        {rowNum}
                      </td>

                      {/* User */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-3 min-w-[180px]">
                          {u.imageUrl || u.avatar || u.photo ? (
                            <img
                              src={u.imageUrl || u.avatar || u.photo}
                              alt={u.name}
                              className="w-9 h-9 rounded-full object-cover border border-gray-200 dark:border-gray-700 shrink-0"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-[#88a531]/15 text-[#6d8722] dark:text-[#c2d547] border border-[#88a531]/30 flex items-center justify-center text-xs font-black shrink-0">
                              {initials}
                            </div>
                          )}

                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="font-bold text-gray-900 dark:text-white truncate max-w-[180px]">
                                {u.name}
                              </span>
                              {isSelf && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-[#88a531]/15 text-[#6d8722] dark:text-[#c2d547]">
                                  {isArabic ? "أنت" : "You"}
                                </span>
                              )}
                              {u.disabled && (
                                <span className="text-[10px] font-bold px-1.5 py-0.5 rounded bg-red-500/15 text-red-600 dark:text-red-400">
                                  {isArabic ? "معطل" : "Disabled"}
                                </span>
                              )}
                            </div>
                            <span className="block text-[10px] font-mono text-gray-400 truncate max-w-[160px]">
                              {u.id}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Email */}
                      <td className="py-3.5 px-4">
                        {u.email ? (
                          <div className="flex items-center gap-1.5">
                            <FiMail className="text-gray-400 text-xs shrink-0" />
                            <span
                              dir="ltr"
                              className="text-xs font-medium text-gray-700 dark:text-gray-300 truncate max-w-[200px]"
                            >
                              {u.email}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(u.email)}
                              className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-white cursor-pointer"
                              title={isArabic ? "نسخ البريد" : "Copy email"}
                            >
                              <FiCopy className="text-[11px]" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>

                      {/* Phone */}
                      <td className="py-3.5 px-4">
                        {u.phone ? (
                          <div className="flex items-center gap-1.5">
                            <FiPhone className="text-[#88a531] text-xs shrink-0" />
                            <span
                              dir="ltr"
                              className="text-xs font-bold text-gray-800 dark:text-gray-200"
                            >
                              {u.phone}
                            </span>
                            <button
                              type="button"
                              onClick={() => handleCopy(u.phone)}
                              className="p-1 text-gray-400 hover:text-gray-700 dark:hover:text-white cursor-pointer"
                              title={isArabic ? "نسخ الرقم" : "Copy phone"}
                            >
                              <FiCopy className="text-[11px]" />
                            </button>
                          </div>
                        ) : (
                          <span className="text-xs text-gray-400">—</span>
                        )}
                      </td>

                      {/* Role */}
                      <td className="py-3.5 px-4">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border whitespace-nowrap ${roleInfo.badgeClass}`}
                        >
                          {isArabic ? roleInfo.ar : roleInfo.en}
                        </span>
                      </td>

                      {/* Page Permissions Summary */}
                      <td className="py-3.5 px-4">
                        {u.role === ROLES.SUPER_ADMIN ? (
                          <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                            <FiUnlock className="text-xs" />
                            <span>
                              {isArabic
                                ? "كامل الصلاحيات"
                                : "Full Access"}
                            </span>
                          </span>
                        ) : !DASHBOARD_ROLES.includes(u.role) ? (
                          <span className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 dark:text-red-400">
                            <FiLock className="text-xs" />
                            <span>
                              {isArabic
                                ? "محظور من الداشبورد"
                                : "No Dashboard Access"}
                            </span>
                          </span>
                        ) : (
                          <div className="flex flex-wrap items-center gap-1.5 text-[11px] font-bold">
                            <span className="px-2 py-0.5 rounded-md bg-emerald-500/10 text-emerald-700 dark:text-emerald-300">
                              {effective.length}{" "}
                              {isArabic ? "متاح" : "Allowed"}
                            </span>
                            {blockedCount > 0 && (
                              <span className="px-2 py-0.5 rounded-md bg-red-500/10 text-red-600 dark:text-red-400">
                                {blockedCount} {isArabic ? "محجوب" : "Blocked"}
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="py-3.5 px-4 text-center">
                        <button
                          type="button"
                          onClick={() => openPermissionsModal(u)}
                          disabled={!canEditTarget}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-gray-900 dark:bg-white text-white dark:text-gray-900 hover:opacity-90 transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed whitespace-nowrap"
                        >
                          <FiSliders className="text-xs" />
                          <span>
                            {isArabic
                              ? "إدارة الصلاحيات"
                              : "Manage Access"}
                          </span>
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer (Max 25 per page, Next/Prev Arrows) */}
        <div className="px-4 py-3.5 bg-gray-50 dark:bg-[#182230] border-t border-gray-200 dark:border-gray-800 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs font-semibold text-gray-600 dark:text-gray-300">
            {rangeLabel} •{" "}
            <span className="text-[#6d8722] dark:text-[#c2d547] font-bold">
              {isArabic
                ? `الحد الأقصى ${USERS_PAGE_SIZE} مستخدم بالصفحة`
                : `Max ${USERS_PAGE_SIZE} per page`}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrevPage}
              disabled={currentPage <= 1 || loading || Boolean(debouncedSearch)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#141b24] text-gray-800 dark:text-white text-xs font-bold hover:border-[#88a531] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              aria-label={isArabic ? "الصفحة السابقة" : "Previous page"}
            >
              {isArabic ? (
                <FiChevronRight className="text-base" />
              ) : (
                <FiChevronLeft className="text-base" />
              )}
              <span>{isArabic ? "السابق" : "Prev"}</span>
            </button>

            <span className="px-3 py-1.5 rounded-xl bg-[#88a531]/15 text-[#6d8722] dark:text-[#c2d547] text-xs font-black">
              {isArabic ? `صفحة ${currentPage}` : `Page ${currentPage}`}
            </span>

            <button
              type="button"
              onClick={handleNextPage}
              disabled={!hasMore || loading || Boolean(debouncedSearch)}
              className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-[#141b24] text-gray-800 dark:text-white text-xs font-bold hover:border-[#88a531] disabled:opacity-40 disabled:cursor-not-allowed transition cursor-pointer"
              aria-label={isArabic ? "الصفحة التالية" : "Next page"}
            >
              <span>{isArabic ? "التالي" : "Next"}</span>
              {isArabic ? (
                <FiChevronLeft className="text-base" />
              ) : (
                <FiChevronRight className="text-base" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Per-User Role & Page Access Control Modal */}
      <AnimatePresence>
        {editingUser && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center bg-black/60 backdrop-blur-md p-4"
            dir={isArabic ? "rtl" : "ltr"}
          >
            <motion.div
              initial={{ scale: 0.94, opacity: 0, y: 15 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.94, opacity: 0, y: 15 }}
              transition={{ duration: 0.2 }}
              className="w-full max-w-2xl max-h-[90vh] flex flex-col bg-white dark:bg-[#141b24] border border-gray-200 dark:border-gray-700 rounded-3xl shadow-2xl overflow-hidden"
            >
              {/* Modal Header */}
              <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-800 flex items-center justify-between bg-gray-50 dark:bg-[#182230]">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-10 h-10 rounded-xl bg-[#88a531]/15 text-[#88a531] flex items-center justify-center shrink-0">
                    <FiShield className="text-lg" />
                  </div>
                  <div className="min-w-0">
                    <h2 className="text-base sm:text-lg font-black text-gray-900 dark:text-white truncate">
                      {isArabic
                        ? `تخصيص صلاحيات: ${editingUser.name}`
                        : `Manage Access: ${editingUser.name}`}
                    </h2>
                    <p className="text-xs text-gray-500 dark:text-gray-400 truncate" dir="ltr">
                      {editingUser.email || editingUser.phone || editingUser.id}
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={closePermissionsModal}
                  className="p-2 rounded-xl text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 dark:text-gray-300 transition cursor-pointer"
                >
                  <FiX className="text-lg" />
                </button>
              </div>

              {/* Modal Body */}
              <div className="flex-1 overflow-y-auto p-6 space-y-6">
                {/* Role Selection */}
                <div className="space-y-2.5">
                  <label className="block text-xs font-extrabold text-gray-700 dark:text-gray-200">
                    {isArabic ? "الدور الأساسي للمستخدم (Role):" : "User Role:"}
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                    {[
                      ROLES.SUPER_ADMIN,
                      ROLES.ADMIN,
                      ROLES.DOCTOR,
                      ROLES.CUSTOMER,
                    ].map((rKey) => {
                      const meta = ROLE_META[rKey];
                      const selected = draftRole === rKey;
                      const disabledOption =
                        !isSuperAdmin && rKey === ROLES.SUPER_ADMIN;

                      return (
                        <button
                          key={rKey}
                          type="button"
                          disabled={disabledOption}
                          onClick={() => handleDraftRoleChange(rKey)}
                          className={`px-3 py-2.5 rounded-xl border text-xs font-bold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                            selected
                              ? "bg-[#88a531] text-white border-[#88a531] shadow-sm"
                              : "bg-gray-50 dark:bg-[#182230] text-gray-800 dark:text-gray-200 border-gray-200 dark:border-gray-700 hover:border-[#88a531]"
                          }`}
                        >
                          {isArabic ? meta.ar : meta.en}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Account Status Control */}
                <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-[#182230]">
                  <div>
                    <div className="text-xs font-extrabold text-gray-800 dark:text-white">
                      {isArabic ? "حالة الحساب (تفعيل / إيقاف)" : "Account Status (Active / Disabled)"}
                    </div>
                    <p className="text-[11px] text-gray-500 dark:text-gray-400 mt-0.5">
                      {isArabic
                        ? "عند إيقاف الحساب يتم منعه من تسجيل الدخول ولوحة التحكم فوراً."
                        : "Disabling an account blocks dashboard access and active sessions."}
                    </p>
                  </div>
                  <button
                    type="button"
                    disabled={
                      editingUser.uid === currentUser?.uid ||
                      editingUser.id === currentUser?.uid
                    }
                    onClick={() => setDraftDisabled((prev) => !prev)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
                      draftDisabled
                        ? "bg-red-500 text-white border-red-500"
                        : "bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border-emerald-500/30"
                    }`}
                  >
                    {draftDisabled
                      ? isArabic
                        ? "⛔ معطل (اضغط للتفعيل)"
                        : "⛔ Disabled (Click to Enable)"
                      : isArabic
                      ? "✅ نشط (اضغط للإيقاف)"
                      : "✅ Active (Click to Disable)"}
                  </button>
                </div>

                {/* Page Permissions Controls */}
                {draftRole === ROLES.SUPER_ADMIN ? (
                  <div className="p-4 rounded-2xl bg-amber-50 dark:bg-amber-950/30 border border-amber-200 dark:border-amber-800 text-xs font-semibold text-amber-800 dark:text-amber-200 leading-relaxed">
                    {isArabic
                      ? "⭐ دور (سوبر أدمن) يمتلك كامل الصلاحيات على جميع صفحات الداشبورد وأقسام الصفحة الرئيسية بشكل دائم ولا يمكن حجب صفحات عنه."
                      : "⭐ Super Admin automatically has full access to all dashboard pages and landing sections."}
                  </div>
                ) : !DASHBOARD_ROLES.includes(draftRole) ? (
                  <div className="p-4 rounded-2xl bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 text-xs font-semibold text-red-700 dark:text-red-300 leading-relaxed">
                    {isArabic
                      ? "🔒 دور (مريض / عميل) محظور تماماً من دخول الداشبورد. قم بتغيير الدور إلى (أدمن) أو (دكتور) لإتاحة صفحات له."
                      : "🔒 Customer accounts cannot access the dashboard. Change role to Admin or Doctor to grant page access."}
                  </div>
                ) : (
                  <div className="space-y-5">
                    {/* Quick Action Bar */}
                    <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-gray-200 dark:border-gray-800">
                      <span className="text-xs font-extrabold text-gray-800 dark:text-white">
                        {isArabic
                          ? `تحديد الصفحات المتاحة والمحجوبة (${draftAllowedPages.length} / ${ALL_PAGE_KEYS.length}):`
                          : `Allowed & Blocked Pages (${draftAllowedPages.length} / ${ALL_PAGE_KEYS.length}):`}
                      </span>

                      <div className="flex flex-wrap items-center gap-1.5">
                        <button
                          type="button"
                          onClick={handleAllowAllPages}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 hover:bg-emerald-500/25 transition cursor-pointer"
                        >
                          {isArabic ? "السماح بالكل" : "Allow All"}
                        </button>
                        <button
                          type="button"
                          onClick={handleBlockAllPages}
                          className="px-2.5 py-1 rounded-lg text-[11px] font-bold bg-red-500/15 text-red-700 dark:text-red-300 hover:bg-red-500/25 transition cursor-pointer"
                        >
                          {isArabic ? "حظر الكل" : "Block All"}
                        </button>
                        <button
                          type="button"
                          onClick={handleResetDefaults}
                          className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition cursor-pointer"
                        >
                          <FiRotateCcw className="text-[10px]" />
                          <span>{isArabic ? "افتراضي الدور" : "Role Defaults"}</span>
                        </button>
                      </div>
                    </div>

                    {/* Group 1: Core Dashboard Pages */}
                    <div className="space-y-2.5">
                      <h3 className="text-xs font-extrabold text-gray-600 dark:text-gray-400">
                        {isArabic
                          ? "1. صفحات لوحة التحكم الأساسية"
                          : "1. Core Dashboard Pages"}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {groupedPages.core.map((page) => {
                          const allowed = draftAllowedPages.includes(page.key);
                          return (
                            <button
                              key={page.key}
                              type="button"
                              onClick={() => handleTogglePage(page.key)}
                              className={`flex items-center justify-between p-3 rounded-xl border text-start transition cursor-pointer ${
                                allowed
                                  ? "bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-700/70"
                                  : "bg-red-50/50 dark:bg-red-950/20 border-red-200 dark:border-red-900/50 opacity-85"
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                                  {isArabic ? page.labelAr : page.labelEn}
                                </p>
                                <p className="text-[10px] font-mono text-gray-500 dark:text-gray-400" dir="ltr">
                                  {page.path}
                                </p>
                              </div>

                              <span
                                className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                                  allowed
                                    ? "bg-emerald-600 text-white"
                                    : "bg-red-600 text-white"
                                }`}
                              >
                                {allowed ? (
                                  <>
                                    <FiCheck />
                                    <span>{isArabic ? "متاح" : "Allowed"}</span>
                                  </>
                                ) : (
                                  <>
                                    <FiLock />
                                    <span>{isArabic ? "محجوب" : "Blocked"}</span>
                                  </>
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Group 2: Landing Page Sections */}
                    <div className="space-y-2.5">
                      <h3 className="text-xs font-extrabold text-gray-600 dark:text-gray-400">
                        {isArabic
                          ? "2. أقسام الصفحة الرئيسية وطلبات التوظيف"
                          : "2. Landing Page Sections & Applications"}
                      </h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {groupedPages.landing.map((page) => {
                          const allowed = draftAllowedPages.includes(page.key);
                          return (
                            <button
                              key={page.key}
                              type="button"
                              onClick={() => handleTogglePage(page.key)}
                              className={`flex items-center justify-between p-3 rounded-xl border text-start transition cursor-pointer ${
                                allowed
                                  ? "bg-emerald-50/70 dark:bg-emerald-950/25 border-emerald-300 dark:border-emerald-700/70"
                                  : "bg-red-50/50 dark:bg-red-950/20 border-red-200 dark:border-red-900/50 opacity-85"
                              }`}
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-gray-900 dark:text-white truncate">
                                  {isArabic ? page.labelAr : page.labelEn}
                                </p>
                                <p className="text-[10px] font-mono text-gray-500 dark:text-gray-400" dir="ltr">
                                  {page.path}
                                </p>
                              </div>

                              <span
                                className={`shrink-0 inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                                  allowed
                                    ? "bg-emerald-600 text-white"
                                    : "bg-red-600 text-white"
                                }`}
                              >
                                {allowed ? (
                                  <>
                                    <FiCheck />
                                    <span>{isArabic ? "متاح" : "Allowed"}</span>
                                  </>
                                ) : (
                                  <>
                                    <FiLock />
                                    <span>{isArabic ? "محجوب" : "Blocked"}</span>
                                  </>
                                )}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="px-6 py-4 border-t border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-[#182230] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={closePermissionsModal}
                  disabled={savingAccess}
                  className="px-4 py-2 rounded-xl border border-gray-300 dark:border-gray-700 bg-white dark:bg-[#141b24] text-gray-700 dark:text-gray-200 text-xs font-bold hover:bg-gray-100 dark:hover:bg-gray-800 transition cursor-pointer disabled:opacity-50"
                >
                  {isArabic ? "إلغاء" : "Cancel"}
                </button>

                <button
                  type="button"
                  onClick={handleSavePermissions}
                  disabled={savingAccess}
                  className="px-6 py-2 rounded-xl bg-[#88a531] hover:bg-[#738f25] text-white text-xs font-bold shadow-md transition cursor-pointer flex items-center gap-2 disabled:opacity-50"
                >
                  {savingAccess ? (
                    <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <FiCheck className="text-sm" />
                  )}
                  <span>
                    {savingAccess
                      ? isArabic
                        ? "جاري الحفظ..."
                        : "Saving..."
                      : isArabic
                      ? "حفظ التعديلات والصلاحيات"
                      : "Save Role & Permissions"}
                  </span>
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
