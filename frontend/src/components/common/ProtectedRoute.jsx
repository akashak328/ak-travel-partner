import { Navigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Spinner from "./Spinner";

export default function ProtectedRoute({ children, role }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) return (
    <div className="flex justify-center items-center min-h-screen">
      <div className="w-10 h-10 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
    </div>
  );

  if (!isAuthenticated()) return <Navigate to="/login" replace />;

  // Role-specific check
  if (role && user?.role !== role) {
    if (user?.role === "ROLE_ADMIN")    return <Navigate to="/admin/dashboard" replace />;
    if (user?.role === "ROLE_OPERATOR") return <Navigate to="/operator/dashboard" replace />;
    return <Navigate to="/" replace />;
  }

  return children;
}
