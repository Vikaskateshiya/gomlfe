import { ReactNode } from "react";
import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAppSelector } from "../store/hooks";

interface DataProtectedRouteProps {
  children?: ReactNode;
}

const DataProtectedRoute = ({ children }: DataProtectedRouteProps) => {
  const { patientInfo } = useAppSelector((state) => state.patient);
  const location = useLocation();

  // Redirect to /home if there's no patient info
  if (
    patientInfo === null &&
    location.pathname !== "/" &&
    location.pathname !== "/home"
  ) {
    return <Navigate to="/home" replace />;
  }

  // Allow both nested routes and direct children
  return children ? <>{children}</> : <Outlet />;
};

export default DataProtectedRoute;
