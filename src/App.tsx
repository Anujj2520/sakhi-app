import { useEffect, useState } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import {
  AboutPage,
  ContactPage,
  DevicePublicPage,
  HomePage,
  HowItWorksPage,
  SafetyResourcesPage,
  TechnologyPage,
} from './pages/PublicPages.tsx';
import { LoginPage, OtpVerificationPage, SignupPage } from './pages/AuthPages.tsx';
import {
  DashboardPage,
  EmergencySosPage,
  LiveLocationPage,
  MyDevicePage,
} from './pages/UserDashboardPages.tsx';
import {
  AlertsPage,
  EmergencyContactsPage,
  EmergencyHistoryPage,
  HealthMonitoringPage,
  ProfileSettingsPage,
} from './pages/UserOperationsPages.tsx';
import { AdminRouterView } from './pages/AdminPages.tsx';

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121316] text-sm text-[#C8CDD4]">
        Loading Sakhi Safety Console...
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121316] text-sm text-[#C8CDD4]">
        Verifying administrator access...
      </div>
    );
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (!user.isAdmin) {
    return <Navigate to="/dashboard" replace />;
  }
  return <>{children}</>;
}

function AppRoutes() {
  return (
    <Routes>
      {/* Public Pages */}
      <Route path="/" element={<HomePage />} />
      <Route path="/about" element={<AboutPage />} />
      <Route path="/how-it-works" element={<HowItWorksPage />} />
      <Route path="/technology" element={<TechnologyPage />} />
      <Route path="/device" element={<DevicePublicPage />} />
      <Route path="/safety-resources" element={<SafetyResourcesPage />} />
      <Route path="/contact" element={<ContactPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route path="/signup" element={<SignupPage />} />
      <Route path="/verify-otp" element={<OtpVerificationPage />} />

      {/* Authenticated User Pages */}
      <Route
        path="/dashboard"
        element={
          <ProtectedRoute>
            <DashboardPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <ProfileSettingsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/settings"
        element={
          <ProtectedRoute>
            <ProfileSettingsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/device-manager"
        element={
          <ProtectedRoute>
            <MyDevicePage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/sos"
        element={
          <ProtectedRoute>
            <EmergencySosPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/location"
        element={
          <ProtectedRoute>
            <LiveLocationPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/contacts"
        element={
          <ProtectedRoute>
            <EmergencyContactsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/alerts"
        element={
          <ProtectedRoute>
            <AlertsPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/health"
        element={
          <ProtectedRoute>
            <HealthMonitoringPage />
          </ProtectedRoute>
        }
      />
      <Route
        path="/history"
        element={
          <ProtectedRoute>
            <EmergencyHistoryPage />
          </ProtectedRoute>
        }
      />

      {/* Administrator Pages */}
      <Route
        path="/admin"
        element={
          <AdminRoute>
            <AdminRouterView section="overview" />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/users"
        element={
          <AdminRoute>
            <AdminRouterView section="users" />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/devices"
        element={
          <AdminRoute>
            <AdminRouterView section="devices" />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/incidents"
        element={
          <AdminRoute>
            <AdminRouterView section="incidents" />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/alerts"
        element={
          <AdminRoute>
            <AdminRouterView section="alerts" />
          </AdminRoute>
        }
      />
      <Route
        path="/admin/system"
        element={
          <AdminRoute>
            <AdminRouterView section="system" />
          </AdminRoute>
        }
      />

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  const [mapsQuotaExceeded, setMapsQuotaExceeded] = useState(false);

  useEffect(() => {
    const onQuota = () => setMapsQuotaExceeded(true);
    window.addEventListener('gmp-quota-exceeded', onQuota);
    return () => window.removeEventListener('gmp-quota-exceeded', onQuota);
  }, []);

  return (
    <AuthProvider>
      {mapsQuotaExceeded && (
        <div className="bg-amber-50 border-b border-amber-200 text-amber-900 px-4 py-2.5 text-xs md:text-sm text-center sticky top-0 z-50 shadow-sm">
          <span>
            Google Maps Platform quota reached. If you are the app owner, visit{' '}
            <a
              href="https://developers.google.com/maps/ai/ai-studio?utm_campaign=gmp_mcp_codeassist_v1_aistudio#quota_exceeded_errors"
              target="_blank"
              rel="noopener noreferrer"
              className="underline font-semibold text-amber-950 hover:text-amber-800"
            >
              maps developer site
            </a>{' '}
            for instructions to update your account.
          </span>
        </div>
      )}
      <AppRoutes />
    </AuthProvider>
  );
}
