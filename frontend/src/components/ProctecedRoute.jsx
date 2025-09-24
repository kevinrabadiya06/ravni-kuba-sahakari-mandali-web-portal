import { Navigate, useLocation } from "react-router-dom";

const ProtectedRoute = ({ children }) => {
  const token = localStorage.getItem("token");
  const mustChange = localStorage.getItem("mustChangePassword") === "1";
  const location = useLocation();
  if (!token) return <Navigate to="/login" />;
  if (mustChange && location.pathname !== "/profile") return <Navigate to="/profile" />;
  return children;
};

export default ProtectedRoute;
