// Garde de route : réserve l'accès aux administrateurs authentifiés.
import { Navigate, Outlet, useLocation } from 'react-router-dom';
import useAuth from '../hooks/useAuth.js';

export default function ProtectedRoute() {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="d-flex flex-column align-items-center justify-content-center min-vh-100 bg-mhdp-light">
        <div className="spinner-border text-primary" role="status" aria-hidden="true" />
        <p className="mt-3 text-mhdp-muted mb-0">Vérification de la session…</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/admin/connexion" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
