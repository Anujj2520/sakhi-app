import { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { FirestoreErrorBoundary } from './components/FirestoreErrorBoundary.tsx';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';

// Lazy-load route bundles so initial web and Android APK startup stays fast
const HomePage = lazy(() => import('./pages/PublicPages.tsx').then((m) => ({ default: m.HomePage })));
const HowItWorksPage = lazy(() => import('./pages/PublicPages.tsx').then((m) => ({ default: m.HowItWorksPage })));
const FeaturesPage = lazy(() => import('./pages/PublicPages.tsx').then((m) => ({ default: m.FeaturesPage })));
const DevicePage = lazy(() => import('./pages/PublicPages.tsx').then((m) => ({ default: m.DevicePage })));
const ResourcesPage = lazy(() => import('./pages/PublicPages.tsx').then((m) => ({ default: m.ResourcesPage })));
const ContactPage = lazy(() => import('./pages/PublicPages.tsx').then((m) => ({ default: m.ContactPage })));

const LoginPage = lazy(() => import('./pages/AuthPages.tsx').then((m) => ({ default: m.LoginPage })));
const SignupPage = lazy(() => import('./pages/AuthPages.tsx').then((m) => ({ default: m.SignupPage })));
const OtpVerificationPage = lazy(() => import('./pages/AuthPages.tsx').then((m) => ({ default: m.OtpVerificationPage })));

const DashboardPage = lazy(() => import('./pages/UserDashboardPages.tsx').then((m) => ({ default: m.DashboardPage })));
const SosPage = lazy(() => import('./pages/UserDashboardPages.tsx').then((m) => ({ default: m.SosPage })));
const TrackingPage = lazy(() => import('./pages/UserDashboardPages.tsx').then((m) => ({ default: m.TrackingPage })));
const WearablePage = lazy(() => import('./pages/UserDashboardPages.tsx').then((m) => ({ default: m.WearablePage })));

const EmergencyContactsPage = lazy(() => import('./pages/UserOperationsPages.tsx').then((m) => ({ default: m.EmergencyContactsPage })));
const AlertsPage = lazy(() => import('./pages/UserOperationsPages.tsx').then((m) => ({ default: m.AlertsPage })));
const HealthPage = lazy(() => import('./pages/UserOperationsPages.tsx').then((m) => ({ default: m.HealthPage })));
const HistoryPage = lazy(() => import('./pages/UserOperationsPages.tsx').then((m) => ({ default: m.HistoryPage })));
const SettingsPage = lazy(() => import('./pages/UserOperationsPages.tsx').then((m) => ({ default: m.SettingsPage })));

const AdminDashboardPage = lazy(() => import('./pages/AdminPages.tsx').then((m) => ({ default: m.AdminDashboardPage })));

function PageFallback() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[#121316] text-sm text-[#C8CDD4]">
      Loading SAKHI 2.0…
    </div>
  );
}

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) return <PageFallback />;
  if (!user) return <Navigate to="/login" replace />;
  return <>{children}</>;
}

function AdminRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#121316] text-sm text-[#C8CDD4]">
        Verifying administrator access…
      </div>
    );
  }
  if (!user) return <Navigate to="/login" replace />;
  if (!user.isAdmin) return <Navigate to="/dashboard" replace />;
  return <>{children}</>;
}

export default function App() {
  return (
    <FirestoreErrorBoundary>
      <AuthProvider>
        <BrowserRouter>
          <Suspense fallback={<PageFallback />}>
            <Routes>
              <Route path="/" element={<HomePage />} />
              <Route path="/how-it-works" element={<HowItWorksPage />} />
              <Route path="/features" element={<FeaturesPage />} />
              <Route path="/device" element={<DevicePage />} />
              <Route path="/resources" element={<ResourcesPage />} />
              <Route path="/contact" element={<ContactPage />} />

              <Route path="/login" element={<LoginPage />} />
              <Route path="/signup" element={<SignupPage />} />
              <Route path="/verify-otp" element={<OtpVerificationPage />} />

              <Route path="/dashboard" element={<ProtectedRoute><DashboardPage /></ProtectedRoute>} />
              <Route path="/sos" element={<ProtectedRoute><SosPage /></ProtectedRoute>} />
              <Route path="/tracking" element={<ProtectedRoute><TrackingPage /></ProtectedRoute>} />
              <Route path="/wearable" element={<ProtectedRoute><WearablePage /></ProtectedRoute>} />
              <Route path="/contacts" element={<ProtectedRoute><EmergencyContactsPage /></ProtectedRoute>} />
              <Route path="/alerts" element={<ProtectedRoute><AlertsPage /></ProtectedRoute>} />
              <Route path="/health" element={<ProtectedRoute><HealthPage /></ProtectedRoute>} />
              <Route path="/history" element={<ProtectedRoute><HistoryPage /></ProtectedRoute>} />
              <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />

              <Route path="/admin" element={<AdminRoute><AdminDashboardPage /></AdminRoute>} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </Suspense>
        </BrowserRouter>
      </AuthProvider>
    </FirestoreErrorBoundary>
  );
}
