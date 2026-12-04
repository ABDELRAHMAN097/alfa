import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  useMemo,
} from "react";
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
  const [profileLoading, setProfileLoading] = useState(false);
  const [authError, setAuthError] = useState(null);

  const applyResolvedProfile = useCallback((firebaseUser, userDoc) => {
    const resolvedRole = normalizeRole(userDoc?.role, userDoc?.isAdmin);
    const isBlocked = Boolean(
      userDoc?.isBlocked ||
        userDoc?.disabled === true ||
        userDoc?.blocked === true ||
        userDoc?.status === "blocked" ||
        userDoc?.status === "disabled"
    );

    const safeProfile = userDoc
      ? {
          ...userDoc,
          uid: firebaseUser.uid,
          email: userDoc.email || firebaseUser.email || "",
          role: resolvedRole,
          isBlocked,
        }
      : {
          id: firebaseUser.uid,
          uid: firebaseUser.uid,
          email: firebaseUser.email || "",
          role: ROLES.CUSTOMER,
          isBlocked: false,
          isMissingDoc: true,
        };

    setProfile(safeProfile);
    setRole(resolvedRole);
  }, []);

  // Firebase Auth is the ONLY authoritative identity source
  useEffect(() => {
    let active = true;

    if (!auth) {
      Promise.resolve().then(() => {
        if (active) {
          setLoading(false);
        }
      });
      return () => {
        active = false;
      };
    }

    const unsubscribe = onAuthStateChanged(
      auth,
      async (currentUser) => {
        if (!active) return;

        if (!currentUser) {
          setUser(null);
          setProfile(null);
          setRole(null);
          setAuthError(null);
          setProfileLoading(false);
          setLoading(false);
          try {
            localStorage.removeItem("talep_user");
            localStorage.removeItem("token");
          } catch {
            // ignore storage access issues
          }
          return;
        }

        setUser(currentUser);
        setProfileLoading(true);
        setAuthError(null);

        try {
          const userDoc = await getUserProfile(
            currentUser.uid,
            currentUser.email
          );
          if (!active) return;
          applyResolvedProfile(currentUser, userDoc);
        } catch (err) {
          console.error("Failed to load user profile from Firestore:", err);
          if (!active) return;
          setAuthError(err?.message || "Failed to load user profile");
          applyResolvedProfile(currentUser, null);
        } finally {
          if (active) {
            setProfileLoading(false);
            setLoading(false);
          }
        }
      },
      (err) => {
        console.error("Firebase onAuthStateChanged error:", err);
        if (active) {
          setAuthError(err?.message || "Authentication listener error");
          setUser(null);
          setProfile(null);
          setRole(null);
          setProfileLoading(false);
          setLoading(false);
        }
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, [applyResolvedProfile]);

  // Real-time Firestore listener on `users/{profile.id || user.uid}` so role/permission updates reflect live
  const userUid = user?.uid || null;
  const userEmail = user?.email || "";
  const profileDocId = profile?.id || userUid;

  useEffect(() => {
    if (!db || !userUid || !profileDocId) return;

    const userDocRef = doc(db, "users", profileDocId);
    const unsubDoc = onSnapshot(
      userDocRef,
      (snap) => {
        if (!snap.exists()) return;
        const data = snap.data() || {};
        const resolvedRole = normalizeRole(data.role, data.isAdmin);
        const isBlocked = Boolean(
          data.disabled === true ||
            data.blocked === true ||
            data.status === "blocked" ||
            data.status === "disabled"
        );

        setProfile({
          id: snap.id,
          uid: userUid,
          ...data,
          role: resolvedRole,
          isBlocked,
          isLegacyDoc: snap.id !== userUid,
        });
        setRole(resolvedRole);
      },
      (err) => {
        console.warn("Realtime user permissions listener warning:", err);
      }
    );

    return () => unsubDoc();
  }, [userUid, profileDocId]);

  const handleLogout = useCallback(async () => {
    await apiLogout();
    setUser(null);
    setProfile(null);
    setRole(null);
    setAuthError(null);
  }, []);

  const refreshProfile = useCallback(async () => {
    if (!userUid) return;
    setProfileLoading(true);
    try {
      const p = await getUserProfile(userUid, userEmail);
      const resolvedRole = normalizeRole(p?.role, p?.isAdmin);
      setProfile(p);
      setRole(resolvedRole);
    } catch (err) {
      console.error("Error refreshing user profile:", err);
      setAuthError(err?.message || "Failed to refresh profile");
    } finally {
      setProfileLoading(false);
    }
  }, [userUid, userEmail]);

  const isBlocked = Boolean(profile?.isBlocked);
  const isSuperAdmin = Boolean(user && !isBlocked && role === ROLES.SUPER_ADMIN);
  const isAdmin = Boolean(
    user && !isBlocked && (role === ROLES.ADMIN || role === ROLES.SUPER_ADMIN)
  );
  const isDoctor = Boolean(user && !isBlocked && role === ROLES.DOCTOR);
  const canAccessDashboard = Boolean(
    user && !isBlocked && role && DASHBOARD_ROLES.includes(role)
  );

  const effectiveProfile = useMemo(
    () => (user && !isBlocked ? { ...profile, uid: user.uid, role } : null),
    [user, isBlocked, profile, role]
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
      loading: loading || profileLoading,
      profileLoading,
      authError,
      isBlocked,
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
      profileLoading,
      authError,
      isBlocked,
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

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within an AuthProvider");
  }
  return context;
}
