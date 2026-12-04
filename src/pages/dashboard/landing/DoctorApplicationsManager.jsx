import { useState, useEffect, useMemo, useCallback } from "react";
import { motion } from "framer-motion";
import {
  FiRefreshCw,
  FiTrash2,
  FiMail,
  FiPhone,
  FiSearch,
  FiExternalLink,
  FiCopy,
  FiCheckCircle,
  FiClock,
  FiInbox,
} from "react-icons/fi";
import { toast } from "react-toastify";
import { useI18n } from "@/i18n/i18n/context";
import {
  loadDoctorApplications,
  updateDoctorApplicationStatus,
  deleteDoctorApplication,
} from "@/services/doctorApplicationsService";

const STATUS_CONFIG = {
  pending: {
    ar: "قيد المراجعة",
    en: "Pending",
    badgeClass:
      "bg-amber-100 dark:bg-amber-900/40 text-amber-800 dark:text-amber-300 border-amber-300 dark:border-amber-700",
  },
  reviewed: {
    ar: "تمت المراجعة",
    en: "Reviewed",
    badgeClass:
      "bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 border-blue-300 dark:border-blue-700",
  },
  accepted: {
    ar: "مقبول",
    en: "Accepted",
    badgeClass:
      "bg-emerald-100 dark:bg-emerald-900/40 text-emerald-800 dark:text-emerald-300 border-emerald-300 dark:border-emerald-700",
  },
  rejected: {
    ar: "مرفوض",
    en: "Rejected",
    badgeClass:
      "bg-red-100 dark:bg-red-900/40 text-red-800 dark:text-red-300 border-red-300 dark:border-red-700",
  },
};

const URL_REGEX = /(https?:\/\/[^\s]+)/gi;

