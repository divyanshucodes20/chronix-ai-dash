import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ExternalLink, Lock, Shield, CheckCircle, AlertTriangle } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { connectOrgPAT } from "@/services/apiServices";
import { authAPI } from "@/services/api";
import { useAuthStore } from "@/lib/store";
import { useNavigate } from "react-router-dom";
import { OrgPostLoginLoading } from "../Loading/OrgPostLoginLoading";

interface OrgPATLoginModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const OrgPATLoginModal = ({ open, onOpenChange }: OrgPATLoginModalProps) => {
  const [pat, setPat] = useState("");
  const [orgName, setOrgName] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { login } = useAuthStore();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleOrgPATLogin = async () => {
    if (!pat.trim() || !orgName.trim()) {
      toast({
        title: "Error",
        description: "Please enter both your Org Name and Personal Access Token",
        variant: "destructive",
      });
      return;
    }
    setIsLoading(true);
    try {
  // Call org/connect API
  const res = await connectOrgPAT(pat, orgName);
      if (res.status === 403) {
        toast({
          title: "Connection Failed",
          description: "Org name is incorrect or resource owner is not set to org. Please try again.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }
      // Success: update user/org state and navigate
      const userProfile = await authAPI.getCurrentUser();
      login(userProfile);
      toast({ title: "Success", description: "Organization connected successfully!" });
      onOpenChange(false);
      navigate("/dashboard/org");
    } catch (error) {
      toast({
        title: "Error",
        description: String(error),
        variant: "destructive",
      });
      setIsLoading(false);
    }
  };
  if (isLoading) {
      return <OrgPostLoginLoading />;
    }

  const scopes = [
    { name: "repo", description: "Read access to organization repositories (commits, PRs, diffs)" },
    { name: "read:org", description: "Access to organization info and teams" },
    { name: "read:user", description: "Basic profile data (username, name, avatar)" },
    { name: "user:email", description: "Your verified email address" }
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center">
            <Lock className="h-5 w-5 mr-2" />
            Connect Organization with Personal Access Token
          </DialogTitle>
          <DialogDescription>
            To access organization analytics, provide a GitHub PAT with org resource owner and exact org name.
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6">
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
                Access to all organization repositories
              </div>
              <div className="flex items-center text-sm">
                <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                Organization-wide analytics
              </div>
              <div className="flex items-center text-sm">
                <CheckCircle className="h-4 w-4 mr-2 text-green-500" />
                Team collaboration insights
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">🔐 Required Scopes</CardTitle>
              <CardDescription>
                Your token must include these permissions for full org functionality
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
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">📘 How to Create Your Org Token</CardTitle>
              <CardDescription>Follow these steps for <span className="font-semibold">Organization</span> access</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <div className="flex items-start space-x-3">
                <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">1</span>
                <div>
                  <p className="font-medium">Get your exact organization name</p>
                  <p className="text-destructive">It must match your GitHub org name exactly. Incorrect names will fail.</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">2</span>
                <div>
                  <p className="font-medium">Go to <a href="https://github.com/settings/personal-access-tokens" target="_blank" rel="noopener noreferrer" className="underline">GitHub PAT Settings</a></p>
                  <p className="text-muted-foreground">Settings → Developer settings → Personal access tokens → Fine-grained tokens</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">3</span>
                <div>
                  <p className="font-medium">Generate New Token</p>
                  <p className="text-muted-foreground">Set token name (e.g., ChronixAI), set <span className="font-semibold">resource owner</span> as your organization</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">4</span>
                <div>
                  <p className="font-medium">Set Expiration</p>
                  <p className="text-muted-foreground">Set expiration to <span className="font-semibold">maximum available</span></p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">5</span>
                <div>
                  <p className="font-medium">Repository Access</p>
                  <p className="text-muted-foreground">Select <span className="font-semibold">All repositories</span> for maximum analytics</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">6</span>
                <div>
                  <p className="font-medium">Add Permissions</p>
                  <p className="text-muted-foreground">Add <span className="font-semibold">contents:read</span> only</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <span className="bg-primary text-primary-foreground rounded-full w-6 h-6 flex items-center justify-center text-xs font-bold">7</span>
                <div>
                  <p className="font-medium">Generate & Copy Token</p>
                  <p className="text-muted-foreground">Click "Generate token" and copy the token immediately</p>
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
            Create Your GitHub Org Token
          </Button>
          <div className="space-y-3">
            <Label htmlFor="orgName">Organization Name</Label>
            <Input
              id="orgName"
              type="text"
              placeholder="Exact GitHub Org Name"
              value={orgName}
              onChange={(e) => setOrgName(e.target.value)}
              className="font-mono"
            />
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
              onClick={handleOrgPATLogin}
              disabled={isLoading || !orgName || !pat}
              className="flex-1"
            >
              {isLoading ? "Connecting..." : "Connect Org"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
};
