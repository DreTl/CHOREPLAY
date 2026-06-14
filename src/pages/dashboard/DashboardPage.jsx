import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import ParentDashboard from './ParentDashboard';
import StudentDashboard from './StudentDashboard';

const DashboardPage = () => {
  const { user } = useAuth();

  if (user?.role === 'student') return <StudentDashboard />;
  if (user?.role === 'admin') return <Navigate to="/admin" replace />;
  return <ParentDashboard />;
};

export default DashboardPage;
