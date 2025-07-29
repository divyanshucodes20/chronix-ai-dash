import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuthStore } from "@/lib/store";
import { authAPI } from "@/services/api";
import { useToast } from "@/hooks/use-toast";
import { Loader2 } from "lucide-react";

export const OAuthCallback = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { login } = useAuthStore();
  const { toast } = useToast();

  useEffect(() => {
    const handleCallback = async () => {
      const code = searchParams.get("code");
      const error = searchParams.get("error");

      if (error) {
        toast({
          title: "Authentication Failed",
          description: "GitHub authentication was cancelled or failed",
          variant: "destructive",
        });
        navigate("/login");
        return;
      }

      if (!code) {
        toast({
          title: "Error",
          description: "No authorization code received",
          variant: "destructive",
        });
        navigate("/login");
        return;
      }

      try {
        const response = await authAPI.handleOAuthCallback(code);
        const userProfile = await authAPI.getCurrentUser();
        
        login(userProfile, response.token);
        toast({
          title: "Success",
          description: "Successfully authenticated with GitHub",
        });
        navigate("/dashboard");
      } catch (error) {
        console.error("OAuth callback error:", error);
        toast({
          title: "Authentication Failed",
          description: "Failed to complete GitHub authentication",
          variant: "destructive",
        });
        navigate("/login");
      }
    };

    handleCallback();
  }, [searchParams, navigate, login, toast]);

  return (
    <div className="min-h-screen flex items-center justify-center">
      <div className="text-center space-y-4">
        <Loader2 className="h-8 w-8 animate-spin mx-auto" />
        <h2 className="text-xl font-semibold">Completing authentication...</h2>
        <p className="text-muted-foreground">Please wait while we set up your account</p>
      </div>
    </div>
  );
};