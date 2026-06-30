import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router";
import { useState } from "react";
import Auth from "./components/Auth.jsx";
import Dashboard from "./components/Dashboard.jsx";

function AppContent() {
  const [session, setSession] = useState({
    email: "demo@gmail.com",
  });
  const navigate = useNavigate();

  const handleAuthSuccess = (email) => {
    setSession({ email });
    navigate("/");
  };

  const handleLogout = () => {
    setSession(null);
    navigate("/login");
  };

  return (
    <Routes>
      <Route
        path="/login"
        element={
          session ? (
            <Navigate to="/" replace />
          ) : (
            <Auth mode="signin" onAuthSuccess={handleAuthSuccess} />
          )
        }
      />
      <Route
        path="/register"
        element={
          session ? (
            <Navigate to="/" replace />
          ) : (
            <Auth mode="signup" onAuthSuccess={handleAuthSuccess} />
          )
        }
      />
      <Route
        path="/"
        element={
          session ? (
            <Dashboard userEmail={session.email} onLogout={handleLogout} />
          ) : (
            <Navigate to="/login" replace />
          )
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
