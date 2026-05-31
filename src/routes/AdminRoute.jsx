import { Navigate } from "react-router-dom";
import useAdmin from "../hooks/useAdmin";
import useAuth from "../hooks/useAuth";
import Loader from "../components/shared/Loader";

export default function AdminRoute({ children }) {
  const { user, loading } = useAuth();
  const [isAdmin, isPending] = useAdmin();

  if (loading || isPending) return <Loader />;
  if (!user || !isAdmin) return <Navigate to="/" replace />;
  return children;
}
