import {
  collection,
  doc,
  documentId,
  getCountFromServer,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  startAfter,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "@/config/firebase";
import { DEMO_USERS } from "@/services/authService";
import {
  USERS_COLLECTION,
  normalizeArabic,
  normalizePhone,
  getSearchFields,
  mapUser,
} from "@/services/userUtils";
import { ROLES, getEffectiveAllowedPages } from "@/config/permissions";

export const USERS_PAGE_SIZE = 10;

const DEMO_LIST = Object.values(DEMO_USERS).map((u) => ({
  id: u.uid,
  ...u,
  name: u.name || u.displayName,
}));

function normalizeUserRecord(raw) {
  const role = raw.role || ROLES.CUSTOMER;
  return {
    ...raw,
    id: raw.id || raw.uid,
    uid: raw.uid || raw.id,
    name: raw.name || raw.displayName || raw.email?.split("@")[0] || "—",
    email: raw.email || "",
    phone: raw.phone || raw.phoneNumber || "",
    role,
    allowedPages: Array.isArray(raw.allowedPages) ? raw.allowedPages : null,
    blockedPages: Array.isArray(raw.blockedPages) ? raw.blockedPages : [],
  };
}

/**
 * Fetches total user count using Firestore aggregation (minimal read cost).
 */
export async function fetchUsersCount(roleFilter = "all") {
  if (!db) return DEMO_LIST.length;

  try {
    const colRef = collection(db, USERS_COLLECTION);
    const q =
      roleFilter && roleFilter !== "all"
        ? query(colRef, where("role", "==", roleFilter))
        : colRef;
    const snap = await getCountFromServer(q);
    return snap.data().count;
  } catch (err) {
    console.warn("Count aggregation fallback:", err);
    return null;
  }
}

/**
 * Cursor-based paginated fetch from Firestore `users` collection.
 * Reads at most USERS_PAGE_SIZE + 1 (26) documents per request.
 */
export async function fetchUsersPage({
  cursorDoc = null,
  roleFilter = "all",
  pageSize = USERS_PAGE_SIZE,
} = {}) {
  if (!db) {
    const filtered =
      roleFilter !== "all"
        ? DEMO_LIST.filter((u) => u.role === roleFilter)
        : DEMO_LIST;
    return {
      users: filtered.slice(0, pageSize).map(normalizeUserRecord),
      lastDoc: null,
      hasMore: false,
    };
  }

  try {
    const colRef = collection(db, USERS_COLLECTION);
    const constraints = [];

    if (roleFilter && roleFilter !== "all") {
      constraints.push(where("role", "==", roleFilter));
    }

    constraints.push(orderBy(documentId()));

    if (cursorDoc) {
      constraints.push(startAfter(cursorDoc));
    }

    constraints.push(limit(pageSize + 1));

    const q = query(colRef, ...constraints);
    const snapshot = await getDocs(q);
    const docs = snapshot.docs;

    const hasMore = docs.length > pageSize;
    const pageDocs = hasMore ? docs.slice(0, pageSize) : docs;
    const users = pageDocs.map((d) => normalizeUserRecord(mapUser(d)));
    const lastDoc = pageDocs.length > 0 ? pageDocs[pageDocs.length - 1] : null;

    return {
      users,
      lastDoc,
      hasMore,
    };
  } catch (error) {
    console.error("Error fetching paginated users:", error);
    // Fallback to simpler query without composite index if needed
    if (roleFilter && roleFilter !== "all") {
      try {
        const fallbackQ = query(
          collection(db, USERS_COLLECTION),
          where("role", "==", roleFilter),
          limit(pageSize + 1)
        );
        const snap = await getDocs(fallbackQ);
        const docs = snap.docs;
        const hasMore = docs.length > pageSize;
        const pageDocs = hasMore ? docs.slice(0, pageSize) : docs;
        return {
          users: pageDocs.map((d) => normalizeUserRecord(mapUser(d))),
          lastDoc: pageDocs.length > 0 ? pageDocs[pageDocs.length - 1] : null,
          hasMore,
        };
      } catch (innerErr) {
        console.error("Fallback role filter query error:", innerErr);
      }
    }
    throw error;
  }
}

/**
 * Targeted Firestore prefix search by name, phone, email, or all.
 * Capped at USERS_PAGE_SIZE (25) to avoid DB pressure.
 */
export async function searchUsers({
  searchTerm,
  searchField = "all",
  roleFilter = "all",
  pageSize = USERS_PAGE_SIZE,
} = {}) {
  const raw = String(searchTerm ?? "").trim();
  if (!raw) {
    return fetchUsersPage({ roleFilter, pageSize });
  }

  if (!db) {
    const qLower = raw.toLowerCase();
    const matched = DEMO_LIST.filter((u) => {
      if (roleFilter !== "all" && u.role !== roleFilter) return false;
      if (searchField === "email") return u.email?.toLowerCase().includes(qLower);
      if (searchField === "phone") return u.phone?.includes(raw);
      if (searchField === "name") return u.name?.toLowerCase().includes(qLower);
      return (
        u.name?.toLowerCase().includes(qLower) ||
        u.email?.toLowerCase().includes(qLower) ||
        u.phone?.includes(raw)
      );
    });
    return {
      users: matched.slice(0, pageSize).map(normalizeUserRecord),
      lastDoc: null,
      hasMore: false,
    };
  }

  const colRef = collection(db, USERS_COLLECTION);
  const queriesToRun = [];

  const addPrefixQuery = (fieldName, prefix) => {
    if (!prefix) return;
    queriesToRun.push(
      query(
        colRef,
        where(fieldName, ">=", prefix),
        where(fieldName, "<=", prefix + "\uf8ff"),
        limit(pageSize)
      )
    );
  };

  const normName = normalizeArabic(raw);
  const normEmail = raw.toLowerCase();
  const normPhone = normalizePhone(raw);

  if (searchField === "name" || searchField === "all") {
    addPrefixQuery("nameNormalized", normName);
    addPrefixQuery("name", raw);
  }
  if (searchField === "email" || searchField === "all") {
    addPrefixQuery("emailNormalized", normEmail);
    addPrefixQuery("email", normEmail);
    addPrefixQuery("email", raw);
  }
  if (searchField === "phone" || searchField === "all") {
    if (normPhone) {
      addPrefixQuery("phoneNormalized", normPhone);
      addPrefixQuery("phone", normPhone);
    }
    addPrefixQuery("phone", raw);
  }

  const snapshots = await Promise.all(
    queriesToRun.map((q) => getDocs(q).catch(() => ({ docs: [] })))
  );

  const mergedMap = new Map();
  for (const snap of snapshots) {
    for (const d of snap.docs) {
      if (!mergedMap.has(d.id)) {
        const record = normalizeUserRecord(mapUser(d));
        if (roleFilter === "all" || record.role === roleFilter) {
          mergedMap.set(d.id, record);
        }
      }
      if (mergedMap.size >= pageSize) break;
    }
    if (mergedMap.size >= pageSize) break;
  }

  return {
    users: Array.from(mergedMap.values()).slice(0, pageSize),
    lastDoc: null,
    hasMore: false,
  };
}

/**
 * Updates a user's role and explicit allowed/blocked page permissions.
 */
export async function updateUserAccess(
  userRecord,
  { role, allowedPages, blockedPages }
) {
  const targetId = userRecord?.id || userRecord?.uid;
  if (!targetId) {
    throw new Error("معرّف المستخدم غير صالح");
  }

  const cleanAllowed = Array.isArray(allowedPages) ? allowedPages : [];
  const cleanBlocked = Array.isArray(blockedPages) ? blockedPages : [];

  const updatePayload = {
    role,
    allowedPages: cleanAllowed,
    blockedPages: cleanBlocked,
    ...getSearchFields({
      name: userRecord.name || userRecord.displayName || "",
      email: userRecord.email || "",
      phone: userRecord.phone || userRecord.phoneNumber || "",
    }),
    updatedAt: serverTimestamp(),
  };

  if (db && !String(targetId).startsWith("demo-")) {
    await updateDoc(doc(db, USERS_COLLECTION, targetId), updatePayload);
  }

  const updatedUser = {
    ...userRecord,
    role,
    allowedPages: cleanAllowed,
    blockedPages: cleanBlocked,
    effectivePages: getEffectiveAllowedPages({
      role,
      allowedPages: cleanAllowed,
      blockedPages: cleanBlocked,
    }),
  };

  // Sync localStorage if editing currently signed-in local/demo session
  try {
    const localRaw = localStorage.getItem("talep_user");
    if (localRaw) {
      const parsed = JSON.parse(localRaw);
      if (parsed.uid === updatedUser.uid || parsed.id === updatedUser.id) {
        const mergedLocal = { ...parsed, ...updatedUser };
        localStorage.setItem("talep_user", JSON.stringify(mergedLocal));
      }
    }
  } catch (e) {}

  window.dispatchEvent(
    new CustomEvent("alfa:user-updated", { detail: updatedUser })
  );

  return updatedUser;
}