function renderMessageWithLinks(text) {
  if (!text) return null;
  const parts = String(text).split(URL_REGEX);

  return parts.map((part, idx) => {
    if (/^https?:\/\/[^\s]+$/i.test(part)) {
      return (
        <a
          key={idx}
          href={part}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-[#6d8722] dark:text-[#c2d547] underline font-semibold hover:opacity-80 break-all"
          dir="ltr"
        >
          <span>{part}</span>
          <FiExternalLink className="inline shrink-0 text-xs" />
        </a>
      );
    }
    return <span key={idx}>{part}</span>;
  });
}

export default function DoctorApplicationsManager() {
  const { locale } = useI18n();
  const isArabic = locale !== "en";

  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const fetchApplications = useCallback(async () => {
    try {
      const data = await loadDoctorApplications();
      setApplications(data);
    } catch (err) {
      console.error("Failed to fetch doctor applications:", err);
      toast.error(
        isArabic
          ? "حدث خطأ أثناء تحميل طلبات التوظيف"
          : "Failed to load doctor applications"
      );
    } finally {
      setLoading(false);
    }
  }, [isArabic]);

  useEffect(() => {
    let active = true;
    loadDoctorApplications()
      .then((data) => {
        if (active) setApplications(data);
      })
      .catch((err) => {
        console.error("Failed to fetch doctor applications:", err);
        if (active) {
          toast.error(
            isArabic
              ? "حدث خطأ أثناء تحميل طلبات التوظيف"
              : "Failed to load doctor applications"
          );
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [isArabic]);

  const handleStatusChange = async (id, newStatus) => {
    try {
      await updateDoctorApplicationStatus(id, newStatus);
      setApplications((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status: newStatus } : item))
      );
      toast.success(
        isArabic ? "تم تحديث حالة الطلب بنجاح" : "Application status updated"
      );
    } catch (err) {
      console.error("Status update error:", err);
      toast.error(
        isArabic ? "فشل تحديث حالة الطلب" : "Failed to update application status"
      );
    }
  };

  const handleDelete = async (id) => {
    const confirmMsg = isArabic
      ? "هل أنت متأكد من حذف طلب التوظيف هذا؟"
      : "Are you sure you want to delete this application?";
    if (!confirm(confirmMsg)) return;

    try {
      await deleteDoctorApplication(id);
      setApplications((prev) => prev.filter((item) => item.id !== id));
      toast.success(
        isArabic ? "تم حذف الطلب بنجاح" : "Application deleted successfully"
      );
    } catch (err) {
      console.error("Delete application error:", err);
      toast.error(
        isArabic ? "فشل حذف الطلب" : "Failed to delete application"
      );
    }
  };

  const handleCopyEmail = (email) => {
    navigator.clipboard?.writeText(email);
    toast.info(isArabic ? `تم نسخ البريد: ${email}` : `Copied: ${email}`);
  };

  const counts = useMemo(() => {
    return {
      all: applications.length,
      pending: applications.filter((a) => (a.status || "pending") === "pending").length,
      reviewed: applications.filter((a) => a.status === "reviewed").length,
      accepted: applications.filter((a) => a.status === "accepted").length,
      rejected: applications.filter((a) => a.status === "rejected").length,
    };
  }, [applications]);

  const filteredApplications = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return applications.filter((item) => {
      const matchesStatus =
        statusFilter === "all" || (item.status || "pending") === statusFilter;
      const matchesSearch =
        !q ||
        item.email?.toLowerCase().includes(q) ||
        item.phone?.toLowerCase().includes(q) ||
        item.applicantName?.toLowerCase().includes(q) ||
        item.message?.toLowerCase().includes(q);
      return matchesStatus && matchesSearch;
    });
  }, [applications, searchQuery, statusFilter]);

  const formatDate = (isoString) => {
    if (!isoString) return "-";
    try {
      return new Intl.DateTimeFormat(isArabic ? "ar-EG" : "en-US", {
        dateStyle: "medium",
        timeStyle: "short",
      }).format(new Date(isoString));
    } catch {
      return isoString;
    }
  };

  return (
    <div className="space-y-6 max-w-6xl pb-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-border pb-5">
        <div>
          <h1 className="text-2xl font-black text-gray-900 dark:text-white flex items-center gap-2">
            <span>📩</span>
            <span>
              {isArabic
                ? "طلبات توظيف الدكاترة (Super Admin فقط)"
                : "Doctor Recruitment Applications (Super Admin Only)"}
            </span>
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            {isArabic
              ? "استعراض كافة طلبات التوظيف والرسائل والروابط المرسلة من الأطباء عبر نموذج الصفحة الرئيسية."
              : "Review all doctor recruitment requests, messages, and links submitted from the landing page footer."}
          </p>
        </div>

        <button
          type="button"
          onClick={fetchApplications}
          disabled={loading}
          className="flex items-center gap-2 px-4 py-2 text-xs font-bold text-white bg-[var(--alfa-green,#88a531)] hover:bg-[var(--alfa-green-hover,#769226)] rounded-xl shadow-sm transition disabled:opacity-50 cursor-pointer self-start sm:self-auto"
        >
          <FiRefreshCw className={loading ? "animate-spin" : ""} />
          <span>{isArabic ? "تحديث الطلبات" : "Refresh"}</span>
        </button>
      </div>

      {/* Stats Summary */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {[
          { key: "all", labelAr: "الكل", labelEn: "Total", count: counts.all },
          { key: "pending", labelAr: "قيد المراجعة", labelEn: "Pending", count: counts.pending },
          { key: "reviewed", labelAr: "تمت المراجعة", labelEn: "Reviewed", count: counts.reviewed },
          { key: "accepted", labelAr: "مقبول", labelEn: "Accepted", count: counts.accepted },
          { key: "rejected", labelAr: "مرفوض", labelEn: "Rejected", count: counts.rejected },
        ].map((stat) => {
          const active = statusFilter === stat.key;
          return (
            <button
              key={stat.key}
              type="button"
              onClick={() => setStatusFilter(stat.key)}
              className={`p-3.5 rounded-2xl border text-start transition cursor-pointer ${
                active
                  ? "bg-[var(--alfa-green,#88a531)] text-white border-[var(--alfa-green,#88a531)] shadow-md"
                  : "bg-card border-border text-gray-800 dark:text-gray-200 hover:border-[var(--alfa-green,#88a531)]"
              }`}
            >
              <div className="text-2xl font-black">{stat.count}</div>
              <div
                className={`text-xs font-semibold mt-0.5 ${
                  active ? "text-white/90" : "text-gray-500 dark:text-gray-400"
                }`}
              >
                {isArabic ? stat.labelAr : stat.labelEn}
              </div>
            </button>
          );
        })}
      </div>

      {/* Search Bar */}
      <div className="relative">
        <FiSearch className="absolute top-1/2 -translate-y-1/2 start-3.5 text-gray-400 text-base" />
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          placeholder={
            isArabic
              ? "ابحث بالبريد الإلكتروني أو رقم التليفون أو نص الطلب أو رابط..."
              : "Search by email, phone, message text, or link..."
          }
          className="w-full h-11 ps-10 pe-4 text-sm rounded-xl border border-border bg-card text-gray-900 dark:text-white outline-none focus:border-[var(--alfa-green,#88a531)] transition"
        />
      </div>

      {/* Applications List */}
      {loading ? (
        <div className="bg-card border border-border rounded-2xl p-12 flex flex-col items-center justify-center gap-3">
          <span className="w-8 h-8 border-3 border-[var(--alfa-green,#88a531)] border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-500 dark:text-gray-400">
            {isArabic ? "جاري تحميل الطلبات..." : "Loading applications..."}
          </p>
        </div>
      ) : filteredApplications.length === 0 ? (
        <div className="bg-card border border-border rounded-2xl p-12 text-center flex flex-col items-center gap-3">
          <div className="w-14 h-14 rounded-2xl bg-gray-100 dark:bg-gray-800 flex items-center justify-center text-gray-400">
            <FiInbox className="text-2xl" />
          </div>
          <h3 className="text-base font-bold text-gray-800 dark:text-white">
            {isArabic
              ? "لا توجد طلبات توظيف حالياً"
              : "No doctor applications found"}
          </h3>
          <p className="text-xs text-gray-500 dark:text-gray-400 max-w-md">
            {isArabic
              ? "أي طلب توظيف أو رسالة يرسلها طبيب من نموذج الفوتر في الصفحة الرئيسية ستظهر هنا فوراً."
              : "Any doctor application or message sent through the landing page footer form will appear here immediately."}
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredApplications.map((app, index) => {
            const currentStatus = app.status || "pending";
            const statusInfo = STATUS_CONFIG[currentStatus] || STATUS_CONFIG.pending;

            return (
              <motion.div
                key={app.id || index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.2 }}
                className="bg-card border border-border rounded-2xl p-5 shadow-xs space-y-4 hover:border-[var(--alfa-green,#88a531)]/60 transition"
              >
                {/* Top Row: Email, Timestamp, Status & Actions */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-border pb-3">
                  <div className="flex flex-wrap items-center gap-2.5">
                    <div className="w-9 h-9 rounded-xl bg-[#88a531]/15 text-[#88a531] flex items-center justify-center shrink-0">
                      <FiMail />
                    </div>

                    <div className="min-w-0">
                      {app.applicantName && (
                        <div className="text-xs font-bold text-[#6d8722] dark:text-[#c2d547] mb-0.5">
                          {app.applicantName}
                        </div>
                      )}
                      <div className="flex items-center gap-2 flex-wrap">
                        <a
                          href={`mailto:${app.email}`}
                          dir="ltr"
                          className="text-sm font-bold text-gray-900 dark:text-white hover:text-[#88a531] transition break-all"
                        >
                          {app.email}
                        </a>
                        <button
                          type="button"
                          onClick={() => handleCopyEmail(app.email)}
                          className="p-1 rounded-md text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition cursor-pointer"
                          title={isArabic ? "نسخ البريد" : "Copy email"}
                        >
                          <FiCopy className="text-xs" />
                        </button>
                      </div>

                      <div className="flex items-center gap-3 flex-wrap mt-1">
                        {app.phone && (
                          <div className="flex items-center gap-1.5 text-xs font-bold text-gray-700 dark:text-gray-200">
                            <FiPhone className="text-[#88a531] text-xs" />
                            <a
                              href={`tel:${app.phone}`}
                              dir="ltr"
                              className="hover:text-[#88a531] transition"
                            >
                              {app.phone}
                            </a>
                            <button
                              type="button"
                              onClick={() => {
                                navigator.clipboard?.writeText(app.phone);
                                toast.info(
                                  isArabic
                                    ? `تم نسخ الرقم: ${app.phone}`
                                    : `Copied: ${app.phone}`
                                );
                              }}
                              className="p-1 rounded-md text-gray-400 hover:text-gray-700 dark:hover:text-white hover:bg-gray-100 dark:hover:bg-gray-800 transition cursor-pointer"
                              title={isArabic ? "نسخ رقم التليفون" : "Copy phone"}
                            >
                              <FiCopy className="text-[11px]" />
                            </button>
                          </div>
                        )}

                        <div className="flex items-center gap-1.5 text-[11px] text-gray-500 dark:text-gray-400">
                          <FiClock className="text-[10px]" />
                          <span>{formatDate(app.createdAt)}</span>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Status Selector + Delete */}
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${statusInfo.badgeClass}`}
                    >
                      {isArabic ? statusInfo.ar : statusInfo.en}
                    </span>

                    <select
                      value={currentStatus}
                      onChange={(e) => handleStatusChange(app.id, e.target.value)}
                      className="h-8 px-2.5 text-xs font-semibold rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-900 text-gray-800 dark:text-gray-200 outline-none focus:border-[var(--alfa-green,#88a531)] cursor-pointer"
                    >
                      <option value="pending">
                        {isArabic ? "قيد المراجعة" : "Pending"}
                      </option>
                      <option value="reviewed">
                        {isArabic ? "تمت المراجعة" : "Reviewed"}
                      </option>
                      <option value="accepted">
                        {isArabic ? "مقبول" : "Accepted"}
                      </option>
                      <option value="rejected">
                        {isArabic ? "مرفوض" : "Rejected"}
                      </option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleDelete(app.id)}
                      className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-lg transition cursor-pointer"
                      title={isArabic ? "حذف الطلب" : "Delete"}
                    >
                      <FiTrash2 className="text-sm" />
                    </button>
                  </div>
                </div>

                {/* Message Body (supports any text & clickable links) */}
                <div className="p-4 rounded-xl bg-gray-50/80 dark:bg-[#121822]/70 border border-gray-200/70 dark:border-gray-800">
                  <div className="flex items-center gap-1.5 text-[11px] font-bold text-gray-500 dark:text-gray-400 mb-1.5">
                    <FiCheckCircle className="text-[#88a531]" />
                    <span>
                      {isArabic
                        ? "محتوى طلب التوظيف / الرسالة:"
                        : "Application Message / Content:"}
                    </span>
                  </div>
                  <p className="text-sm text-gray-800 dark:text-gray-200 leading-relaxed whitespace-pre-wrap break-words">
                    {renderMessageWithLinks(app.message)}
                  </p>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}
    </div>
  );
}
