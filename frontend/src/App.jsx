import { useEffect } from "react";
import { Routes, Route, useNavigate } from "react-router-dom";
import { useQueryClient } from "@tanstack/react-query";

import MemoryPage from "./pages/MemoryPage";
import HomePage from "./pages/Home";
import LoginPage from "./pages/Login";
import Register from "./pages/Register";
import DashboardPage from "./pages/Dashboard";

import ProtectedRoute from "./components/ProtectedRoute";
import ChatPage from "./pages/Chat";
function App() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Handle Expired Session
  useEffect(() => {
    const handleSessionExpired = () => {
      queryClient.setQueryData(["currentUser"], null);

      navigate("/", { replace: true });
    };

    window.addEventListener("auth:session-expired", handleSessionExpired);

    return () => {
      window.removeEventListener("auth:session-expired", handleSessionExpired);
    };
  }, [navigate, queryClient]);

  return (
    <>
    
      <Routes>
        {/* Public Routes */}
        <Route path="/" element={<HomePage />} />
        <Route path="/chat" element={<ChatPage />} />

        <Route path="/login" element={<LoginPage />} />

        <Route path="/register" element={<Register />} />

        {/* Protected Routes */}
        <Route element={<ProtectedRoute />}>
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/memory" element={<MemoryPage />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
