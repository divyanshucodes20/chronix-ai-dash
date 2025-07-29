import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { Landing } from "./pages/Landing";
import { Login } from "./pages/Login";
import { Dashboard } from "./pages/Dashboard";
import { Repository } from "./pages/Repository";
import { Team } from "./pages/Team";
import { OAuthCallback } from "./pages/OAuthCallback";
import NotFound from "./pages/NotFound";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useEffect } from "react";
import { useAuthStore } from "@/lib/store";
import { authAPI } from "@/services/api";

const queryClient = new QueryClient();

// useEffect(() => {
//   async function fetchProfile() {
//     try {
//       const user = await authAPI.getCurrentUser();
//       useAuthStore.getState().login(user);
//     } catch {
//       await authAPI.logout();
//       useAuthStore.getState().logout();
//     }
//   }

//   fetchProfile();
// }, []);


const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Landing />} />
          <Route path="/login" element={<Login />} />
          <Route path="/auth/callback" element={<OAuthCallback />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/repo/:name" element={<ProtectedRoute><Repository /></ProtectedRoute>} />
          <Route path="/team" element={<ProtectedRoute><Team /></ProtectedRoute>} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
