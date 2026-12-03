import { Navigate, useLocation } from 'react-router-dom';

export default function ProtectedRoute({ children, requiredRole }) {
  const location = useLocation();
  const token = localStorage.getItem('openshelf_token');
  let user = null;
  try { user = JSON.parse(localStorage.getItem('openshelf_user') || 'null'); } catch { user = null; }

  if (!token) return <Navigate to="/login" replace state={{ from: location }} />;
  if (requiredRole && user?.role !== requiredRole) return <Navigate to="/" replace />;
  return children;
}
