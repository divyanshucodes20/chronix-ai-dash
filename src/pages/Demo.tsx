import { useState } from "react";
import { useParams, Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { StatsCard } from "@/components/Dashboard/StatsCard";
import { ActivityChart } from "@/components/Charts/ActivityChart";
import { DailySummarySection } from "@/components/Dashboard/DailySummarySection";
import { TeamActivityHeatmap } from "@/components/Charts/TeamActivityHeatmap";
import { Navbar } from "@/components/Layout/Navbar";
import { 
  GitCommit, 
  GitPullRequest, 
  Plus, 
  Minus, 
  FileText, 
  Users, 
  TrendingUp,
  Calendar as CalendarIcon,
  Eye,
  Star,
  GitBranch,
  ArrowLeft,
  Brain,
  CheckCircle,
  FileSpreadsheet,
  BookOpen,
  Loader2
} from "lucide-react";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { useToast } from "@/hooks/use-toast";

// Demo user data
const demoUser = {
  id: "demo-user",
  username: "divyanshucodes20",
  name: "Divyanshu Patel",
  email: "divyanshu.patel@chronixai.com",
  avatar_url: "https://res.cloudinary.com/dmwfyn2op/image/upload/v1753983323/3_jd2iyp.png",
  followers: 156,
  no_of_repos: 112,
  auth_mode: "pat" as const
};

// Professional demo repositories
const demoRepos = [
  {
    id: "repo1212",
    name: "payment-gateway-service",
    description: "Secure payment processing microservice with Stripe integration",
    language: "TypeScript",
    stars: 47,
    todayStats: {
      commits: 8,
      additions: 342,
      deletions: 89,
      filesModified: 12,
      files_changed: 5,
      files_added: 4,
      files_deleted: 3,
      prsOpened: 2,
      prsMerged: 1,
      avgMergeTime: 45
    },
    isActive: true
  },
  {
    id: "repo2323",
    name: "customer-analytics-platform",
    description: "Real-time customer behavior analytics with ML insights",
    language: "Python",
    stars: 63,
    todayStats: {
      commits: 5,
      additions: 256,
      deletions: 67,
      filesModified: 8,
      files_changed: 3,
      files_added: 2,
      files_deleted: 3,
      prsOpened: 1,
      prsMerged: 2,
      avgMergeTime: 32
    },
    isActive: false
  },
  {
    id: "repo3434",
    name: "mobile-banking-app",
    description: "Secure mobile banking application with biometric authentication",
    language: "React Native",
    stars: 89,
    todayStats: {
      commits: 12,
      additions: 498,
      deletions: 134,
      filesModified: 18,
      files_changed: 7,
      files_added: 6,
      files_deleted: 5,
      prsOpened: 3,
      prsMerged: 1,
      avgMergeTime: 28
    },
    isActive: false
  }
];

// Demo team data
const teamMembers = [
  {
    id: "member1",
    name: "Alex Rodriguez",
    username: "alex-backend",
    avatar_url: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&h=150&fit=crop&crop=face",
    commits: 15,
    additions: 523,
    deletions: 187
  },
  {
    id: "member2", 
    name: "Emily Watson",
    username: "emily-frontend",
    avatar_url: "https://images.unsplash.com/photo-1494790108755-2616b612b1e5?w=150&h=150&fit=crop&crop=face",
    commits: 12,
    additions: 467,
    deletions: 89
  },
  {
    id: "member3",
    name: "Marcus Johnson",
    username: "marcus-devops",
    avatar_url: "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150&h=150&fit=crop&crop=face",
    commits: 8,
    additions: 234,
    deletions: 56
  }
];

const demoActivityData = [
  { time: "Aug 05", commits: 20, lines_added: 425, lines_deleted: 175, files_modified: 28 },
  { time: "Aug 06", commits: 28, lines_added: 701, lines_deleted: 136, files_modified: 35 },
];

const Demo = () => {
  const { repoId } = useParams();
  const [selectedDate, setSelectedDate] = useState<Date | undefined>(new Date());
  const [viewMode, setViewMode] = useState<"developer" | "team">("developer");

  // If viewing specific repo
  if (repoId) {
    const repo = demoRepos.find(r => r.id === repoId);
    if (!repo) {
      return <div>Repository not found</div>;
    }

    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto p-6">
          <div className="space-y-8">
            {/* Header */}
            <div className="flex items-center space-x-4">
              <Link to="/demo">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="h-4 w-4 mr-2" />
                  Back to Demo Dashboard
                </Button>
              </Link>
            </div>

            <div className="flex items-start justify-between">
              <div className="space-y-4">
                <div className="flex items-center space-x-3">
                  <img 
                    src={demoUser.avatar_url}
                    alt={demoUser.username}
                    className="h-10 w-10 rounded-full"
                  />
                  <div>
                    <h1 className="text-3xl font-bold">{demoUser.username}/{repo.name}</h1>
                    <p className="text-muted-foreground">{repo.description}</p>
                  </div>
                </div>
                
                <div className="flex items-center space-x-6 text-sm text-muted-foreground">
                  <span className="flex items-center">
                    <div className="h-3 w-3 rounded-full bg-primary mr-2" />
                    {repo.language}
                  </span>
                  <span className="flex items-center">
                    <Star className="h-4 w-4 mr-1" />
                    {repo.stars}
                  </span>
                </div>
              </div>
            </div>

            {/* Repository Stats */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard
                title="Commits Today"
                value={repo.todayStats.commits}
                description="by team members"
                icon={GitCommit}
              />
              <StatsCard
                title="Lines Added"
                value={repo.todayStats.additions.toLocaleString()}
                description="new code"
                icon={Plus}
                className="border-success/20"
              />
              <StatsCard
                title="Lines Deleted"
                value={repo.todayStats.deletions.toLocaleString()}
                description="removed code"
                icon={Minus}
                className="border-destructive/20"
              />
              <StatsCard
                title="Files Modified"
                value={repo.todayStats.filesModified}
                description="total files"
                icon={FileText}
                filesBreakdown={{
                  changed: repo.todayStats.files_changed || 0,
                  added: repo.todayStats.files_added || 0,
                  deleted: repo.todayStats.files_deleted || 0
                }}
              />
            </div>
             {/* Repository Summary */}
            <Card className="border-primary/10">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Brain className="h-5 w-5 mr-2 text-primary" />
                  {repo.name} - Today's Summary
                </CardTitle>
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <span className="flex items-center">
                    <GitCommit className="h-3 w-3 mr-1" />
                    {repo.todayStats.commits} commits
                  </span>
                  <span className="flex items-center">
                    <FileText className="h-3 w-3 mr-1" />
                    {repo.todayStats.filesModified} files
                  </span>
                  <span>+{repo.todayStats.additions}/-{repo.todayStats.deletions} lines</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <p className="text-muted-foreground">
                    {repo.name === "payment-gateway-service" 
                      ? "Outstanding work on payment infrastructure today! Your implementation of Stripe webhook handlers and comprehensive error handling has significantly enhanced the payment system's reliability. The TypeScript refactoring efforts are creating a more maintainable and secure codebase."
                      : repo.name === "customer-analytics-platform"
                      ? "Exceptional progress on the analytics platform! The ML model optimizations and real-time data pipeline improvements are delivering impressive performance gains. Your focus on data validation and quality assurance is establishing a solid foundation for insights."
                      : "Impressive mobile development achievements! The biometric authentication system implementation and security protocol enhancements demonstrate expertise in both user experience and security. Your systematic approach to accessibility improvements is commendable."
                    }
                  </p>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium text-sm">Today's Highlights:</h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                      {repo.name === "payment-gateway-service" ? (
                        <>
                          <div className="flex items-center text-muted-foreground">
                            <CheckCircle className="h-3 w-3 mr-2 text-success" />
                            Stripe webhook integration completed
                          </div>
                          <div className="flex items-center text-muted-foreground">
                            <CheckCircle className="h-3 w-3 mr-2 text-success" />
                            Comprehensive error handling implemented
                          </div>
                          <div className="flex items-center text-muted-foreground">
                            <CheckCircle className="h-3 w-3 mr-2 text-success" />
                            TypeScript migration progress
                          </div>
                          <div className="flex items-center text-muted-foreground">
                            <CheckCircle className="h-3 w-3 mr-2 text-success" />
                            Security enhancements deployed
                          </div>
                        </>
                      ) : repo.name === "customer-analytics-platform" ? (
                        <>
                          <div className="flex items-center text-muted-foreground">
                            <CheckCircle className="h-3 w-3 mr-2 text-success" />
                            ML model performance optimization
                          </div>
                          <div className="flex items-center text-muted-foreground">
                            <CheckCircle className="h-3 w-3 mr-2 text-success" />
                            Real-time data pipeline improvements
                          </div>
                          <div className="flex items-center text-muted-foreground">
                            <CheckCircle className="h-3 w-3 mr-2 text-success" />
                            Data validation framework enhanced
                          </div>
                          <div className="flex items-center text-muted-foreground">
                            <CheckCircle className="h-3 w-3 mr-2 text-success" />
                            Analytics dashboard optimizations
                          </div>
                        </>
                      ) : (
                        <>
                          <div className="flex items-center text-muted-foreground">
                            <CheckCircle className="h-3 w-3 mr-2 text-success" />
                            Biometric authentication system
                          </div>
                          <div className="flex items-center text-muted-foreground">
                            <CheckCircle className="h-3 w-3 mr-2 text-success" />
                            Security protocol enhancements
                          </div>
                          <div className="flex items-center text-muted-foreground">
                            <CheckCircle className="h-3 w-3 mr-2 text-success" />
                            Accessibility improvements
                          </div>
                          <div className="flex items-center text-muted-foreground">
                            <CheckCircle className="h-3 w-3 mr-2 text-success" />
                            Performance optimizations
                          </div>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Activity Chart */}
            <Card>
              <CardHeader>
                <CardTitle>Repository Activity</CardTitle>
              </CardHeader>
              <CardContent>
                <ActivityChart data={demoActivityData} />
              </CardContent>
            </Card>
          </div>
        </main>
      </div>
    );
  }

  const totalStats = demoRepos.reduce((acc, repo) => ({
    commits: acc.commits + repo.todayStats.commits,
    additions: acc.additions + repo.todayStats.additions,
    deletions: acc.deletions + repo.todayStats.deletions,
    filesModified: acc.filesModified + repo.todayStats.filesModified,
    prsOpened: acc.prsOpened + repo.todayStats.prsOpened,
    prsMerged: acc.prsMerged + repo.todayStats.prsMerged,
  }), { commits: 0, additions: 0, deletions: 0, filesModified: 0, prsOpened: 0, prsMerged: 0 });

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto p-6">
        <div className="space-y-8">
          {/* Header with Demo Badge */}
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="flex items-center space-x-4">
              <img 
                src={demoUser.avatar_url} 
                alt={demoUser.name}
                className="h-16 w-16 rounded-full ring-2 ring-primary/20"
              />
              <div className="flex-1">
                <div className="flex items-center space-x-2 flex-wrap">
                  <h1 className="text-2xl sm:text-3xl font-bold">{demoUser.name}</h1>
                  <Badge variant="secondary" className="bg-accent/10 text-accent">
                    DEMO MODE
                  </Badge>
                </div>
                <p className="text-muted-foreground">@{demoUser.username}</p>
                <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground flex-wrap">
                  <span className="flex items-center">
                    <GitBranch className="h-4 w-4 mr-1" />
                    {demoUser.no_of_repos} repositories
                  </span>
                  <span className="flex items-center">
                    <Eye className="h-4 w-4 mr-1" />
                    {demoUser.followers} followers
                  </span>
                </div>
              </div>
            </div>
            
            {/* View Mode Toggle - Desktop Right, Mobile Below */}
            <div className="flex items-center space-x-2 justify-center lg:justify-end">
              <Button 
                variant={viewMode === "developer" ? "default" : "outline"}
                onClick={() => setViewMode("developer")}
                size="sm"
                className="flex-1 lg:flex-none"
              >
                Developer View
              </Button>
              <Button 
                variant={viewMode === "team" ? "default" : "outline"}
                onClick={() => setViewMode("team")}
                size="sm"
                className="flex-1 lg:flex-none"
              >
                Team View
              </Button>
            </div>
          </div>

          {/* Date Selector - Disabled */}
                    {/* Date Selector */}
          <div className="flex items-center space-x-4 flex-wrap">
            <Popover>
              <PopoverTrigger asChild>
                <Button
                  variant="default"
                  className={cn(
                    "w-[240px] justify-start text-left font-normal",
                    !selectedDate && "text-muted-foreground"
                  )}
                >
                  <CalendarIcon className="mr-2 h-4 w-4" />
                  {selectedDate ? format(selectedDate, "PPP") : <span>Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={selectedDate}
                  onSelect={setSelectedDate}
                  disabled={(date) => date > new Date()}
                  captionLayout="dropdown"
                  className="p-3 pointer-events-auto"
                />
              </PopoverContent>
            </Popover>
            <Badge variant="outline" className="whitespace-nowrap">
              Data for {selectedDate ? format(selectedDate, "MMM dd, yyyy") : "No date selected"}
            </Badge>
          </div>

          {viewMode === "developer" ? (
            <div className="space-y-8">
              {/* Developer Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                  title="Commits Today"
                  value={totalStats.commits}
                  description="across all repositories"
                  icon={GitCommit}
                  trend={{ value: 15, label: "vs yesterday" }}
                />
                <StatsCard
                  title="Lines Added"
                  value={totalStats.additions.toLocaleString()}
                  description="new code written"
                  icon={Plus}
                  className="border-success/20"
                />
                <StatsCard
                  title="Lines Deleted"
                  value={totalStats.deletions.toLocaleString()}
                  description="code removed/refactored"
                  icon={Minus}
                  className="border-destructive/20"
                />
                <StatsCard
                  title="Files Modified"
                  value={totalStats.filesModified}
                  description="total files modified"
                  icon={FileText}
                  trend={{ value: -5, label: "vs yesterday" }}
                />
              </div>

              {/* AI Summary */}
              <DailySummarySection 
                type="personal" 
                summary="Significant progress was made across multiple repositories today. Implemented advanced payment infrastructure, optimized analytics pipelines, and enhanced mobile security features. Code quality improvements and robust error handling were prioritized, resulting in a more stable and scalable codebase."
                highlights={[
                  "Integrated Stripe webhooks and improved payment reliability",
                  "Optimized ML models and real-time data pipelines",
                  "Implemented biometric authentication and accessibility enhancements",
                  "Refactored TypeScript code for maintainability",
                  "Enhanced error handling and validation logic"
                ]}
                suggestions={[
                  { message: "Add comprehensive unit and integration tests for new payment features.", level: "high" },
                  { message: "Document the analytics pipeline changes for team onboarding.", level: "medium" },
                  { message: "Review mobile accessibility improvements with QA team.", level: "medium" },
                  { message: "Schedule a code review for recent refactoring.", level: "low" }
                ]}
                tomorrowSuggestions={[
                  "Deploy payment service updates to staging and monitor logs.",
                  "Prepare a knowledge-sharing session on ML optimizations.",
                  "Finalize mobile app accessibility documentation."
                ]}
              />

              {/* Activity Chart */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2" />
                    Today's Activity
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ActivityChart data={demoActivityData} />
                </CardContent>
              </Card>
              {/* Repository List */}
              <div className="space-y-6">
                <h2 className="text-2xl font-bold">Your Repositories</h2>
                

                <div className="grid gap-6">
                  {demoRepos.map((repo) => (
                    <Card key={repo.id} className={`transition-all hover:shadow-lg ${repo.isActive ? 'ring-2 ring-primary/20' : ''}`}>
                      <CardHeader>
                        <div className="flex items-start justify-between">
                          <div className="space-y-2">
                            <div className="flex items-center space-x-2">
                              <CardTitle className="text-lg">{repo.name}</CardTitle>
                              {repo.isActive && (
                                <Badge variant="default" className="text-xs">Most Active</Badge>
                              )}
                            </div>
                            <p className="text-sm text-muted-foreground">{repo.description}</p>
                            <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                              <span className="flex items-center">
                                <div className="h-2 w-2 rounded-full bg-primary mr-1" />
                                {repo.language}
                              </span>
                              <span className="flex items-center">
                                <Star className="h-3 w-3 mr-1" />
                                {repo.stars}
                              </span>
                            </div>
                          </div>
                          <Link to={`/demo/${repo.id}`}>
                            <Button variant="default" size="sm">
                              <Eye className="h-4 w-4 mr-2" />
                              View Details
                            </Button>
                          </Link>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4 text-sm">
                          <div className="text-center">
                            <div className="text-lg font-semibold text-primary">{repo.todayStats.commits}</div>
                            <div className="text-muted-foreground">Commits</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-semibold text-success">+{repo.todayStats.additions}</div>
                            <div className="text-muted-foreground">Added</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-semibold text-destructive">-{repo.todayStats.deletions}</div>
                            <div className="text-muted-foreground">Deleted</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-semibold">{repo.todayStats.filesModified}</div>
                            <div className="text-muted-foreground">Files</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-semibold">{repo.todayStats.prsOpened}</div>
                            <div className="text-muted-foreground">PRs Opened</div>
                          </div>
                          <div className="text-center">
                            <div className="text-lg font-semibold">
                              {repo.todayStats.avgMergeTime ? `${repo.todayStats.avgMergeTime}m` : '-'}
                            </div>
                            <div className="text-muted-foreground">Avg Merge</div>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-8">
              {/* Team Stats */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                <StatsCard
                  title="Team Commits"
                  value={totalStats.commits + 35}
                  description="total team activity"
                  icon={GitCommit}
                  trend={{ value: 12, label: "vs yesterday" }}
                />
                <StatsCard
                  title="Active Contributors"
                  value={teamMembers.length + 1}
                  description="team members contributing"
                  icon={Users}
                />
                <StatsCard
                  title="Total Lines Added"
                  value={(totalStats.additions + 1224).toLocaleString()}
                  description="across all members"
                  icon={Plus}
                  className="border-success/20"
                />
                <StatsCard
                  title="Avg PR Merge Time"
                  value="35m"
                  description="team average"
                  icon={GitPullRequest}
                  trend={{ value: -8, label: "improvement" }}
                />
              </div>

              {/* Team Summary */}
              <DailySummarySection 
                type="personal" 
                summary="High activity day with multiple contributors focusing on frontend improvements."
                highlights={["3 major features", "UI improvements", "Performance optimizations"]}
                suggestions={[{message: "Implement design system", level: "high"}]}
                tomorrowSuggestions={["Design system", "Code review session"]}
              />

              {/* Team Activity Heatmap */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center">
                    <TrendingUp className="h-5 w-5 mr-2" />
                    Team Activity Heatmap
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <TeamActivityHeatmap data={[
                    // Monday
                    { hour: 9, day: 'Mon', value: 15 },
                    { hour: 10, day: 'Mon', value: 22 },
                    { hour: 11, day: 'Mon', value: 18 },
                    { hour: 14, day: 'Mon', value: 12 },
                    { hour: 15, day: 'Mon', value: 25 },
                    { hour: 16, day: 'Mon', value: 20 },
                    { hour: 17, day: 'Mon', value: 8 },
                    // Tuesday
                    { hour: 9, day: 'Tue', value: 8 },
                    { hour: 10, day: 'Tue', value: 19 },
                    { hour: 11, day: 'Tue', value: 24 },
                    { hour: 13, day: 'Tue', value: 16 },
                    { hour: 14, day: 'Tue', value: 16 },
                    { hour: 15, day: 'Tue', value: 21 },
                    { hour: 16, day: 'Tue', value: 14 },
                    { hour: 17, day: 'Tue', value: 6 },
                    // Wednesday
                    { hour: 9, day: 'Wed', value: 11 },
                    { hour: 10, day: 'Wed', value: 17 },
                    { hour: 11, day: 'Wed', value: 23 },
                    { hour: 12, day: 'Wed', value: 14 },
                    { hour: 14, day: 'Wed', value: 19 },
                    { hour: 15, day: 'Wed', value: 26 },
                    { hour: 16, day: 'Wed', value: 15 },
                    { hour: 17, day: 'Wed', value: 9 },
                    // Thursday
                    { hour: 9, day: 'Thu', value: 13 },
                    { hour: 10, day: 'Thu', value: 26 },
                    { hour: 11, day: 'Thu', value: 21 },
                    { hour: 12, day: 'Thu', value: 18 },
                    { hour: 14, day: 'Thu', value: 15 },
                    { hour: 15, day: 'Thu', value: 22 },
                    { hour: 16, day: 'Thu', value: 18 },
                    { hour: 17, day: 'Thu', value: 11 },
                    // Friday
                    { hour: 9, day: 'Fri', value: 9 },
                    { hour: 10, day: 'Fri', value: 16 },
                    { hour: 11, day: 'Fri', value: 12 },
                    { hour: 12, day: 'Fri', value: 10 },
                    { hour: 14, day: 'Fri', value: 8 },
                    { hour: 15, day: 'Fri', value: 14 },
                    { hour: 16, day: 'Fri', value: 10 },
                    { hour: 17, day: 'Fri', value: 5 }
                  ]} />
                </CardContent>
              </Card>

              {/* Team Members Activity */}
              <Card>
                <CardHeader>
                  <CardTitle>Team Member Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Include demo user in team view */}
                    {[...teamMembers, {
                      id: demoUser.id,
                      name: demoUser.name,
                      username: demoUser.username,
                      avatar_url: demoUser.avatar_url,
                      commits: totalStats.commits,
                      additions: totalStats.additions,
                      deletions: totalStats.deletions
                    }].map((member) => (
                      <div key={member.id} className="flex items-center justify-between p-4 rounded-lg border bg-card/50">
                        <div className="flex items-center space-x-4">
                          <img 
                            src={member.avatar_url}
                            alt={member.name}
                            className="h-10 w-10 rounded-full"
                          />
                          <div>
                            <div className="font-medium">{member.name}</div>
                            <div className="text-sm text-muted-foreground">@{member.username}</div>
                          </div>
                        </div>
                        <div className="flex items-center space-x-6 text-sm">
                          <div className="text-center">
                            <div className="font-semibold text-primary">{member.commits}</div>
                            <div className="text-muted-foreground">Commits</div>
                          </div>
                          <div className="text-center">
                            <div className="font-semibold text-success">+{member.additions}</div>
                            <div className="text-muted-foreground">Added</div>
                          </div>
                          <div className="text-center">
                            <div className="font-semibold text-destructive">-{member.deletions}</div>
                            <div className="text-muted-foreground">Deleted</div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Repository Overview for Team */}
              <Card>
                <CardHeader>
                  <CardTitle>Repository Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid gap-4">
                    {demoRepos.map((repo) => (
                      <div key={repo.id} className="flex items-center justify-between p-4 rounded-lg border bg-card/50">
                        <div className="space-y-1">
                          <div className="flex items-center space-x-2">
                            <div className="font-medium">{repo.name}</div>
                            <Badge variant="outline" className="text-xs">{repo.language}</Badge>
                          </div>
                          <div className="text-sm text-muted-foreground">{repo.description}</div>
                        </div>
                        <div className="flex items-center space-x-4">
                          <Link to={`/demo/${repo.id}`}>
                            <Button variant="gradient" size="sm">
                              View Details
                            </Button>
                          </Link>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </main>
    </div>
  );
};

export default Demo;