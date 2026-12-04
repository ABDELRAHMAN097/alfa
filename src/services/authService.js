import {
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  sendPasswordResetEmail,
  confirmPasswordReset,
  verifyPasswordResetCode,
  updateProfile,
} from "firebase/auth";
import {
  doc,
  setDoc,
  getDoc,
  serverTimestamp,
} from "firebase/firestore";
import { auth, db } from "@/config/firebase";
import { getSearchFields } from "@/services/userUtils";
import { getUserProfile } from "@/services/profileService";
import { ROLES, DASHBOARD_ROLES, normalizeRole } from "@/config/permissions";

/**
 * Register user with Email & Password.
 * Always creates primary user document at `users/{firebaseAuthUid}` with role `customer`.
 */
export async function registerWithEmail({ name, email, password, phone }) {
  if (!auth) {
    throw new Error("نظام المصادقة غير مهيأ حالياً");
  }

  const cleanEmail = email.trim().toLowerCase();
  const cleanName = name.trim();
  const cleanPhone = (phone || "").trim();

  const credential = await createUserWithEmailAndPassword(
    auth,
    cleanEmail,
    password
  );
  const user = credential.user;

  await updateProfile(user, { displayName: cleanName });

  if (db) {
    const userDocRef = doc(db, "users", user.uid);
    const searchFields = getSearchFields({
      name: cleanName,
      email: cleanEmail,
      phone: cleanPhone,
    });

    await setDoc(
      userDocRef,
      {
        uid: user.uid,
        name: cleanName,
        email: cleanEmail,
        phone: cleanPhone,
        role: ROLES.CUSTOMER,
        disabled: false,
        ...searchFields,
        createdAt: serverTimestamp(),
      },
      { merge: true }
    );
  }

  return {
    user,
    role: ROLES.CUSTOMER,
    canAccessDashboard: false,
  };
}

/**
 * Login strictly via Firebase Auth and fetch authoritative role/permissions from Firestore.
 */
export async function loginWithEmail(email, password) {
  if (!auth) {
    throw new Error("نظام المصادقة غير مهيأ حالياً");
  }

  const cleanEmail = email.trim().toLowerCase();
  const credential = await signInWithEmailAndPassword(auth, cleanEmail, password);
  const user = credential.user;

  const profileData = await getUserProfile(user.uid, user.email);

  if (profileData?.isBlocked) {
    await signOut(auth);
    throw new Error("تم إيقاف أو حظر هذا الحساب. يرجى التواصل مع الإدارة.");
  }

  const resolvedRole = normalizeRole(profileData?.role, profileData?.isAdmin);

  return {
    user,
    profile: profileData,
    role: resolvedRole,
    canAccessDashboard: DASHBOARD_ROLES.includes(resolvedRole),
  };
}

/**
 * Sign in with Google via Firebase Auth and load authoritative role from Firestore.
 */
export async function signInWithGoogle() {
  if (!auth) {
    throw new Error("نظام المصادقة غير مهيأ حالياً");
  }

  const provider = new GoogleAuthProvider();
  const result = await signInWithPopup(auth, provider);
  const user = result.user;

  if (db) {
    const userDocRef = doc(db, "users", user.uid);
    const snap = await getDoc(userDocRef);
    if (!snap.exists()) {
      const cleanEmail = (user.email || "").trim().toLowerCase();
      const displayName = user.displayName || "مستخدم ألفا كير";
      const searchFields = getSearchFields({
        name: displayName,
        email: cleanEmail,
        phone: user.phoneNumber || "",
      });

      await setDoc(userDocRef, {
        uid: user.uid,
        name: displayName,
        email: cleanEmail,
        phone: user.phoneNumber || "",
        role: ROLES.CUSTOMER,
        disabled: false,
        ...searchFields,
        createdAt: serverTimestamp(),
      });
    }
  }

  const profileData = await getUserProfile(user.uid, user.email);

  if (profileData?.isBlocked) {
    await signOut(auth);
    throw new Error("تم إيقاف أو حظر هذا الحساب. يرجى التواصل مع الإدارة.");
  }

  const resolvedRole = normalizeRole(profileData?.role, profileData?.isAdmin);

  return {
    user,
    profile: profileData,
    role: resolvedRole,
    canAccessDashboard: DASHBOARD_ROLES.includes(resolvedRole),
  };
}

/**
 * Logout cleanly from Firebase Auth and clear any leftover local cache keys.
 */
export async function logout() {
  try {
    if (auth) {
      await signOut(auth);
    }
  } catch (e) {
    console.warn("Firebase signout warning:", e);
  } finally {
    try {
      localStorage.removeItem("token");
      localStorage.removeItem("talep_user");
    } catch {
      // ignore storage errors
    }
  }
}

/**
 * Send Password Reset Email / Code (Dispatches to Gmail)
 */
export async function resetPassword(email) {
  return sendVerificationCode(email, "reset");
}

/**
 * Generate and dispatch a 6-digit verification code to the user's Gmail
 */
