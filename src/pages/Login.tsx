import { useState, useRef } from "react";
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
  const { toast } = useToast();
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const navigate = useNavigate();

  const handleGitHubLogin = async () => {
    try {
      setIsLoading(true);
      // Start a timer for 1 minute
      timerRef.current = setTimeout(() => {
        setIsLoading(false);
      }, 60000);

      await authAPI.handleGitHubLogin(); // If this is async, await it

      // If API finishes before 1 min, clear timer and set loading false
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setIsLoading(false);
      navigate("/dashboard");
    } catch (error) {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
      }
      setIsLoading(false);
      toast({
        title: "Login Failed",
        description: "Unable to login with GitHub. Please try again.",
        variant: "destructive",
      });
    }
  };

  const handleEnhancedAccess = () => {
    setShowPATModal(true);
  };

  if (isLoading) {
    return <PostLoginLoading  onComplete={() => navigate("/dashboard")}/>;
  }

  return (

    <div 
      className="min-h-screen flex items-center justify-center p-4 relative"
      style={{
        backgroundImage: `linear-gradient(rgba(0, 0, 0, 0.7), rgba(0, 0, 0, 0.8)), url(${heroBg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed'
      }}
    >
      {/* Back to Home Button */}
      <div className="absolute top-4 left-4 z-10">
        <Link to="/">
          <Button variant="ghost" size="sm">
            <ArrowLeft className="h-4 w-4 mr-2" />
            <span className="hidden sm:inline">Back to Home</span>
            <span className="sm:hidden">Home</span>
          </Button>
        </Link>
      </div>

      {/* Logo and Title - Mobile Friendly */}
      <div className="absolute top-16 left-1/2 transform -translate-x-1/2 z-10 flex items-center space-x-3 sm:hidden">
        <div className="h-12 w-12 rounded-lg flex items-center justify-center bg-background/20 backdrop-blur-sm">
          <img src="/logo-chronix.png" alt="ChronixAI Logo" className="h-8 w-8" />
        </div>
        <div className="text-center">
          <span className="text-2xl font-bold text-white block">ChronixAI</span>
          <span className="text-sm text-white/80">GitHub Productivity Analytics</span>
        </div>
      </div>

      <div className="w-full max-w-lg space-y-8 mt-32 sm:mt-8">
        {/* Logo and Header */}
        <div className="text-center space-y-4 hidden sm:block">
          <div className="mx-auto h-16 w-16 rounded-2xl flex items-center justify-center shadow-lg">
            <img src="/logo-chronix.png" alt="ChronixAI Logo" />
          </div>
          <div className="space-y-2">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              ChronixAI
            </h1>
            <p className="text-lg text-muted-foreground">
              GitHub Productivity Analytics
            </p>
          </div>
        </div>

        {/* Login Options */}
        <div className="space-y-4">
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
              
              <div className="text-center">
                <div className="flex items-center justify-center space-x-4 text-xs text-muted-foreground">
                  <div className="flex items-center">
                    <GitBranch className="h-3 w-3 mr-1" />
                    Public & Private Repos
                  </div>
                  <div className="flex items-center">
                    <BarChart3 className="h-3 w-3 mr-1" />
                    Personal Analytics
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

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
              <div className="mt-4 text-center">
                <div className="flex items-center justify-center space-x-4 text-xs text-muted-foreground">
                  <div className="flex items-center">
                    <Users className="h-3 w-3 mr-1" />
                    Team Analytics
                  </div>
                  <div className="flex items-center">
                    <BarChart3 className="h-3 w-3 mr-1" />
                    Org Insights
                  </div>
                </div>
                <p className="text-xs text-muted-foreground mt-2">
                  Full organization features will be available soon
                </p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Features */}
        <div className="grid grid-cols-2 gap-4 pt-4">
          <div className="text-center space-y-2">
            <div className="h-8 w-8 mx-auto rounded-lg bg-primary/10 flex items-center justify-center">
              <BarChart3 className="h-4 w-4 text-primary" />
            </div>
            <div className="text-sm font-medium">Version Control Analytics</div>
            <div className="text-xs text-muted-foreground">AI-powered insights</div>
          </div>
          <div className="text-center space-y-2">
            <div className="h-8 w-8 mx-auto rounded-lg bg-accent/10 flex items-center justify-center">
              <Users className="h-4 w-4 text-accent" />
            </div>
            <div className="text-sm font-medium">Team Insights</div>
            <div className="text-xs text-muted-foreground">Collaboration metrics</div>
          </div>
        </div>
      </div>
      
      <PATLoginModal 
        open={showPATModal} 
        onOpenChange={setShowPATModal} 
      />
    </div>
  );
};