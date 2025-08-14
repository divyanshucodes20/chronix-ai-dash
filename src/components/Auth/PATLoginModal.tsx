import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Lock, Shield, CheckCircle, AlertTriangle } from "lucide-react";
import { authAPI } from "@/services/api";
import { useAuthStore } from "@/lib/store";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { PostLoginLoading } from "@/components/Loading/PostLoginLoading";

interface PATLoginModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const PATLoginModal = ({ open, onOpenChange }: PATLoginModalProps) => {
  const [pat, setPat] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handlePATLogin = async () => {
    if (!pat.trim()) {
      toast({
        title: "Error",
        description: "Please enter your Personal Access Token",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      await authAPI.loginWithPAT(pat);
      const userProfile = await authAPI.getCurrentUser();
      
      login(userProfile);
      toast({
        title: "Success",
        description: "Authenticated successfully with PAT",
      });
      onOpenChange(false);
      navigate("/dashboard");
    } catch (error) {
      toast({
        title: "Authentication Failed",
        description: error,
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const scopes = [
    { name: "repo", description: "Read access to your repositories (commits, PRs, diffs)" },
    { name: "read:org", description: "Access to your organization info and teams" },
    { name: "read:user", description: "Basic profile data (username, name, avatar)" },
    { name: "user:email", description: "Your verified email address" }
  ];

  if (isLoading) {
    return <PostLoginLoading />;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Lock className="h-5 w-5 mr-2" />
            Enhanced Access with Personal Access Token
          </DialogTitle>
          <DialogDescription>
            Unlock organization data and advanced features by providing a GitHub Personal Access Token
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* Benefits */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg flex items-center">
                <CheckCircle className="h-5 w-5 mr-2 text-green-500" />
                What You'll Get
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <div className="flex items-center text-sm">
                <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                Access to your organization repositories
              </div>
              <div className="flex items-center text-sm">
                <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                Private repository analytics
              </div>
              <div className="flex items-center text-sm">
                <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                Team collaboration insights
              </div>
              <div className="flex items-center text-sm">
                <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                Advanced productivity metrics
              </div>
            </CardContent>
          </Card>

          {/* Required Scopes */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">🔐 Required Scopes</CardTitle>
              <CardDescription>
                Your token must include these permissions for full functionality
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {scopes.map((scope) => (
                <div key={scope.name} className="flex items-start space-x-3">
                  <Badge variant="secondary" className="mt-0.5">
                    {scope.name}
                  </Badge>
                  <span className="text-sm text-muted-foreground">
                    {scope.description}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Security Notice */}
          <Card className="border-amber-200 bg-amber-50/50">
            <CardHeader>
              <CardTitle className="text-lg flex items-center text-amber-700">
                <Shield className="h-5 w-5 mr-2" />
                Security & Privacy
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 text-sm text-amber-700">
              <div className="flex items-center">
                <CheckCircle className="h-4 w-4 mr-2" />
                Your token is encrypted and stored securely
              </div>
              <div className="flex items-center">
                <CheckCircle className="h-4 w-4 mr-2" />
                We only request read-only permissions
              </div>
              <div className="flex items-center">
                <CheckCircle className="h-4 w-4 mr-2" />
                No write or delete access required
              </div>
            </CardContent>
          </Card>

          {/* Instructions */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">📘 How to Create Your Token</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start space-x-3">
                <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">1</span>
                <div>
                  <p className="font-medium">Go to GitHub Settings</p>
                  <p className="text-muted-foreground">Navigate to Settings → Developer settings → Personal access tokens → Tokens (classic)</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">2</span>
                <div>
                  <p className="font-medium">Generate New Token</p>
                  <p className="text-muted-foreground">Click "Generate new token (classic)" and give it a descriptive name</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">3</span>
                <div>
                  <p className="font-medium">Select Required Scopes</p>
                  <p className="text-muted-foreground">Check the boxes for: repo, read:org, read:user, user:email</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">4</span>
                <div>
                  <p className="font-medium">Generate & Copy Token</p>
                  <p className="text-muted-foreground">Click "Generate token" and copy the generated token immediately</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Button
            variant="outline"
            className="w-full"
            onClick={() => window.open("https://github.com/settings/tokens/new", "_blank")}
          >
            <ExternalLink className="h-4 w-4 mr-2" />
            Create Your GitHub Token
          </Button>

          {/* Token Input */}
          <div className="space-y-3">
            <Label htmlFor="pat">Personal Access Token</Label>
            <Input
              id="pat"
              type="password"
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              value={pat}
              onChange={(e) => setPat(e.target.value)}
              className="font-mono"
            />
            <div className="flex items-center text-xs text-muted-foreground">
              <AlertTriangle className="h-3 w-3 mr-1" />
              Your token should start with "ghp_" and be 40+ characters long
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handlePATLogin}
              disabled={isLoading}
              className="flex-1"
            >
              {isLoading ? "Authenticating..." : "Connect with PAT"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};