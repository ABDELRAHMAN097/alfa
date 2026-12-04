import {
  doc,
  getDoc,
  setDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
  serverTimestamp,
} from "firebase/firestore";
import { db } from "@/config/firebase";
import { ROLES, normalizeRole } from "@/config/permissions";

function mapResolvedProfile(docSnap, authUid) {
  const data = docSnap.data() || {};
  const isBlocked = Boolean(
    data.disabled === true ||
      data.blocked === true ||
      data.status === "blocked" ||
      data.status === "disabled"
  );

  return {
    id: docSnap.id,
    uid: data.uid || authUid,
    ...data,
    role: normalizeRole(data.role, data.isAdmin),
    isBlocked,
    isLegacyDoc: docSnap.id !== authUid,
  };
}

/**
 * Fetch user profile strictly from Firestore.
 * Primary path: `users/{firebaseAuthUid}`.
 * Legacy compatibility: read-only lookup for old Auto-ID documents matching `uid` or `email`,
 * without deleting or destructively migrating them.
 */
export async function getUserProfile(uid, userEmail = null) {
  if (!uid) return null;

  if (!db) {
    return {
      id: uid,
      uid,
      email: userEmail || "",
      role: ROLES.CUSTOMER,
      isBlocked: false,
      isMissingDoc: true,
    };
  }

  // 1. Primary path: users/{firebaseAuthUid}
  const primaryRef = doc(db, "users", uid);
  const primarySnap = await getDoc(primaryRef);
  if (primarySnap.exists()) {
    return mapResolvedProfile(primarySnap, uid);
  }

  // 2. Legacy compatibility: query by uid field
  try {
    const qUid = query(collection(db, "users"), where("uid", "==", uid));
    const uidSnap = await getDocs(qUid);
    if (!uidSnap.empty) {
      return mapResolvedProfile(uidSnap.docs[0], uid);
    }
  } catch (err) {
    console.warn("Legacy uid lookup skipped:", err?.code || err?.message);
  }

  // 3. Legacy compatibility: query by email
  if (userEmail) {
    try {
      const cleanEmail = userEmail.trim().toLowerCase();
      const qEmail = query(
        collection(db, "users"),
        where("email", "==", cleanEmail)
      );
      const emailSnap = await getDocs(qEmail);
      if (!emailSnap.empty) {
        return mapResolvedProfile(emailSnap.docs[0], uid);
      }
    } catch (err) {
      console.warn("Legacy email lookup skipped:", err?.code || err?.message);
    }
  }

  // 4. Missing user document: safe non-privileged customer fallback
  return {
    id: uid,
    uid,
    email: userEmail || "",
    role: ROLES.CUSTOMER,
    name: userEmail ? userEmail.split("@")[0] : "مستخدم ألفا كير",
    isMissingDoc: true,
    isBlocked: false,
  };
}

/**
 * Update safe non-privilege profile fields on `users/{uid}`
 */
export async function updateUserProfile(uid, data) {
  if (!uid || !db) return;

  const safeData = { ...data };
  delete safeData.role;
  delete safeData.allowedPages;
  delete safeData.blockedPages;
  delete safeData.disabled;
  delete safeData.blocked;
  delete safeData.isAdmin;

  const ref = doc(db, "users", uid);
  await setDoc(
    ref,
    {
      ...safeData,
      updatedAt: serverTimestamp(),
    },
    { merge: true }
  );
}

/**
 * Update specific fields when doc already exists
 */
export async function patchUserProfile(docId, data) {
  if (!docId || !db) return;
  const safeData = { ...data };
  delete safeData.role;
  delete safeData.allowedPages;
  delete safeData.blockedPages;
  delete safeData.disabled;
  delete safeData.blocked;
  delete safeData.isAdmin;

  await updateDoc(doc(db, "users", docId), {
    ...safeData,
    updatedAt: serverTimestamp(),
  });
}
