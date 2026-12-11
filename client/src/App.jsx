import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { useDispatch, useSelector } from 'react-redux';
import { Toaster } from 'react-hot-toast';
import { fetchCurrentUser } from './features/auth/authSlice.js';
import ProtectedRoute from './routes/ProtectedRoute.jsx';
import RoleRoute from './routes/RoleRoute.jsx';
import AuthLayout from './layouts/AuthLayout.jsx';
import DashboardLayout from './layouts/DashboardLayout.jsx';
import LoginPage from './pages/auth/LoginPage.jsx';
import RegisterPage from './pages/auth/RegisterPage.jsx';
import ForgotPasswordPage from './pages/auth/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/auth/ResetPasswordPage.jsx';

const DashboardPage = lazy(() => import('./pages/student/DashboardPage.jsx'));
const ProfilePage = lazy(() => import('./pages/student/ProfilePage.jsx'));
const LeaderboardPage = lazy(() => import('./pages/student/LeaderboardPage.jsx'));
const ResumeAtsPage = lazy(() => import('./pages/student/ResumeAtsPage.jsx'));
const SubjectsHubPage = lazy(() => import('./pages/learning/SubjectsHubPage.jsx'));
const SubjectDetailPage = lazy(() => import('./pages/learning/SubjectDetailPage.jsx'));
const TopicReaderPage = lazy(() => import('./pages/learning/TopicReaderPage.jsx'));
const RevisionBookmarksPage = lazy(() => import('./pages/learning/RevisionBookmarksPage.jsx'));
const QABankPage = lazy(() => import('./pages/learning/QABankPage.jsx'));
const QuizBuilderPage = lazy(() => import('./pages/quiz/QuizBuilderPage.jsx'));
const QuizRunnerPage = lazy(() => import('./pages/quiz/QuizRunnerPage.jsx'));
const QuizResultsPage = lazy(() => import('./pages/quiz/QuizResultsPage.jsx'));
const InterviewSetupPage = lazy(() => import('./pages/interview/InterviewSetupPage.jsx'));
const InterviewRoomPage = lazy(() => import('./pages/interview/InterviewRoomPage.jsx'));
const InterviewReportPage = lazy(() => import('./pages/interview/InterviewReportPage.jsx'));
const CodingListPage = lazy(() => import('./pages/coding/CodingListPage.jsx'));
const CodingWorkspacePage = lazy(() => import('./pages/coding/CodingWorkspacePage.jsx'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage.jsx'));

function RouteLoader() {
  return (
    <div className="flex min-h-[320px] items-center justify-center">
      <div className="h-7 w-7 animate-spin rounded-full border-2 border-brand-purple border-t-transparent" />
    </div>
  );
}

export default function App() {
  const dispatch = useDispatch();
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    if (token) {
      dispatch(fetchCurrentUser());
    }
  }, [dispatch, token]);

  return (
    <BrowserRouter>
      <Toaster
        position="top-right"
        toastOptions={{
          style: {
            background: '#FFFFFF',
            color: '#202039',
            border: '1px solid #EBE9F3',
            boxShadow: '0 4px 20px rgba(102, 87, 217, 0.12)',
            fontSize: '13px',
          },
        }}
      />

      <Suspense fallback={<RouteLoader />}>
        <Routes>
          <Route element={<AuthLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/register" element={<RegisterPage />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/reset-password/:token" element={<ResetPasswordPage />} />
          </Route>

          <Route element={<ProtectedRoute />}>
            <Route element={<DashboardLayout />}>
              <Route path="/dashboard" element={<DashboardPage />} />
              <Route path="/profile" element={<ProfilePage />} />
              <Route path="/leaderboard" element={<LeaderboardPage />} />
              <Route path="/resume-ats" element={<ResumeAtsPage />} />

              {/* Learning Modules */}
              <Route path="/learn" element={<SubjectsHubPage />} />
              <Route path="/learn/bookmarks" element={<RevisionBookmarksPage />} />
              <Route path="/learn/qa-bank" element={<QABankPage />} />
              <Route path="/learn/:subjectSlug" element={<SubjectDetailPage />} />
              <Route path="/learn/:subjectSlug/:topicSlug" element={<TopicReaderPage />} />

              {/* MCQ & Placement Mock Engine */}
              <Route path="/quizzes" element={<QuizBuilderPage />} />
              <Route path="/quizzes/attempts/:attemptId" element={<QuizRunnerPage />} />
              <Route path="/quizzes/attempts/:attemptId/results" element={<QuizResultsPage />} />

              {/* AI Mock Interviewer */}
              <Route path="/interviews" element={<InterviewSetupPage />} />
              <Route path="/interviews/:sessionId" element={<InterviewRoomPage />} />
              <Route path="/interviews/:sessionId/report" element={<InterviewReportPage />} />

              {/* Coding Lab & Sandboxed Execution */}
              <Route path="/coding" element={<CodingListPage />} />
              <Route path="/coding/:slug" element={<CodingWorkspacePage />} />

              {/* Admin Console */}
              <Route element={<RoleRoute allowedRoles={['admin']} />}>
                <Route path="/admin/*" element={<AdminDashboardPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}
