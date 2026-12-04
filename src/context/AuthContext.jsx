import { createContext, useContext, useEffect, useState, useCallback, useMemo } from "react";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot } from "firebase/firestore";
import { auth, db } from "@/config/firebase";
import { getUserProfile } from "@/services/profileService";
import { logout as apiLogout } from "@/services/authService";
import {
  ROLES,
  DASHBOARD_ROLES,
  normalizeRole,
  canUserAccessPage,
  getEffectiveAllowedPages,
} from "@/config/permissions";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(true);

  const syncProfile = useCallback(async (firebaseUser) => {
    if (!firebaseUser) {
      try {
        const local = localStorage.getItem("talep_user");
        if (local) {
          const parsed = JSON.parse(local);
          if (parsed && parsed.uid) {
            setUser({
              uid: parsed.uid,
              email: parsed.email,
              displayName: parsed.name || parsed.displayName,
            });
            setProfile(parsed);
            setRole(normalizeRole(parsed.role, parsed.isAdmin));
            return;
          }
        }
      } catch (e) {}

      setUser(null);
      setProfile(null);
      setRole(null);
      return;
    }

    setUser(firebaseUser);
    try {
      const userDoc = await getUserProfile(firebaseUser.uid, firebaseUser.email);
      const userRole = normalizeRole(userDoc?.role, userDoc?.isAdmin);
      setProfile(userDoc || { uid: firebaseUser.uid, email: firebaseUser.email });
      setRole(userRole);
    } catch (e) {
      console.warn("Error syncing profile:", e);
      setProfile({ uid: firebaseUser.uid, email: firebaseUser.email });
      setRole(ROLES.CUSTOMER);
    }
  }, []);

  useEffect(() => {
    try {
      const local = localStorage.getItem("talep_user");
      if (local) {
        const parsed = JSON.parse(local);
        if (parsed?.uid) {
          setUser({
            uid: parsed.uid,
            email: parsed.email,
            displayName: parsed.name || parsed.displayName,
          });
          setProfile(parsed);
          setRole(normalizeRole(parsed.role, parsed.isAdmin));
        }
      }
    } catch (e) {}

    let unsubscribe = () => {};
    if (auth) {
      try {
        unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
          if (currentUser) {
            await syncProfile(currentUser);
          } else {
            const local = localStorage.getItem("talep_user");
            if (!local) {
              setUser(null);
              setProfile(null);
              setRole(null);
            }
          }
          setLoading(false);
        });
      } catch (e) {
        console.warn("Firebase onAuthStateChanged error:", e);
        setLoading(false);
      }
    } else {
      setLoading(false);
    }

    return () => unsubscribe();
  }, [syncProfile]);

  // Real-time listener for current user's role & page permissions in Firestore
  useEffect(() => {
    if (!db || !user?.uid || String(user.uid).startsWith("demo-")) return;

    const userDocRef = doc(db, "users", profile?.id || user.uid);
    const unsubDoc = onSnapshot(
      userDocRef,
      (snap) => {
        if (snap.exists()) {
          const data = snap.data();
          const normalized = normalizeRole(data.role, data.isAdmin);
          const merged = { id: snap.id, uid: user.uid, ...data, role: normalized };
          setProfile(merged);
          setRole(normalized);
        }
      },
      (err) => {
        console.warn("Realtime user permissions listener warning:", err);
      }
    );

    return () => unsubDoc();
  }, [user?.uid, profile?.id]);

  // Sync when permissions are updated locally (e.g. demo accounts)
  useEffect(() => {
    const handleLocalUpdate = (e) => {
      const updated = e?.detail;
      if (updated && updated.uid === user?.uid) {
        setProfile(updated);
        setRole(updated.role || ROLES.CUSTOMER);
      }
    };
    window.addEventListener("alfa:user-updated", handleLocalUpdate);
    return () => window.removeEventListener("alfa:user-updated", handleLocalUpdate);
  }, [user?.uid]);

  const handleLogout = useCallback(async () => {
    await apiLogout();
    setUser(null);
    setProfile(null);
    setRole(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (user?.uid) {
      const p = await getUserProfile(user.uid, user.email);
      setProfile(p);
      setRole(p?.role || ROLES.CUSTOMER);
    }
  }, [user?.uid, user?.email]);

  const isSuperAdmin = Boolean(user && role === ROLES.SUPER_ADMIN);
  const isAdmin = Boolean(
    user && (role === ROLES.ADMIN || role === ROLES.SUPER_ADMIN)
  );
  const isDoctor = Boolean(user && role === ROLES.DOCTOR);
  const canAccessDashboard = Boolean(
    user && role && DASHBOARD_ROLES.includes(role)
  );

  const effectiveProfile = useMemo(
    () => (user ? { ...profile, uid: user.uid, role } : null),
    [user, profile, role]
  );

  const allowedPages = useMemo(
    () => getEffectiveAllowedPages(effectiveProfile),
    [effectiveProfile]
  );

  const canAccessPage = useCallback(
    (pageKey) => canUserAccessPage(effectiveProfile, pageKey),
    [effectiveProfile]
  );

  const canManageLanding = useMemo(() => {
    if (!effectiveProfile) return false;
    if (isSuperAdmin) return true;
    return allowedPages.some((k) => k.startsWith("landing_"));
  }, [effectiveProfile, isSuperAdmin, allowedPages]);

  const value = useMemo(
    () => ({
      user,
      profile,
      role,
      loading,
      canAccessDashboard,
      isSuperAdmin,
      isAdmin,
      isDoctor,
      canManageLanding,
      allowedPages,
      canAccessPage,
      logout: handleLogout,
      refreshProfile,
    }),
    [
      user,
      profile,
      role,
      loading,
      canAccessDashboard,
      isSuperAdmin,
      isAdmin,
      isDoctor,
      canManageLanding,
      allowedPages,
      canAccessPage,
      handleLogout,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
