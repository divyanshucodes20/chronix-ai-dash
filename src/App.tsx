import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Routes, Route, useNavigate } from "react-router-dom";
import { Suspense, lazy, useEffect } from "react";
import AuthLogin from "./pages/AuthLogin";
// import { AUTH_TOKEN_KEY } from "../const";
import { ProtectedRoute } from "./components/ProtectedRoute";
import { useAuthStore } from "@/lib/store";
import { authAPI } from "@/services/api";

const Landing = lazy(() => import("./pages/Landing"));
const Login = lazy(() => import("./pages/Login"));
const Dashboard = lazy(() => import("./pages/Dashboard"));
const Repository = lazy(() => import("./pages/Repository"));
const Team = lazy(() => import("./pages/Team"));
const Demo = lazy(() => import("./pages/Demo"));
const NotFound = lazy(() => import("./pages/NotFound"));
const UserOrgDashboard = lazy(() => import("./pages/UserOrgDashboard"));
const OrgRepository = lazy(() => import("./pages/OrgRepository"));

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
        <Suspense
          fallback={
            <div className="fixed inset-0 z-50 flex flex-col items-center justify-center min-h-screen w-full bg-gradient-to-br from-accent/40 via-primary/30 to-background animate-fadeIn">
              <div className="flex flex-col items-center justify-center w-full max-w-md p-10 rounded-2xl shadow-2xl bg-background/90 backdrop-blur-xl border border-accent/20">
                <div className="animate-spin rounded-full h-14 w-14 border-b-4 border-primary mb-4" />
                <h2 className="text-2xl font-extrabold mb-2 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent tracking-tight">
                  Loading dashboard...
                </h2>
                <p className="text-muted-foreground mb-4 text-lg font-medium">Please wait while we prepare your experience.</p>
                <div className="w-full h-4 bg-muted rounded-full overflow-hidden shadow-lg mb-2">
                  <div className="h-full bg-gradient-to-r from-primary via-accent to-yellow-400 animate-pulse" style={{ width: '80%' }} />
                </div>
                <div className="mt-6 text-base text-primary animate-pulse font-semibold">
                  "Unlocking insights. Your dashboard is almost ready!"
                </div>
              </div>
            </div>
          }
        >
          <Routes>
            <Route path="/auth/login" element={<AuthLogin />} />
            <Route path="/" element={<Landing />} />
            <Route path="/login" element={<Login />} />
            {/* <Route path="/auth/callback" element={<OAuthCallback />} /> */}
            <Route path="/demo" element={<Demo />} />
            <Route path="/demo/:repoId" element={<Demo />} />
            <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
            <Route path="/dashboard/org" element={<ProtectedRoute><UserOrgDashboard /></ProtectedRoute>} />
            <Route path="/repo/:name" element={<ProtectedRoute><Repository /></ProtectedRoute>} />
            <Route path="/org-repo/:name" element={<ProtectedRoute><OrgRepository /></ProtectedRoute>} />
            <Route path="/team" element={<ProtectedRoute><Team /></ProtectedRoute>} />
            <Route path="*" element={<NotFound />} />
          </Routes>
        </Suspense>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
