import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import "bootstrap/dist/css/bootstrap.min.css";
import "./App.css";

import Home from "./Pages/Home/Home";
import NewSession from "./Pages/Sessions/NewSession/NewSession";
import Sessions from "./Pages/Sessions/Sessions";
import SessionDetails from "./Pages/Sessions/SessionDetails/SessionDetails";
import Patients from "./Pages/Patients/Patients";
import PatientForm from "./Pages/Patients/PatientForm";
import PatientDetails from "./Pages/Patients/PatientDetails";
import Login from "./Pages/Login/Login";
import Register from "./Pages/Register/Register";
import ForgotPassword from "./Pages/ForgotPassword/ForgotPassword";
import UploadAudio from "./Pages/UploadAudio/UploadAudio";
import Help from "./Pages/Help/Help";
import ContactSupport from "./Pages/Help/ContactSupport";
import Settings from "./Pages/Settings/Settings";
import AccountSettings from "./Pages/Settings/AccountSettings";
import Search from "./Pages/Search/Search";
import SuperAdminDashboard from "./Pages/SuperAdmin/Dashboard";
import AllUsers from "./Pages/SuperAdmin/AllUsers";
import Organizations from "./Pages/SuperAdmin/Organizations";
import SuperAdminRoute from "./Components/SuperAdminRoute";
import RegularUserRoute from "./Components/RegularUserRoute";
import { ToastContainer } from "react-toastify";
import DataProtectedRoute from "./Components/DataProtectedRoute";
import AuthInitializer from "./Components/AuthInitializer";
import { useAppSelector } from "./store/hooks";

// Component to handle root path routing
function RootRouter() {
  const { isAuthenticated } = useAppSelector((state) => state.auth);

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  // Check user role from JWT token and redirect accordingly
  const token = localStorage.getItem('auth_token');
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split('.')[1])) as { role?: string };
      const redirectPath = payload.role === 'super_admin' ? '/super-admin' : '/home';
      return <Navigate to={redirectPath} replace />;
    } catch (e) {
      console.error("Error decoding token:", e);
      return <Navigate to="/login" replace />;
    }
  }

  return <Navigate to="/login" replace />;
}

function App() {
  return (
    <AuthInitializer>
      <Router>
        <Routes>
          <Route path="/" element={<RootRouter />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/forgot-password" element={<ForgotPassword />} />

          {/* Regular User Protected Routes */}
          <Route element={<RegularUserRoute />}>
            <Route path="/home" element={<Home />} />
            <Route path="/sessions" element={<Sessions />} />
            <Route path="/session/:sessionId" element={<SessionDetails />} />
            <Route path="/new-session" element={<NewSession />} />
            <Route path="/patients" element={<Patients />} />
            <Route path="/patients/new" element={<PatientForm />} />
            <Route path="/patients/view/:patientId" element={<PatientDetails />} />
            <Route path="/patients/edit/:patientId" element={<PatientForm />} />
            <Route path="/help" element={<Help />} />
            <Route path="/help/contact" element={<ContactSupport />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/settings/account" element={<AccountSettings />} />
            <Route path="/search" element={<Search />} />
            <Route
              path="/upload"
              element={
                <DataProtectedRoute>
                  <UploadAudio />
                </DataProtectedRoute>
              }
            />
          </Route>

          {/* Super Admin Routes */}
          <Route element={<SuperAdminRoute />}>
            <Route path="/super-admin" element={<SuperAdminDashboard />} />
            <Route path="/super-admin/users" element={<AllUsers />} />
            <Route path="/super-admin/organizations" element={<Organizations />} />
          </Route>

          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>

        <ToastContainer
          position="bottom-right"
          autoClose={3000}
          hideProgressBar={false}
          newestOnTop={false}
          closeOnClick={true}
          rtl={false}
          pauseOnFocusLoss={false}
          draggable={false}
          pauseOnHover={false}
          theme="light"
        />
      </Router>
    </AuthInitializer>
  );
}

export default App;