export async function sendVerificationCode(identifier, purpose = "register") {
  const cleanId = identifier.trim().toLowerCase();
  const code = Math.floor(100000 + Math.random() * 900000).toString();
  const session = {
    email: cleanId,
    code,
    purpose,
    createdAt: Date.now(),
    expiresAt: Date.now() + 15 * 60 * 1000, // 15 minutes
  };

  localStorage.setItem("alfa_verification_" + cleanId, JSON.stringify(session));

  let otpSentViaSmtp = false;
  try {
    const res = await fetch("/api/send-otp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: cleanId, code }),
    });
    const data = await res.json();
    if (data.success && data.smtpConfigured !== false) {
      otpSentViaSmtp = true;
    }
  } catch (apiError) {
    console.warn("Failed to dispatch OTP via /api/send-otp:", apiError);
  }

  if (!otpSentViaSmtp && auth && cleanId.includes("@")) {
    try {
      const actionCodeSettings = {
        url:
          typeof window !== "undefined"
            ? `${window.location.origin}/ar/reset-password`
            : undefined,
        handleCodeInApp: true,
      };
      await sendPasswordResetEmail(auth, cleanId, actionCodeSettings);
    } catch (fbError) {
      console.warn("Firebase password reset email warning:", fbError);
    }
  }

  return { success: true, identifier: cleanId, otpSentViaSmtp };
}

/**
 * Verify oobCode from Firebase email link
 */
export async function verifyFirebaseResetCode(oobCode) {
  if (!auth) throw new Error("Firebase auth is not initialized");
  return verifyPasswordResetCode(auth, oobCode);
}

/**
 * Confirm password reset in Firebase with oobCode
 */
export async function confirmFirebasePasswordReset(oobCode, newPassword) {
  if (!auth) throw new Error("Firebase auth is not initialized");
  return confirmPasswordReset(auth, oobCode, newPassword);
}

/**
 * Verify a 6-digit code for a given email or identifier
 */
export async function verifyCode(identifier, inputCode) {
  const cleanId = identifier.trim().toLowerCase();
  const trimmedCode = inputCode.trim();

  const stored = localStorage.getItem("alfa_verification_" + cleanId);
  if (stored) {
    const session = JSON.parse(stored);
    if (Date.now() <= session.expiresAt && session.code === trimmedCode) {
      sessionStorage.setItem("alfa_reset_verified_" + cleanId, "true");
      return { success: true, session };
    }
    if (Date.now() > session.expiresAt) {
      throw new Error("رمز التحقق منتهي الصلاحية. يرجى طلب رمز جديد.");
    }
  }

  throw new Error(
    "رمز التحقق غير صحيح. يرجى التأكد من الرقم والمحاولة مرة أخرى."
  );
}

/**
 * Clean up verification state after Firebase password reset.
 */
export async function updateNewPassword({ email }) {
  const cleanEmail = (email || "").trim().toLowerCase();
  if (cleanEmail) {
    localStorage.removeItem("alfa_verification_" + cleanEmail);
    sessionStorage.removeItem("alfa_reset_verified_" + cleanEmail);
  }
  return { success: true };
}

/**
 * Translate Firebase & application error codes to friendly Arabic messages
 */
export function getAuthErrorMessage(error) {
  if (!error) return "حدث خطأ غير متوقع. يرجى المحاولة مرة أخرى.";
  const code = error.code || "";
  const msg = error.message || "";

  switch (code) {
    case "auth/email-already-in-use":
      return "هذا البريد الإلكتروني مسجل بالفعل. يرجى تسجيل الدخول بدلاً من ذلك.";
    case "auth/invalid-email":
      return "صيغة البريد الإلكتروني غير صالحة.";
    case "auth/weak-password":
      return "كلمة المرور ضعيفة جداً. يجب أن تتكون من 6 خانات على الأقل.";
    case "auth/user-not-found":
      return "لا يوجد حساب مسجل بهذا البريد الإلكتروني.";
    case "auth/wrong-password":
    case "auth/invalid-credential":
      return "البريد الإلكتروني أو كلمة المرور غير صحيحة.";
    case "auth/user-disabled":
      return "تم تعطيل هذا الحساب. يرجى التواصل مع الدعم الفني.";
    case "auth/too-many-requests":
      return "تم حظر المحاولات مؤقتاً بسبب كثرة الطلبات. يرجى الانتظار قليلاً والمحاولة لاحقاً.";
    case "auth/network-request-failed":
      return "تعذر الاتصال بالشبكة. يرجى التأكد من اتصال الإنترنت.";
    case "auth/popup-closed-by-user":
      return "تم إغلاق نافذة تسجيل الدخول قبل إتمام العملية.";
    default:
      return msg.includes("Firebase:")
        ? msg.replace("Firebase:", "").trim()
        : msg || "حدث خطأ أثناء المعالجة.";
  }
}

export const loginUser = loginWithEmail;
export const registerUser = registerWithEmail;
export const resetUserPassword = resetPassword;
export const resetPasswordWithCode = updateNewPassword;
