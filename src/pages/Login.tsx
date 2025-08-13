import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Github, Loader2, ArrowLeft } from "lucide-react";
import { PostLoginLoading } from "@/components/Loading/PostLoginLoading";
import { authAPI } from "@/services/api";
import { useToast } from "@/components/ui/use-toast";
import { useNavigate, Link } from "react-router-dom";

export const Login = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [backendComplete, setBackendComplete] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleGitHubLogin = async () => {
    try {
      setIsLoading(true);
      await authAPI.handleGitHubLogin();
      setBackendComplete(true);
    } catch (error: any) {
      toast({
        title: "Login Failed",
        description: error?.message || "Unable to login with GitHub",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  if (isLoading) {
    return (
      <PostLoginLoading
        backendComplete={backendComplete}
        onComplete={() => navigate("/dashboard")}
      />
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      <Button
        onClick={handleGitHubLogin}
        variant="gradient"
        className="w-full max-w-xs"
      >
        <Github className="h-5 w-5 mr-2" /> Login with GitHub
      </Button>
    </div>
  );
};
