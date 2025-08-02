import { useState, useEffect } from "react";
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
import { format, isAfter, subDays, subWeeks, subMonths, parseISO } from "date-fns";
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
  CheckCircle,
  ChevronLeft,
  ChevronRight,
  AlertCircle
} from "lucide-react";
import { getUserStats, getRepoStats } from "@/services/apiServices";
import { useToast } from "@/hooks/use-toast";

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
  const [timeFilter, setTimeFilter] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [userStats, setUserStats] = useState<any>(null);
  const [repoStats, setRepoStats] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const reposPerPage = 3;

  const userCreatedAt = user.created_at ? parseISO(user.created_at) : new Date();
  const canShowWeekly = !isAfter(subWeeks(new Date(), 1), userCreatedAt);
  const canShowMonthly = !isAfter(subMonths(new Date(), 1), userCreatedAt);

  const fetchData = async (date: Date) => {
    setLoading(true);
    try {
      // Fetch user stats
      const userStatsData = await getUserStats(user.id, format(date, 'yyyy-MM-dd'));
      setUserStats(userStatsData);

      // For demo, we'll use mock repos and fetch stats for each
      const repoStatsPromises = mockRepos.map(async (repo) => {
        try {
          const stats = await getRepoStats(user.id, repo.name, format(date, 'yyyy-MM-dd'), `https://github.com/${user.username}/${repo.name}`);
          return { ...repo, todayStats: stats, hasData: true };
        } catch {
          return { ...repo, hasData: false };
        }
      });

      const repoStatsData = await Promise.all(repoStatsPromises);
      setRepoStats(repoStatsData.filter(repo => repo.hasData));
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch data for the selected date",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData(selectedDate);
  }, [selectedDate]);

  const totalStats = userStats ? {
    commits: userStats.total_commits,
    additions: userStats.lines_added,
    deletions: userStats.lines_deleted,
    filesModified: userStats.files_modified,
    prsOpened: 0, // Not in API yet
    prsMerged: 0, // Not in API yet
  } : { commits: 0, additions: 0, deletions: 0, filesModified: 0, prsOpened: 0, prsMerged: 0 };

  const mostActiveRepo = repoStats.length > 0 ? repoStats.reduce((max, repo) => {
    const maxActivity = (max.todayStats?.commits || 0) + (max.todayStats?.lines_added || 0) + (max.todayStats?.lines_deleted || 0);
    const currentActivity = (repo.todayStats?.commits || 0) + (repo.todayStats?.lines_added || 0) + (repo.todayStats?.lines_deleted || 0);
    return currentActivity > maxActivity ? repo : max;
  }) : null;

  const paginatedRepos = repoStats.slice(
    (currentPage - 1) * reposPerPage,
    currentPage * reposPerPage
  );

  const totalPages = Math.ceil(repoStats.length / reposPerPage);

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return;
    
    if (isAfter(date, new Date())) {
      toast({
        title: "Invalid Date",
        description: "Cannot select future dates",
        variant: "destructive",
      });
      return;
    }

    if (isAfter(userCreatedAt, date)) {
      toast({
        title: "Invalid Date", 
        description: "Cannot select dates before your account creation",
        variant: "destructive",
      });
      return;
    }

    setSelectedDate(date);
    setCurrentPage(1);
  };

  const handleTimeFilterChange = (filter: 'weekly' | 'monthly') => {
    if (filter === 'weekly' && !canShowWeekly) {
      toast({
        title: "Weekly View Unavailable",
        description: "Your account is less than a week old",
        variant: "destructive",
      });
      return;
    }
    
    if (filter === 'monthly' && !canShowMonthly) {
      toast({
        title: "Monthly View Unavailable", 
        description: "Your account is less than a month old",
        variant: "destructive",
      });
      return;
    }

    setTimeFilter(filter);
    // TODO: Implement weekly/monthly API calls
    toast({
      title: "Coming Soon",
      description: `${filter} view will be available soon`,
    });
  };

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

      {/* Date & Time Filter Selector */}
      <div className="flex items-center justify-between">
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
                onSelect={handleDateSelect}
                disabled={(date) => date > new Date() || isAfter(userCreatedAt, date)}
                captionLayout="dropdown"
                className="p-3 pointer-events-auto"
              />
            </PopoverContent>
          </Popover>
          <Badge variant="outline">
            Data for {format(selectedDate, "MMM dd, yyyy")}
          </Badge>
        </div>
        
        <div className="flex items-center space-x-2">
          <Button
            variant={timeFilter === 'daily' ? 'default' : 'outline'}
            size="sm"
            onClick={() => setTimeFilter('daily')}
          >
            Today
          </Button>
          <Button
            variant={timeFilter === 'weekly' ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleTimeFilterChange('weekly')}
            disabled={!canShowWeekly}
          >
            This Week
          </Button>
          <Button
            variant={timeFilter === 'monthly' ? 'default' : 'outline'}
            size="sm"
            onClick={() => handleTimeFilterChange('monthly')}
            disabled={!canShowMonthly}
          >
            This Month
          </Button>
        </div>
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
          <div>
            <h2 className="text-2xl font-bold">Your Repositories</h2>
            <p className="text-sm text-muted-foreground flex items-center mt-1">
              <AlertCircle className="h-4 w-4 mr-1" />
              Only repositories with activity on the selected date are shown
            </p>
          </div>
          {mostActiveRepo && (
            <Badge variant="secondary" className="bg-primary/10 text-primary">
              Most Active: {mostActiveRepo.name}
            </Badge>
          )}
        </div>
        
        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground mt-2">Loading repository data...</p>
          </div>
        ) : repoStats.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <AlertCircle className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-semibold mb-2">No Repository Activity</h3>
              <p className="text-muted-foreground">
                No repository activity found for {format(selectedDate, "MMM dd, yyyy")}
              </p>
            </CardContent>
          </Card>
        ) : (
          <>
            <div className="grid gap-6">
              {paginatedRepos.map((repo) => (
                <Card key={repo.id} className={`transition-all hover:shadow-lg ${mostActiveRepo?.id === repo.id ? 'ring-2 ring-primary/20' : ''}`}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="space-y-2">
                        <div className="flex items-center space-x-2">
                          <CardTitle className="text-lg">{repo.name}</CardTitle>
                          {mostActiveRepo?.id === repo.id && (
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
                        <div className="text-lg font-semibold text-primary">{repo.todayStats?.commits || 0}</div>
                        <div className="text-muted-foreground">Commits</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-success">+{repo.todayStats?.lines_added || 0}</div>
                        <div className="text-muted-foreground">Added</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-destructive">-{repo.todayStats?.lines_deleted || 0}</div>
                        <div className="text-muted-foreground">Deleted</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold">{repo.todayStats?.files_changed || 0}</div>
                        <div className="text-muted-foreground">Files</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold">{repo.todayStats?.files_added || 0}</div>
                        <div className="text-muted-foreground">Added Files</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold">{repo.todayStats?.files_deleted || 0}</div>
                        <div className="text-muted-foreground">Deleted Files</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="flex items-center justify-center space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                >
                  <ChevronLeft className="h-4 w-4" />
                  Previous
                </Button>
                
                <div className="flex items-center space-x-1">
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                    <Button
                      key={page}
                      variant={currentPage === page ? "default" : "outline"}
                      size="sm"
                      onClick={() => setCurrentPage(page)}
                      className="w-8 h-8 p-0"
                    >
                      {page}
                    </Button>
                  ))}
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                >
                  Next
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};