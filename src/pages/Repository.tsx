import { useParams } from "react-router-dom";
import { Navbar } from "@/components/Layout/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatsCard } from "@/components/Dashboard/StatsCard";
import { ActivityChart } from "@/components/Charts/ActivityChart";
import { 
  GitCommit, 
  GitPullRequest, 
  Star,
  Eye,
  GitBranch,
  Users,
  Plus,
  Minus,
  FileText,
  ArrowLeft,
  Brain,
  CheckCircle
} from "lucide-react";
import { Link } from "react-router-dom";

export const Repository = () => {
  const { name } = useParams();

  // Mock repository data
  const repo = {
    name: name || "web-dashboard",
    description: "Modern React dashboard with TypeScript and Tailwind CSS",
    language: "TypeScript",
    stars: 24,
    forks: 8,
    watchers: 12,
    owner: {
      login: "developer",
      avatar_url: "https://avatars.githubusercontent.com/u/1?v=4"
    },
    todayStats: {
      commits: 5,
      additions: 342,
      deletions: 89,
      filesModified: 12,
      prsOpened: 2,
      prsMerged: 1,
      contributors: 3
    }
  };

  const mockActivityData = [
    { time: "09:00", commits: 2, additions: 156, deletions: 34 },
    { time: "11:00", commits: 1, additions: 67, deletions: 12 },
    { time: "14:00", commits: 1, additions: 89, deletions: 23 },
    { time: "16:00", commits: 1, additions: 30, deletions: 20 },
  ];

  const mockCommits = [
    {
      id: "abc123",
      message: "feat: add new dashboard components with improved styling",
      author: "John Developer",
      time: "2 hours ago",
      additions: 156,
      deletions: 34
    },
    {
      id: "def456", 
      message: "fix: resolve TypeScript errors in navigation component",
      author: "Alice Johnson",
      time: "4 hours ago", 
      additions: 23,
      deletions: 45
    },
    {
      id: "ghi789",
      message: "refactor: optimize chart rendering performance",
      author: "Bob Smith",
      time: "6 hours ago",
      additions: 67,
      deletions: 12
    }
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto p-6">
        <div className="space-y-8">
          {/* Header */}
          <div className="flex items-center space-x-4">
            <Link to="/dashboard">
              <Button variant="ghost" size="sm">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back to Dashboard
              </Button>
            </Link>
          </div>

          <div className="flex items-start justify-between">
            <div className="space-y-4">
              <div className="flex items-center space-x-3">
                <img 
                  src={repo.owner.avatar_url}
                  alt={repo.owner.login}
                  className="h-10 w-10 rounded-full"
                />
                <div>
                  <h1 className="text-3xl font-bold">{repo.owner.login}/{repo.name}</h1>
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
                <span className="flex items-center">
                  <GitBranch className="h-4 w-4 mr-1" />
                  {repo.forks}
                </span>
                <span className="flex items-center">
                  <Eye className="h-4 w-4 mr-1" />
                  {repo.watchers}
                </span>
              </div>
            </div>
            
            <div className="flex space-x-2">
              <Button variant="outline">
                <Star className="h-4 w-4 mr-2" />
                Star
              </Button>
              <Button variant="outline">
                <GitBranch className="h-4 w-4 mr-2" />
                Fork
              </Button>
            </div>
          </div>

          {/* Today's Repository Stats */}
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
              title="Contributors"
              value={repo.todayStats.contributors}
              description="active today"
              icon={Users}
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
                  Excellent progress on the dashboard today! The team has been actively working on TypeScript migration and component improvements. 
                  The consistent commit activity shows good development momentum, with focus on both new features and code quality enhancements. 
                  Your collaborative approach with multiple contributors is creating a robust codebase.
                </p>
                
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Today's Highlights:</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                    <div className="flex items-center text-muted-foreground">
                      <CheckCircle className="h-3 w-3 mr-2 text-success" />
                      Dashboard component enhancements
                    </div>
                    <div className="flex items-center text-muted-foreground">
                      <CheckCircle className="h-3 w-3 mr-2 text-success" />
                      TypeScript error resolution
                    </div>
                    <div className="flex items-center text-muted-foreground">
                      <CheckCircle className="h-3 w-3 mr-2 text-success" />
                      Performance optimizations
                    </div>
                    <div className="flex items-center text-muted-foreground">
                      <CheckCircle className="h-3 w-3 mr-2 text-success" />
                      Active team collaboration
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Activity Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Today's Activity</CardTitle>
            </CardHeader>
            <CardContent>
              <ActivityChart data={mockActivityData} />
            </CardContent>
          </Card>
          {/* Recent Commits */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <GitCommit className="h-5 w-5 mr-2" />
                Recent Commits
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {mockCommits.map((commit) => (
                  <div key={commit.id} className="flex items-start justify-between p-4 rounded-lg border bg-card/50 hover:bg-card/80 transition-colors">
                    <div className="space-y-2">
                      <div className="font-medium">{commit.message}</div>
                      <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                        <span>{commit.author}</span>
                        <span>{commit.time}</span>
                        <span className="flex items-center text-success">
                          <Plus className="h-3 w-3 mr-1" />
                          {commit.additions}
                        </span>
                        <span className="flex items-center text-destructive">
                          <Minus className="h-3 w-3 mr-1" />
                          {commit.deletions}
                        </span>
                      </div>
                    </div>
                    <Badge variant="secondary" className="font-mono text-xs">
                      {commit.id}
                    </Badge>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Pull Requests
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <GitPullRequest className="h-5 w-5 mr-2" />
                Pull Requests
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h3 className="font-medium mb-4 text-muted-foreground">Open</h3>
                  <div className="space-y-3">
                    <div className="p-3 rounded-lg border bg-card/50">
                      <div className="font-medium">#42 Add user authentication</div>
                      <div className="text-sm text-muted-foreground">opened 2 days ago by developer</div>
                    </div>
                    <div className="p-3 rounded-lg border bg-card/50">
                      <div className="font-medium">#41 Update API documentation</div>
                      <div className="text-sm text-muted-foreground">opened 1 day ago by alice</div>
                    </div>
                  </div>
                </div>
                <div>
                  <h3 className="font-medium mb-4 text-muted-foreground">Recently Merged</h3>
                  <div className="space-y-3">
                    <div className="p-3 rounded-lg border bg-success/5 border-success/20">
                      <div className="font-medium text-success">#40 Fix responsive navigation</div>
                      <div className="text-sm text-muted-foreground">merged 3 hours ago</div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card> */}
        </div>
      </main>
    </div>
  );
};