import { doc, getDoc, setDoc, updateDoc, collection, query, where, getDocs } from "firebase/firestore";
import { db } from "@/config/firebase";
import { DEMO_USERS } from "./authService";

/**
 * Fetch user profile from Firestore or LocalStorage
 * Checks by UID first, and falls back to querying by email or phone
 */
export async function getUserProfile(uid, userEmail = null) {
  if (!uid) return null;

  // 1. Check demo users first
  for (const key of Object.keys(DEMO_USERS)) {
    if (DEMO_USERS[key].uid === uid) {
      return DEMO_USERS[key];
    }
  }

  // 2. Check LocalStorage cache
  try {
    const saved = localStorage.getItem("talep_user");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.uid === uid) return parsed;
    }
  } catch (e) {
    // Ignore JSON parse error
  }

  // 3. Check Firestore by doc ID = uid
  try {
    if (db) {
      const ref = doc(db, "users", uid);
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const data = snap.data();
        return {
          id: snap.id,
          ...data,
          role: data.role || (data.isAdmin ? "admin" : "customer"),
        };
      }

      // 4. Fallback: Search Firestore by email if document ID is an Auto-ID
      if (userEmail) {
        const cleanEmail = userEmail.trim().toLowerCase();
        const qEmail = query(collection(db, "users"), where("email", "==", cleanEmail));
        const emailSnap = await getDocs(qEmail);
        if (!emailSnap.empty) {
          const docData = emailSnap.docs[0].data();
          return {
            id: emailSnap.docs[0].id,
            ...docData,
            role: docData.role || (docData.isAdmin ? "admin" : "customer"),
          };
        }
      }

      // 5. Fallback: Search Firestore by uid field inside document
      const qUid = query(collection(db, "users"), where("uid", "==", uid));
      const uidSnap = await getDocs(qUid);
      if (!uidSnap.empty) {
        const docData = uidSnap.docs[0].data();
        return {
          id: uidSnap.docs[0].id,
          ...docData,
          role: docData.role || (docData.isAdmin ? "admin" : "customer"),
        };
      }
    }
  } catch (error) {
    console.warn("Could not fetch user profile from Firestore:", error);
  }

  // Default fallback profile
  return {
    uid,
    role: "customer",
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
