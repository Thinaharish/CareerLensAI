import { Navigate } from "react-router-dom";

function ProtectedRoute({ session, children }) {
  if (!session?.access) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

export default ProtectedRoute;