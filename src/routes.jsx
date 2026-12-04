import { Navigate } from "react-router-dom";

import AuthLayout from "@/layouts/AuthLayout";
import DashboardLayout from "@/layouts/DashboardLayout";
import ForgotPassword from "@/pages/auth/ForgotPassword";
import Login from "@/pages/auth/Login";
import Register from "@/pages/auth/Register";
import ResetPassword from "@/pages/auth/ResetPassword";
import VerifyCode from "@/pages/auth/VerifyCode";

import Dashboard from "@/pages/dashboard/Dashboard";
import Profile from "@/pages/dashboard/Profile";
import Users from "@/pages/dashboard/Users";
import Setting from "@/pages/dashboard/Setting";
import Wallet from "@/pages/dashboard/Wallet";
import Reports from "@/pages/dashboard/Reports";
import LandingPage from "@/pages/LandingPage";
import RouteErrorBoundary from "@/components/common/RouteErrorBoundary";

// Guards
import DashboardGuard from "@/guards/DashboardGuard";
import PagePermissionGuard from "@/guards/PagePermissionGuard";

// Landing Page Section Managers (Super Admin Exclusive)
import HeroLogoManager from "@/pages/dashboard/landing/HeroLogoManager";
import QuickCardsManager from "@/pages/dashboard/landing/QuickCardsManager";
import AboutUsManager from "@/pages/dashboard/landing/AboutUsManager";
import ServicesManager from "@/pages/dashboard/landing/ServicesManager";
import DoctorsManager from "@/pages/dashboard/landing/DoctorsManager";
import TestimonialsManager from "@/pages/dashboard/landing/TestimonialsManager";
import BranchesManager from "@/pages/dashboard/landing/BranchesManager";
import FooterInfoManager from "@/pages/dashboard/landing/FooterInfoManager";
import DoctorApplicationsManager from "@/pages/dashboard/landing/DoctorApplicationsManager";

import { DEFAULT_LOCALE } from "./i18n/i18n/constant";
import I18nProvider from "./i18n/i18n/I18nProvider";

export const routes = [
  {
    path: "/",
    element: <Navigate to={`/${DEFAULT_LOCALE}`} replace />,
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/reset-password",
    element: (
      <Navigate
        to={`/${DEFAULT_LOCALE}/reset-password${
          typeof window !== "undefined" ? window.location.search : ""
        }`}
        replace
      />
    ),
    errorElement: <RouteErrorBoundary />,
  },
  {
    path: "/__/auth/action",
    element: (
      <Navigate
        to={`/${DEFAULT_LOCALE}/reset-password${
          typeof window !== "undefined" ? window.location.search : ""
        }`}
        replace
      />
    ),
    errorElement: <RouteErrorBoundary />,
  },

  {
    path: "/:locale",
    element: <I18nProvider />,
    errorElement: <RouteErrorBoundary />,
    children: [
      // Public Landing Page
      {
        index: true,
        element: <LandingPage />,
      },

      // Auth Routes
      {
        element: <AuthLayout />,
        children: [
          {
            path: "register",
            element: <Register />,
          },
          {
            path: "login",
            element: <Login />,
          },
          {
            path: "forgot-password",
            element: <ForgotPassword />,
          },
          {
            path: "reset-password",
            element: <ResetPassword />,
          },
          {
            path: "verify-code",
            element: <VerifyCode />,
          },
        ],
      },

      // Protected Dashboard (Accessible ONLY to super_admin, admin, doctor)
      {
        element: (
          <DashboardGuard>
            <DashboardLayout />
          </DashboardGuard>
        ),
        children: [
          {
            path: "dashboard",
            element: (
              <PagePermissionGuard pageKey="dashboard">
                <Dashboard />
              </PagePermissionGuard>
            ),
          },
          {
            path: "profile",
            element: (
              <PagePermissionGuard pageKey="profile">
                <Profile />
              </PagePermissionGuard>
            ),
          },
          {
            path: "users",
            element: (
              <PagePermissionGuard pageKey="users">
                <Users />
              </PagePermissionGuard>
            ),
          },
          {
            path: "setting",
            element: (
              <PagePermissionGuard pageKey="setting">
                <Setting />
              </PagePermissionGuard>
            ),
          },
          {
            path: "wallet",
            element: (
              <PagePermissionGuard pageKey="wallet">
                <Wallet />
              </PagePermissionGuard>
            ),
          },
          {
            path: "reports",
            element: (
              <PagePermissionGuard pageKey="reports">
                <Reports />
              </PagePermissionGuard>
            ),
          },

          // Compatibility redirects
          {
            path: "LandingPage",
            element: <Navigate to="dashboard/landing/hero-logo" replace />,
          },
          {
            path: "EditLanding",
            element: <Navigate to="dashboard/landing/hero-logo" replace />,
          },
          {
            path: "dashboard/landing",
            element: <Navigate to="hero-logo" replace />,
          },

          // Landing Page Management Routes (Controlled per-user via PagePermissionGuard; super_admin only by default)
          {
            path: "dashboard/landing/hero-logo",
            element: (
              <PagePermissionGuard pageKey="landing_hero_logo">
                <HeroLogoManager />
              </PagePermissionGuard>
            ),
          },
          {
            path: "dashboard/landing/quick-cards",
            element: (
              <PagePermissionGuard pageKey="landing_quick_cards">
                <QuickCardsManager />
              </PagePermissionGuard>
            ),
          },
          {
            path: "dashboard/landing/about-us",
            element: (
              <PagePermissionGuard pageKey="landing_about_us">
                <AboutUsManager />
              </PagePermissionGuard>
            ),
          },
          {
            path: "dashboard/landing/services",
            element: (
              <PagePermissionGuard pageKey="landing_services">
                <ServicesManager />
              </PagePermissionGuard>
            ),
          },
          {
            path: "dashboard/landing/doctors",
            element: (
              <PagePermissionGuard pageKey="landing_doctors">
                <DoctorsManager />
              </PagePermissionGuard>
            ),
          },
          {
            path: "dashboard/landing/testimonials",
            element: (
              <PagePermissionGuard pageKey="landing_testimonials">
                <TestimonialsManager />
              </PagePermissionGuard>
            ),
          },
          {
            path: "dashboard/landing/branches",
            element: (
              <PagePermissionGuard pageKey="landing_branches">
                <BranchesManager />
              </PagePermissionGuard>
            ),
          },
          {
            path: "dashboard/landing/footer",
            element: (
              <PagePermissionGuard pageKey="landing_footer">
                <FooterInfoManager />
              </PagePermissionGuard>
            ),
          },
          {
            path: "dashboard/landing/doctor-applications",
            element: (
              <PagePermissionGuard pageKey="landing_doctor_applications">
                <DoctorApplicationsManager />
              </PagePermissionGuard>
            ),
          },
        ],
      },
    ],
  },
];
