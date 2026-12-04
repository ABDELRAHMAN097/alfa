import {
  doc,
  getDoc,
  updateDoc,
  collection,
  query,
  where,
  getDocs,
} from "firebase/firestore";
import { db } from "@/config/firebase";
import { DEMO_USERS } from "./authService";
import { ROLES, normalizeRole } from "@/config/permissions";

/**
 * Fetch user profile from Firestore (source of truth for real users),
 * falling back to localStorage only for offline/demo sessions.
 */
export async function getUserProfile(uid, userEmail = null) {
  if (!uid) return null;

  // 1. Check demo users
  for (const key of Object.keys(DEMO_USERS)) {
    if (DEMO_USERS[key].uid === uid) {
      return DEMO_USERS[key];
    }
  }

  // 2. Always fetch fresh from Firestore FIRST for real Firebase users
  try {
    if (db) {
      // 2a. Direct lookup by document ID == uid
      const ref = doc(db, "users", uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        const resolved = {
          id: snap.id,
          uid,
          ...data,
          role: normalizeRole(data.role, data.isAdmin),
        };
        try {
          localStorage.setItem("talep_user", JSON.stringify(resolved));
        } catch {}
        return resolved;
      }

      // 2b. Fallback: Query by email (for Auto-ID docs in Firestore)
      if (userEmail) {
        const cleanEmail = userEmail.trim().toLowerCase();
        const qEmail = query(
          collection(db, "users"),
          where("email", "==", cleanEmail)
        );
        const emailSnap = await getDocs(qEmail);
        if (!emailSnap.empty) {
          const docSnap = emailSnap.docs[0];
          const docData = docSnap.data();
          const resolved = {
            id: docSnap.id,
            uid,
            ...docData,
            role: normalizeRole(docData.role, docData.isAdmin),
          };
          try {
            localStorage.setItem("talep_user", JSON.stringify(resolved));
          } catch {}
          return resolved;
        }
      }

      // 2c. Fallback: Query by `uid` field inside Auto-ID doc
      const qUid = query(collection(db, "users"), where("uid", "==", uid));
      const uidSnap = await getDocs(qUid);
      if (!uidSnap.empty) {
        const docSnap = uidSnap.docs[0];
        const docData = docSnap.data();
        const resolved = {
          id: docSnap.id,
          uid,
          ...docData,
          role: normalizeRole(docData.role, docData.isAdmin),
        };
        try {
          localStorage.setItem("talep_user", JSON.stringify(resolved));
        } catch {}
        return resolved;
      }
    }
  } catch (error) {
    console.warn("Could not fetch user profile from Firestore:", error);
  }

  // 3. Offline fallback: LocalStorage cache
  try {
    const saved = localStorage.getItem("talep_user");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.uid === uid) {
        return {
          ...parsed,
          role: normalizeRole(parsed.role, parsed.isAdmin),
        };
      }
    }
  } catch (e) {}

  // Default fallback profile
  return {
    uid,
    role: ROLES.CUSTOMER,
    name: "مستخدم ألفا كير",
  };
}

/**
 * Update user profile
 */
export async function updateUserProfile(uid, data) {
  if (!uid) return;
  try {
    if (db) {
      const ref = doc(db, "users", uid);
      await updateDoc(ref, data);
    }
  } catch (e) {
    console.warn("Firestore update profile failed, saving locally:", e);
  }

  try {
    const current = JSON.parse(localStorage.getItem("talep_user") || "{}");
    const updated = { ...current, ...data };
    localStorage.setItem("talep_user", JSON.stringify(updated));
  } catch (e) {}
}
