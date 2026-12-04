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
import {
  USERS_COLLECTION,
  normalizeArabic,
  normalizePhone,
  getSearchFields,
  mapUser,
} from "@/services/userUtils";
import {
  normalizeRole,
  getEffectiveAllowedPages,
} from "@/config/permissions";

export const USERS_PAGE_SIZE = 25;

function normalizeUserRecord(raw) {
  const role = normalizeRole(raw.role, raw.isAdmin);
  const isBlocked = Boolean(
    raw.disabled === true ||
      raw.blocked === true ||
      raw.status === "blocked" ||
      raw.status === "disabled"
  );

  return {
    ...raw,
    id: raw.id || raw.uid,
    uid: raw.uid || raw.id,
    name: raw.name || raw.displayName || raw.email?.split("@")[0] || "—",
    email: raw.email || "",
    phone: raw.phone || raw.phoneNumber || "",
    role,
    disabled: isBlocked,
    allowedPages: Array.isArray(raw.allowedPages) ? raw.allowedPages : null,
    blockedPages: Array.isArray(raw.blockedPages) ? raw.blockedPages : [],
  };
}

/**
 * Fetches total user count using Firestore aggregation (minimal read cost).
 */
export async function fetchUsersCount(roleFilter = "all") {
  if (!db) return 0;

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
    return { users: [], lastDoc: null, hasMore: false };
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
    if (roleFilter && roleFilter !== "all") {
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
    return { users: [], lastDoc: null, hasMore: false };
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
 * Updates a user's role, disabled state, and explicit allowed/blocked page permissions in Firestore.
 * Firestore onSnapshot in AuthContext automatically propagates these updates to active sessions.
 */
export async function updateUserAccess(
  userRecord,
  { role, allowedPages, blockedPages, disabled = false }
) {
  const targetId = userRecord?.id || userRecord?.uid;
  if (!targetId) {
    throw new Error("معرّف المستخدم غير صالح");
  }
  if (!db) {
    throw new Error("قاعدة البيانات غير متاحة");
  }

  const normalizedRole = normalizeRole(role);
  const cleanAllowed = Array.isArray(allowedPages) ? allowedPages : [];
  const cleanBlocked = Array.isArray(blockedPages) ? blockedPages : [];

  const updatePayload = {
    role: normalizedRole,
    allowedPages: cleanAllowed,
    blockedPages: cleanBlocked,
    disabled: Boolean(disabled),
    ...getSearchFields({
      name: userRecord.name || userRecord.displayName || "",
      email: userRecord.email || "",
      phone: userRecord.phone || userRecord.phoneNumber || "",
    }),
    updatedAt: serverTimestamp(),
  };

  await updateDoc(doc(db, USERS_COLLECTION, targetId), updatePayload);

  return {
    ...userRecord,
    role: normalizedRole,
    disabled: Boolean(disabled),
    allowedPages: cleanAllowed,
    blockedPages: cleanBlocked,
    effectivePages: getEffectiveAllowedPages({
      role: normalizedRole,
      allowedPages: cleanAllowed,
      blockedPages: cleanBlocked,
    }),
  };
}
