import React from "react";
import { Navigate, Outlet } from "react-router-dom";
import { useAppSelector } from "../store/hooks";

const SuperAdminRoute = () => {
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check user role from JWT token
  const token = localStorage.getItem('auth_token');
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1]));
      if (payload.role === 'super_admin') {
        return <Outlet />;
      }
      // Non-super admins trying to access super admin routes
      return <Navigate to="/home" replace />;
    } catch (e) {
      console.error("Error decoding token:", e);
      return <Navigate to="/login" replace />;
    }
  }

  return <Navigate to="/login" replace />;
};

export default SuperAdminRoute;
