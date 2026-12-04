import {
  collection,
  addDoc,
  getDocs,
  updateDoc,
  deleteDoc,
  doc,
  orderBy,
  query,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "@/config/firebase";
import { EGYPTIAN_PHONE_REGEX } from "@/validations/authSchemas";

const COLLECTION_NAME = "doctor_applications";
const STORAGE_KEY = "alfa_doctor_applications_v1";

function readLocalApplications() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalApplications(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch (e) {
    console.warn("Could not save doctor applications to localStorage:", e);
  }
}

/**
 * Submit a doctor recruitment application from the landing footer form.
 * Requires an authenticated user account.
 * Accepts any text message (plain text, links, CV URLs, etc.).
 */
export async function submitDoctorApplication({ email, phone, message, userName }) {
  const activeUid = auth?.currentUser?.uid;
  if (!activeUid) {
    throw new Error("يجب إنشاء حساب وتسجيل الدخول أولاً لإرسال طلب التوظيف");
  }

  const cleanEmail = String(email ?? "").trim();
  const cleanPhone = String(phone ?? "").replace(/[\s-]/g, "").trim();
  const cleanMessage = String(message ?? "").trim();
  const cleanName = String(userName ?? auth?.currentUser?.displayName ?? "").trim();

  if (!cleanEmail || !cleanPhone || !cleanMessage) {
    throw new Error("البريد الإلكتروني ورقم التليفون ونص الرسالة مطلوبون");
  }

  if (!EGYPTIAN_PHONE_REGEX.test(cleanPhone)) {
    throw new Error("رقم التليفون غير صحيح (مثال: 01012345678)");
  }

  if (cleanMessage.length < 10) {
    throw new Error("الرسالة يجب أن تكون 10 أحرف على الأقل");
  }

  const nowIso = new Date().toISOString();
  const localRecord = {
    id: `local_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    applicantUid: activeUid,
    applicantName: cleanName,
    email: cleanEmail,
    phone: cleanPhone,
    message: cleanMessage,
    status: "pending",
    createdAt: nowIso,
  };

  if (db) {
    const docRef = await addDoc(collection(db, COLLECTION_NAME), {
      applicantUid: activeUid,
      applicantName: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
      message: cleanMessage,
      status: "pending",
      createdAt: serverTimestamp(),
      createdAtIso: nowIso,
    });
    localRecord.id = docRef.id;
  }

  const existing = readLocalApplications();
  writeLocalApplications([localRecord, ...existing.filter((item) => item.id !== localRecord.id)]);

  return localRecord;
}

/**
 * Load all doctor recruitment applications (Firestore + localStorage sync).
 */
export async function loadDoctorApplications() {
  const localItems = readLocalApplications();

  if (!db) {
    return localItems;
  }

  const q = query(collection(db, COLLECTION_NAME), orderBy("createdAt", "desc"));
  const snapshot = await getDocs(q);

  const firestoreItems = snapshot.docs.map((docSnap) => {
    const data = docSnap.data();
    let createdAt = data.createdAtIso || "";
    if (!createdAt && data.createdAt?.toDate) {
      createdAt = data.createdAt.toDate().toISOString();
    }
    return {
      id: docSnap.id,
      applicantUid: data.applicantUid || "",
      applicantName: data.applicantName || "",
      email: data.email || "",
      phone: data.phone || "",
      message: data.message || "",
      status: data.status || "pending",
      createdAt: createdAt || new Date().toISOString(),
    };
  });

  // Merge any unsynced local-only entries (e.g. created while offline)
  const firestoreIds = new Set(firestoreItems.map((i) => i.id));
  const localOnly = localItems.filter(
    (i) => String(i.id).startsWith("local_") && !firestoreIds.has(i.id)
  );

  const merged = [...localOnly, ...firestoreItems].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  writeLocalApplications(merged);
  return merged;
}

/**
 * Update application status.
 */
export async function updateDoctorApplicationStatus(id, status) {
  if (!id) return;

  if (db && !String(id).startsWith("local_")) {
    await updateDoc(doc(db, COLLECTION_NAME, id), {
      status,
      updatedAt: serverTimestamp(),
    });
  }

  const updatedLocal = readLocalApplications().map((item) =>
    item.id === id ? { ...item, status } : item
  );
  writeLocalApplications(updatedLocal);
}

/**
 * Delete a doctor application.
 */
export async function deleteDoctorApplication(id) {
  if (!id) return;

  if (db && !String(id).startsWith("local_")) {
    await deleteDoc(doc(db, COLLECTION_NAME, id));
  }

  const filtered = readLocalApplications().filter((item) => item.id !== id);
  writeLocalApplications(filtered);
}
