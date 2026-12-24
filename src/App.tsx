import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { BookOpen, Loader2, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Layout } from './components/Layout';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AdminPage } from './pages/AdminPage';
import { DashboardPage } from './pages/DashboardPage';
import { LeaderboardPage } from './pages/LeaderboardPage';
import { LessonPage } from './pages/LessonPage';
import { LoginPage } from './pages/LoginPage';
import { ProfilePage } from './pages/ProfilePage';
import { ProgressPage } from './pages/ProgressPage';
import { QuizHubPage } from './pages/QuizHubPage';
import { ResetPasswordPage } from './pages/ResetPasswordPage';
import { StudyPage } from './pages/StudyPage';
import { SubjectsPage } from './pages/SubjectsPage';
import { UploadPage } from './pages/UploadPage';

const FullScreenLoader: React.FC = () => (
  <div className="min-h-screen bg-[#0F172A] flex flex-col items-center justify-center gap-3 text-slate-300">
    <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#14B8A6] text-[#0F172A] shadow-lg shadow-[#14B8A6]/20">
      <BookOpen className="h-6 w-6" />
    </div>
    <div className="flex items-center gap-2 text-sm font-medium">
      <Loader2 className="h-4 w-4 animate-spin text-[#14B8A6]" />
      <span>Loading Bezos Study...</span>
    </div>
  </div>
);

const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading, isPasswordRecovery } = useAuth();

  if (loading) {
    return <FullScreenLoader />;
  }

  if (isPasswordRecovery) {
    return <Navigate to="/reset-password" replace />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return <Layout>{children}</Layout>;
};

const AdminRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, profile, loading, isPasswordRecovery } = useAuth();

  if (loading) {
    return <FullScreenLoader />;
  }

  if (isPasswordRecovery) {
    return <Navigate to="/reset-password" replace />;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (profile?.role !== 'admin') {
    return (
      <Layout>
        <div className="mx-auto max-w-md py-12">
          <div className="rounded-2xl border border-red-500/40 bg-[#1E293B] p-6 sm:p-8 text-center space-y-4">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-red-500/15 text-red-400 border border-red-500/30">
              <ShieldAlert className="h-7 w-7" />
            </div>
            <h1 className="text-xl font-extrabold text-white">Access Denied</h1>
            <p className="text-sm text-[#94A3B8]">
              You do not have administrator permissions to view this page.
            </p>
            <Link
              to="/"
              className="inline-flex items-center justify-center rounded-xl bg-[#14B8A6] px-5 py-2.5 text-sm font-bold text-[#0F172A] hover:bg-[#0D9488] transition"
            >
              Back to Home
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

  return <Layout>{children}</Layout>;
};

const PublicOnlyRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { user, loading, isPasswordRecovery } = useAuth();

  if (loading) {
    return <FullScreenLoader />;
  }

  if (isPasswordRecovery) {
    return <Navigate to="/reset-password" replace />;
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};

export const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route
            path="/login"
            element={
              <PublicOnlyRoute>
                <LoginPage />
              </PublicOnlyRoute>
            }
          />
          <Route path="/reset-password" element={<ResetPasswordPage />} />
          <Route path="/auth" element={<Navigate to="/login" replace />} />

          <Route
            path="/"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/subjects"
            element={
              <ProtectedRoute>
                <SubjectsPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/subjects/:subjectId/lesson/:lessonId"
            element={
              <ProtectedRoute>
                <LessonPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/progress"
            element={
              <ProtectedRoute>
                <ProgressPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/quiz"
            element={
              <ProtectedRoute>
                <QuizHubPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/profile"
            element={
              <ProtectedRoute>
                <ProfilePage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/upload"
            element={
              <ProtectedRoute>
                <UploadPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/study/:pdfId"
            element={
              <ProtectedRoute>
                <StudyPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/leaderboard"
            element={
              <ProtectedRoute>
                <LeaderboardPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <AdminRoute>
                <AdminPage />
              </AdminRoute>
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
