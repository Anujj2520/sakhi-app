import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { FirestoreErrorBoundary } from './components/FirestoreErrorBoundary.tsx';
import { AuthProvider, useAuth } from './context/AuthContext.tsx';
import { AdminDashboardPage } from './pages/AdminPages.tsx';
import { LoginPage, OtpVerificationPage, SignupPage } from './pages/AuthPages.tsx';
import {
  ContactPage,
  DevicePage,
  FeaturesPage,
  HomePage,
  HowItWorksPage,
  ResourcesPage,
} from './pages/PublicPages.tsx';
import {
  DashboardPage,
  SosPage,
  TrackingPage,
  WearablePage,
} from './pages/UserDashboardPages.tsx';
import {
  AlertsPage,
  EmergencyContactsPage,
  HealthPage,
  HistoryPage,
  SettingsPage,
} from './pages/UserOperationsPages.tsx';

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
        </BrowserRouter>
      </AuthProvider>
    </FirestoreErrorBoundary>
  );
}
