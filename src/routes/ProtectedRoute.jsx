import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import FloatingBlobs from '../components/effects/FloatingBlobs';

const ProtectedRoute = ({ children, roles }) => {
  const { isAuthenticated, user, initializing } = useAuth();

  if (initializing) {
    return (
      <div className="relative flex min-h-screen items-center justify-center bg-bg-deep">
        <FloatingBlobs className="opacity-30" />
        <div className="relative text-center">
          <div className="mx-auto h-12 w-12 animate-spin rounded-full border-4 border-primary/20 border-t-primary" />
          <p className="mt-4 text-sm text-text-muted">Loading CHOREPLAY...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (roles && !roles.includes(user?.role)) {
    if (user?.role === 'admin') return <Navigate to="/admin" replace />;
    if (user?.role === 'student') return <Navigate to="/dashboard" replace />;
    return <Navigate to="/dashboard" replace />;
  }

  return children;
};

export default ProtectedRoute;
