import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "./StatsCard";
import { ActivityChart } from "@/components/Charts/ActivityChart";
import { DailySummarySection } from "./DailySummarySection";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { User } from "@/types";
import { Link } from "react-router-dom";
import { format } from "date-fns";
import { cn } from "@/lib/utils";
import { 
  GitCommit, 
  GitPullRequest, 
  Code, 
  FileText, 
  Clock, 
  Star,
  Eye,
  GitBranch,
  Plus,
  Minus,
  TrendingUp,
  Calendar as CalendarIcon,
  Brain,
  CheckCircle
} from "lucide-react";

interface DeveloperDashboardProps {
  user: User;
}

// Mock data - replace with real API calls
const mockRepos = [
  {
    id: 1,
    name: "web-dashboard",
    description: "Modern React dashboard with TypeScript",
    language: "TypeScript",
    stars: 24,
    todayStats: {
      commits: 3,
      additions: 245,
      deletions: 67,
      filesModified: 8,
      prsOpened: 1,
      prsMerged: 0,
      avgMergeTime: null
    },
    isActive: true
  },
  {
    id: 2,
    name: "api-service",
    description: "Node.js REST API with Express",
    language: "JavaScript",
    stars: 12,
    todayStats: {
      commits: 1,
      additions: 89,
      deletions: 23,
      filesModified: 3,
      prsOpened: 0,
      prsMerged: 1,
      avgMergeTime: 45
    },
    isActive: false
  },
  {
    id: 3,
    name: "mobile-app",
    description: "React Native cross-platform app",
    language: "JavaScript",
    stars: 8,
    todayStats: {
      commits: 0,
      additions: 0,
      deletions: 0,
      filesModified: 0,
      prsOpened: 0,
      prsMerged: 0,
      avgMergeTime: null
    },
    isActive: false
  }
];

const mockActivityData = [
  { time: "00:00", commits: 0, additions: 0, deletions: 0 },
  { time: "03:00", commits: 0, additions: 0, deletions: 0 },
  { time: "06:00", commits: 0, additions: 0, deletions: 0 },
  { time: "09:00", commits: 2, additions: 156, deletions: 34 },
  { time: "12:00", commits: 1, additions: 67, deletions: 12 },
  { time: "15:00", commits: 1, additions: 89, deletions: 23 },
  { time: "18:00", commits: 0, additions: 0, deletions: 0 },
  { time: "21:00", commits: 0, additions: 0, deletions: 0 },
];

export const DeveloperDashboard = ({ user }: DeveloperDashboardProps) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  
  const totalStats = mockRepos.reduce((acc, repo) => ({
    commits: acc.commits + repo.todayStats.commits,
    additions: acc.additions + repo.todayStats.additions,
    deletions: acc.deletions + repo.todayStats.deletions,
    filesModified: acc.filesModified + repo.todayStats.filesModified,
    prsOpened: acc.prsOpened + repo.todayStats.prsOpened,
    prsMerged: acc.prsMerged + repo.todayStats.prsMerged,
  }), { commits: 0, additions: 0, deletions: 0, filesModified: 0, prsOpened: 0, prsMerged: 0 });

  const mostActiveRepo = mockRepos.reduce((max, repo) => 
    repo.todayStats.commits > max.todayStats.commits ? repo : max
  );

  return (  
    <div className="space-y-8">
      {/* Header */}
      <div className="flex items-center space-x-4">
        <img 
          src={user.avatar_url} 
          alt={user.name || user.username}
          className="h-16 w-16 rounded-full ring-2 ring-primary/20"
        />
        <div>
          <h1 className="text-3xl font-bold">{user.name || user.username}</h1>
          <p className="text-muted-foreground">@{user.username}</p>
          <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
            <span className="flex items-center">
              <GitBranch className="h-4 w-4 mr-1" />
              {user.no_of_repos} repositories
            </span>
            <span className="flex items-center">
              <Eye className="h-4 w-4 mr-1" />
              {user.followers} followers
            </span>
          </div>
        </div>
      </div>

      {/* Date Selector */}
      <div className="flex items-center space-x-4">
        <Popover>
          <PopoverTrigger asChild>
            <Button
              variant="outline"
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
              onSelect={(date) => date && setSelectedDate(date)}
              disabled={(date) => date > new Date()}
              captionLayout="dropdown"
              className="p-3 pointer-events-auto"
            />
          </PopoverContent>
        </Popover>
        <Badge variant="outline">
          Data for {format(selectedDate, "MMM dd, yyyy")}
        </Badge>
      </div>

      {/* Today's Stats */}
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
          value={`${totalStats.filesModified}`}
          description="total files modified"
          icon={FileText}
          trend={{ value: -5, label: "vs yesterday" }}
        />
      </div>

      {/* AI Summary Section */}
      <DailySummarySection type="personal" />

      {/* Activity Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Today's Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ActivityChart data={mockActivityData} />
        </CardContent>
      </Card>

      {/* Repository List */}
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold">Your Repositories</h2>
          <Badge variant="secondary" className="bg-primary/10 text-primary">
            Most Active: {mostActiveRepo.name}
          </Badge>
        </div>
        
        <div className="grid gap-6">
          {mockRepos.map((repo) => (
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
                  <Link to={`/repo/${repo.name}`}>
                    <Button variant="gradient" size="sm">
                      <Eye className="h-4 w-4 mr-2" />
                      View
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
  );
};