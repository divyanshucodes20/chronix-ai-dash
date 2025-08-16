import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { Github, Users, BarChart3, Clock, Shield, Mail, MessageSquare, Zap, GitBranch, TrendingUp, Menu } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";
import heroImage from "@/assets/hero-bg.jpg";
import { useAuthStore } from "@/lib/store";
import { useToast } from "@/hooks/use-toast";

const Landing = () => {
    const { user } = useAuthStore();
    const navigate = useNavigate();
  const [feedbackData, setFeedbackData] = useState({
    name: "",
    email: "",
    feedbackType: "",
    subject: "",
    message: ""
  });
  const [isModalOpen, setIsModalOpen] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFeedbackData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const { toast } = useToast();
  const handleShareFeedback = async () => {
    try {
      const { submitFeedback } = await import("@/services/apiServices");
      await submitFeedback({
        name: feedbackData.name,
        email: feedbackData.email,
        feedback_type: feedbackData.feedbackType,
        subject: feedbackData.subject,
        message: feedbackData.message
      });
      toast({ title: "Feedback", description: "Feedback submitted successfully!", variant: "default" });
    } catch (err) {
      toast({ title: "Feedback Error", description: "Failed to submit feedback.", variant: "destructive" });
    } finally {
      setIsModalOpen(false);
      setFeedbackData({
        name: "",
        email: "",
        feedbackType: "",
        subject: "",
        message: ""
      });
    }
  };
  useEffect(() => {
    if(user) {
      navigate("/dashboard");
    }
  }, [user, navigate]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 sticky top-0 z-50">
        <div className="container mx-auto px-4 py-3 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0">
              <img src="/logo-chronix.png" alt="ChronixAI Logo" className="h-6 w-6" />
            </div>
            <Link to={"/"} className="flex-shrink-0">
              <span className="text-lg sm:text-xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                ChronixAI
              </span>
            </Link>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden lg:flex items-center space-x-6">
            <a href="#features" className="text-muted-foreground hover:text-foreground transition-colors">Features</a>
            <a href="#about" className="text-muted-foreground hover:text-foreground transition-colors">About</a>
            <a href="#privacy" className="text-muted-foreground hover:text-foreground transition-colors">Privacy</a>
            <a href="#contact" className="text-muted-foreground hover:text-foreground transition-colors">Contact</a>
            <Link to="/login">
              <Button variant="default" size="sm">
                <Github className="h-4 w-4 mr-2" />
                Login
              </Button>
            </Link>
          </nav>

          {/* Mobile Navigation */}
          <div className="flex lg:hidden items-center space-x-2">
            <Link to="/login">
              <Button variant="default" size="sm" className="text-xs px-3">
                <Github className="h-3 w-3 mr-1" />
                Login
              </Button>
            </Link>
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm">
                  <Menu className="h-5 w-5" />
                  <span className="sr-only">Toggle menu</span>
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <nav className="flex flex-col space-y-4 mt-8">
                  <a href="#features" className="text-lg font-medium hover:text-primary transition-colors">Features</a>
                  <a href="#about" className="text-lg font-medium hover:text-primary transition-colors">About</a>
                  <a href="#privacy" className="text-lg font-medium hover:text-primary transition-colors">Privacy</a>
                  <a href="#contact" className="text-lg font-medium hover:text-primary transition-colors">Contact</a>
                  <Separator className="my-4" />
                  <Link to="/login" className="w-full">
                    <Button className="w-full justify-start">
                      <Github className="h-4 w-4 mr-2" />
                      Login with GitHub
                    </Button>
                  </Link>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="relative py-20 lg:py-32 overflow-hidden">
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat opacity-10"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div className="relative container mx-auto px-4 text-center">
          <Badge variant="secondary" className="mb-4">
            <Zap className="w-4 h-4 mr-1" />
            AI-Powered GitHub Analytics
          </Badge>
          <h1 className="text-4xl lg:text-6xl font-bold mb-6 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
            Transform Your GitHub Productivity
          </h1>
          <p className="text-xl text-muted-foreground mb-8 max-w-3xl mx-auto">
            ChronixAI delivers AI-powered analytics and daily work summaries for your GitHub activity. 
            Get actionable insights, productivity tracking, and repository health reports—directly in your dashboard and via weekly/monthly email reports. 
            No integrations required. Just connect your GitHub and start optimizing your workflow.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/login">
              <Button size="lg" className="w-full sm:w-auto">
                <Github className="w-5 h-5 mr-2" />
                Start with GitHub
              </Button>
            </Link>
            <Link to="/demo">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                <BarChart3 className="w-5 h-5 mr-2" />
                View Demo
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="features" className="py-20 bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold mb-4">Powerful Features for Developers & Teams</h2>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Everything you need to understand, optimize, and accelerate your development workflow
            </p>
          </div>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card>
              <CardHeader>
                <BarChart3 className="w-10 h-10 text-primary mb-2" />
                <CardTitle>Org-Level & User-Level Analytics</CardTitle>
                <CardDescription>
                  View organization-wide analytics and individual user insights separately. Track commits, code changes, and activity for both your org and yourself, with dedicated dashboards for each.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Users className="w-10 h-10 text-primary mb-2" />
                <CardTitle>Separate Dashboards</CardTitle>
                <CardDescription>
                  Access distinct dashboards for your organization and for individual users. Compare team-wide stats with your personal activity, and invite teammates to collaborate and share feedback.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Zap className="w-10 h-10 text-primary mb-2" />
                <CardTitle>Weekly & Monthly Email Updates</CardTitle>
                <CardDescription>
                  Get weekly and monthly email reports for both user-level and org-level analytics. Stay updated on your personal progress and your organization's activity, delivered straight to your inbox.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader>
                <Clock className="w-10 h-10 text-primary mb-2" />
                <CardTitle>Activity Breakdown</CardTitle>
                <CardDescription>
                  Understand your daily coding activity with breakdowns of commits, lines changed, and files modified.
                </CardDescription>
              </CardHeader>
            </Card>
            <Card>
              {/* Add feature of repo-wise insights and analytics */}
              <CardHeader>
                <GitBranch className="w-10 h-10 text-primary mb-2" />
                <CardTitle>Repository Analytics</CardTitle>
                <CardDescription>
                  Analyze repository health, activity trends, and contribution patterns. View summaries and highlights for each repo.
                </CardDescription>
              </CardHeader>
              {/* <CardHeader>
                <GitBranch className="w-10 h-10 text-primary mb-2" />
                <CardTitle>PR Analytics</CardTitle>
                <CardDescription>
                  Monitor pull request lifecycle, review times, and merge patterns
                </CardDescription>
              </CardHeader> */}
            </Card>
            <Card>
              <CardHeader>
                <TrendingUp className="w-10 h-10 text-primary mb-2" />
                <CardTitle>Growth Metrics & Suggestions</CardTitle>
                <CardDescription>
                  Track your development growth, review AI-generated suggestions, and identify areas for improvement every day.
                </CardDescription>
              </CardHeader>
            </Card>
          </div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-6xl mx-auto">
            <h2 className="text-3xl lg:text-4xl font-bold mb-12 text-center">About ChronixAI</h2>
            <div className="grid md:grid-cols-2 gap-12 items-center">
              {/* Video on the left */}
              <div className="relative order-2 md:order-1">
                <div className="relative rounded-xl overflow-hidden shadow-2xl">
                  <video
                    title="ChronixAI Demo"
                    muted
                    loop
                    autoPlay
                    src="/chronix.mp4"
                    className="w-full h-auto object-cover rounded-xl border-2 border-primary/20"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-xl" />
                </div>
              </div>
              
              {/* Content on the right */}
              <div className="order-1 md:order-2">
                <h3 className="text-2xl font-semibold mb-4">Our Mission</h3>
                <p className="text-muted-foreground mb-6 leading-relaxed">
                  We believe that understanding your development patterns is key to becoming a better programmer. 
                  ChronixAI was built to give developers and teams the insights they need to optimize their 
                  workflow, reduce time-to-market, and build better software.
                </p>
                <h3 className="text-2xl font-semibold mb-4">Why ChronixAI?</h3>
                <ul className="space-y-3 text-muted-foreground">
                  <li className="flex items-start">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0" />
                    <span>Built by developers, for developers</span>
                  </li>
                  <li className="flex items-start">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0" />
                    <span>Privacy-first approach to your data</span>
                  </li>
                  <li className="flex items-start">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0" />
                    <span>AI-powered insights that actually help</span>
                  </li>
                  <li className="flex items-start">
                    <div className="w-2 h-2 bg-primary rounded-full mt-2 mr-3 flex-shrink-0" />
                    <span>Works for solo developers and large teams</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Privacy Policy Section */}
      <section id="privacy" className="py-20 bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto">
            <div className="text-center mb-12">
              <Shield className="w-16 h-16 text-primary mx-auto mb-4" />
              <h2 className="text-3xl lg:text-4xl font-bold mb-4">Privacy & Security</h2>
              <p className="text-xl text-muted-foreground">
                Your data security and privacy are our top priorities
              </p>
            </div>
            <div className="grid md:grid-cols-2 gap-8">
              <Card>
                <CardHeader>
                  <CardTitle>Data Collection</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• We only access GitHub data you explicitly authorize</li>
                    <li>• No access to private repository contents</li>
                    <li>• Only metadata like commit counts, PR stats, etc.</li>
                    <li>• No personal information beyond GitHub profile</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Data Usage</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Generate analytics and insights for you</li>
                    <li>• Improve AI recommendations</li>
                    <li>• Never shared with third parties</li>
                    <li>• You can delete your data anytime</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Security Measures</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• End-to-end encryption in transit</li>
                    <li>• Secure data storage with industry standards</li>
                    <li>• Regular security audits</li>
                    <li>• OAuth 2.0 authentication with GitHub</li>
                  </ul>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle>Your Rights</CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-2 text-sm text-muted-foreground">
                    <li>• Access your data anytime</li>
                    <li>• Request data deletion</li>
                    <li>• Modify permissions</li>
                    <li>• Contact us with privacy concerns</li>
                  </ul>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Contact & Feedback Section */}
      <section id="contact" className="py-20">
        <div className="container mx-auto px-4">
          <div className="max-w-4xl mx-auto text-center">
            <h2 className="text-3xl lg:text-4xl font-bold mb-8">Get in Touch</h2>
            <p className="text-xl text-muted-foreground mb-12">
              We'd love to hear from you. Send us feedback, questions, or just say hello.
            </p>
            <div className="grid md:grid-cols-2 gap-8 max-w-2xl mx-auto">
              <Card className="text-center">
                <CardHeader>
                  <Mail className="w-12 h-12 text-primary mx-auto mb-4" />
                  <CardTitle>Email Us</CardTitle>
                  <CardDescription>
                    For support, partnerships, or general inquiries
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Link to="mailto:tjis20922@gmail.com">Send Email</Link>
                </CardContent>
              </Card>
              <Card className="text-center">
                <CardHeader>
                  <MessageSquare className="w-12 h-12 text-primary mx-auto mb-4" />
                  <CardTitle>Send Feedback</CardTitle>
                  <CardDescription>
                    Help us improve ChronixAI with your suggestions
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                    <DialogTrigger asChild>
                      <Button variant="outline" className="w-full">
                        Share Feedback
                      </Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                      <DialogHeader>
                        <DialogTitle>Share Your Feedback</DialogTitle>
                        <DialogDescription>
                          We'd love to hear your thoughts, suggestions, or report any issues you've encountered.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4 py-4">
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-2">
                            <Label htmlFor="name">Name *</Label>
                            <Input
                              id="name"
                              placeholder="Your name"
                              value={feedbackData.name}
                              onChange={(e) => handleInputChange("name", e.target.value)}
                              required
                            />
                          </div>
                          <div className="space-y-2">
                            <Label htmlFor="email">Email *</Label>
                            <Input
                              id="email"
                              type="email"
                              placeholder="your.email@example.com"
                              value={feedbackData.email}
                              onChange={(e) => handleInputChange("email", e.target.value)}
                              required
                            />
                          </div>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="feedbackType">Feedback Type *</Label>
                          <Select value={feedbackData.feedbackType} onValueChange={(value) => handleInputChange("feedbackType", value)}>
                            <SelectTrigger>
                              <SelectValue placeholder="Select feedback type" />
                            </SelectTrigger>
                            <SelectContent>
                              <SelectItem value="bug">Bug Report</SelectItem>
                              <SelectItem value="feature">Feature Request</SelectItem>
                              <SelectItem value="improvement">Improvement Suggestion</SelectItem>
                              <SelectItem value="general">General Feedback</SelectItem>
                              <SelectItem value="support">Support Question</SelectItem>
                            </SelectContent>
                          </Select>
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="subject">Subject *</Label>
                          <Input
                            id="subject"
                            placeholder="Brief description of your feedback"
                            value={feedbackData.subject}
                            onChange={(e) => handleInputChange("subject", e.target.value)}
                            required
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="message">Message *</Label>
                          <Textarea
                            id="message"
                            placeholder="Please provide detailed feedback..."
                            className="min-h-[120px]"
                            value={feedbackData.message}
                            onChange={(e) => handleInputChange("message", e.target.value)}
                            required
                          />
                        </div>
                      </div>
                      <div className="flex justify-end space-x-2">
                        <Button variant="outline" onClick={() => setIsModalOpen(false)}>
                          Cancel
                        </Button>
                        <Button 
                          onClick={handleShareFeedback}
                          disabled={!feedbackData.name || !feedbackData.email || !feedbackData.feedbackType || !feedbackData.subject || !feedbackData.message}
                        >
                          Send Feedback
                        </Button>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-border/40 py-12 bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8">
            <div className="sm:col-span-2 md:col-span-1">
              <div className="flex items-center space-x-2 mb-4">
                <div className="h-8 w-8 rounded-lg flex items-center justify-center flex-shrink-0">
                  <img src="/logo-chronix.png" alt="ChronixAI Logo" className="h-6 w-6" />
                </div>
                <span className="text-lg font-bold">ChronixAI</span>
              </div>
              <p className="text-sm text-muted-foreground">
                AI-powered GitHub analytics to boost your development productivity.
              </p>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Product</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#features" className="hover:text-foreground transition-colors">Features</a></li>
                <li><a href="/demo" className="hover:text-foreground transition-colors">Demo</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Company</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#about" className="hover:text-foreground transition-colors">About</a></li>
                <li><a href="#contact" className="hover:text-foreground transition-colors">Contact</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold mb-4">Legal</h4>
              <ul className="space-y-2 text-sm text-muted-foreground">
                <li><a href="#privacy" className="hover:text-foreground transition-colors">Privacy Policy</a></li>
                <li><a href="#" className="hover:text-foreground transition-colors">Terms of Service</a></li>
              </ul>
            </div>
          </div>
          <Separator className="my-8" />
          <div className="text-center text-sm text-muted-foreground">
            © 2024 ChronixAI. All rights reserved.
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Landing;