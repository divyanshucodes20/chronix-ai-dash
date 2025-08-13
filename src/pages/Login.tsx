import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Github, BarChart3, Users, GitBranch, Plus, Loader2, ArrowLeft } from "lucide-react";
import heroBg from "@/assets/hero-bg.jpg";
import { PATLoginModal } from "@/components/Auth/PATLoginModal";
import { authAPI } from "@/services/api";
import { useToast } from "@/components/ui/use-toast";
import { Link, useNavigate } from "react-router-dom";
import { PostLoginLoading } from "@/components/Loading/PostLoginLoading";

export const Login = () => {
  const [showPATModal, setShowPATModal] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [backendComplete, setBackendComplete] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  const handleGitHubLogin = async () => {
    try {
      setIsLoading(true);
      await authAPI.handleGitHubLogin(); // wait for backend
      setBackendComplete(true); // triggers PostLoginLoading to navigate
    } catch (error: any) {
      toast({
        title: "Login Failed",
        description: error?.message || "Unable to login with GitHub",
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };

  const handleEnhancedAccess = () => {
    setShowPATModal(true);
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
    <div
      className="min-h-screen flex items-center justify-center p-4 relative"
      style={{
        backgroundImage: `linear-gradient(rgba(0,0,0,0.7), rgba(0,0,0,0.8)), url(${heroBg})`,
        backgroundSize: "cover",
        backgroundPosition: "center",
        backgroundAttachment: "fixed",
      }}
    >
      {/* Back to Home */}
      <div className="absolute top-4 left-4 z-10">
        <Link to="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Back to Home</span>
            <span className="sm:hidden">Home</span>
          </Button>
        </Link>
      </div>

      <div className="w-full max-w-lg space-y-8 mt-32 sm:mt-8">
        {/* Individual Developer Card */}
        <Card className="border-primary/10 shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader className="text-center">
            <div className="mx-auto h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
              <Github className="h-6 w-6 text-primary" />
            </div>
            <CardTitle>Individual Developer</CardTitle>
            <CardDescription>
              Connect your personal GitHub account to track your productivity
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={handleGitHubLogin}
              disabled={isLoading}
              variant="gradient"
              className="w-full h-12 text-base font-medium"
              size="lg"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-5 w-5 animate-spin mr-2" />
                  Authenticating...
                </>
              ) : (
                <>
                  <Github className="h-5 w-5 mr-2" />
                  Login with GitHub
                </>
              )}
            </Button>

            <Button
              onClick={handleEnhancedAccess}
              variant="outline"
              className="w-full h-10 text-sm"
            >
              <Plus className="h-4 w-4 mr-2" />
              Enhanced Access (Include Org Data)
            </Button>
          </CardContent>
        </Card>

        {/* Team / Organization Card */}
        <Card className="border-accent/10 shadow-lg hover:shadow-xl transition-shadow">
          <CardHeader className="text-center">
            <div className="mx-auto h-12 w-12 rounded-lg bg-accent/10 flex items-center justify-center mb-4">
              <Users className="h-6 w-6 text-accent" />
            </div>
            <CardTitle>Team / Organization</CardTitle>
            <CardDescription>
              Install ChronixAI for your organization to get team insights
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button
              disabled
              variant="secondary"
              className="w-full h-12 text-base font-medium bg-muted/50 text-muted-foreground cursor-not-allowed"
              size="lg"
            >
              <Users className="h-5 w-5 mr-2" />
              Coming Soon - GitHub App
            </Button>
          </CardContent>
        </Card>
      </div>

      <PATLoginModal open={showPATModal} onOpenChange={setShowPATModal} />
    </div>
  );
};
