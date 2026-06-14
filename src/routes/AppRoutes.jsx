import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import ProtectedRoute from './ProtectedRoute';
import AuthLayout from '../layouts/AuthLayout';
import DashboardLayout from '../layouts/DashboardLayout';
import LandingPage from '../pages/landing/LandingPage';
import LoginPage from '../pages/auth/LoginPage';
import RegisterPage from '../pages/auth/RegisterPage';
import ForgotPasswordPage from '../pages/auth/ForgotPasswordPage';
import ChildrenPage from '../pages/children/ChildrenPage';
import PreferencesPage from '../pages/preferences/PreferencesPage';
import DashboardPage from '../pages/dashboard/DashboardPage';
import ChoresPage from '../pages/chores/ChoresPage';
import TasksPage from '../pages/tasks/TasksPage';
import RewardsPage from '../pages/rewards/RewardsPage';
import LeaderboardPage from '../pages/leaderboard/LeaderboardPage';
import ReportsPage from '../pages/reports/ReportsPage';
import NotificationsPage from '../pages/notifications/NotificationsPage';
import ProfilePage from '../pages/profile/ProfilePage';
import SettingsPage from '../pages/settings/SettingsPage';
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminUsersPage from '../pages/admin/AdminUsersPage';
import AutomationPage from '../pages/automation/AutomationPage';

const PublicRoute = ({ children }) => {
  const { isAuthenticated, user } = useAuth();
  if (isAuthenticated) {
    return <Navigate to={user?.role === 'admin' ? '/admin' : '/dashboard'} replace />;
  }
  return children;
};

const AppRoutes = () => (
  <Routes>
    <Route element={<AuthLayout />}>
      <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
      <Route path="/register" element={<PublicRoute><RegisterPage /></PublicRoute>} />
      <Route path="/forgot-password" element={<PublicRoute><ForgotPasswordPage /></PublicRoute>} />
    </Route>

    <Route element={<ProtectedRoute><DashboardLayout /></ProtectedRoute>}>
      <Route path="/dashboard" element={<DashboardPage />} />
      <Route path="/children" element={<ProtectedRoute roles={['parent']}><ChildrenPage /></ProtectedRoute>} />
      <Route path="/preferences" element={<ProtectedRoute roles={['student']}><PreferencesPage /></ProtectedRoute>} />
      <Route path="/chores" element={<ProtectedRoute roles={['parent', 'admin']}><ChoresPage /></ProtectedRoute>} />
      <Route path="/automation" element={<ProtectedRoute roles={['parent', 'admin']}><AutomationPage /></ProtectedRoute>} />
      <Route path="/tasks" element={<ProtectedRoute roles={['student']}><TasksPage /></ProtectedRoute>} />
      <Route path="/rewards" element={<RewardsPage />} />
      <Route path="/leaderboard" element={<LeaderboardPage />} />
      <Route path="/reports" element={<ProtectedRoute roles={['parent', 'admin']}><ReportsPage /></ProtectedRoute>} />
      <Route path="/notifications" element={<NotificationsPage />} />
      <Route path="/profile" element={<ProfilePage />} />
      <Route path="/settings" element={<SettingsPage />} />
      <Route path="/admin" element={<ProtectedRoute roles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="/admin/users" element={<ProtectedRoute roles={['admin']}><AdminUsersPage /></ProtectedRoute>} />
    </Route>

    <Route path="/" element={<LandingPage />} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

export default AppRoutes;
