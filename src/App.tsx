import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route, useNavigate } from "react-router-dom";
import { Landing } from "./pages/Landing";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Repository } from "./pages/Repository";
import { Team } from "./pages/Team";
import { Demo } from "./pages/Demo";
import { Integrations } from "./pages/Integrations";
// import { OAuthCallback } from "./pages/OAuthCallback";
import NotFound from "./pages/NotFound";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useEffect } from "react";
import { useAuthStore } from "@/lib/store";
import { authAPI } from "@/services/api";

const queryClient = new QueryClient();

const App = () => {
  const navigate = useNavigate();

  useEffect(() => {
    async function fetchProfile() {
      try {
        const user = await authAPI.getCurrentUser();
        useAuthStore.getState().login(user);
        navigate("/dashboard");
      } catch {
        await authAPI.logout();
        useAuthStore.getState().logout();
      }
    }
    fetchProfile();
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          {/* <Route path="/auth/callback" element={<OAuthCallback />} /> */}
          <Route path="/demo" element={<Demo />} />
          <Route path="/demo/:repoId" element={<Demo />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/repo/:name" element={<ProtectedRoute><Repository /></ProtectedRoute>} />
          <Route path="/team" element={<ProtectedRoute><Team /></ProtectedRoute>} />
          <Route path="/integrations" element={<ProtectedRoute><Integrations /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
