import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "./StatsCard";
import { ActivityChart } from "@/components/Charts/ActivityChart";
import { DailySummarySection } from "./DailySummarySection";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { User, UserStatsResponse, AllReposResponse } from "@/types";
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
import { getUserStats, getAllRepos } from "@/services/apiServices";
import { useToast } from "@/hooks/use-toast";

interface DeveloperDashboardProps {
  user: User;
}

interface RepoWithStats extends AllReposResponse {
  id: string;
  description?: string;
  language?: string;
  stars?: number;
  hasData: boolean;
}

export const DeveloperDashboard = ({ user }: DeveloperDashboardProps) => {
  // Use yesterday's date since stats are collected at 11 PM daily
  const [selectedDate, setSelectedDate] = useState<Date>(subDays(new Date(), 1));
  const [timeFilter, setTimeFilter] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [userStats, setUserStats] = useState<UserStatsResponse | null>(null);
  const [yesterdayStats, setYesterdayStats] = useState<UserStatsResponse | null>(null);
  const [repoStats, setRepoStats] = useState<RepoWithStats[]>([]);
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
      const dateStr = format(date, 'yyyy-MM-dd');
      const yesterdayStr = format(subDays(date, 1), 'yyyy-MM-dd');

      // Fetch current and previous day stats in parallel
      const [userStatsData, yesterdayStatsData, allReposData] = await Promise.all([
        getUserStats(user.id, dateStr),
        getUserStats(user.id, yesterdayStr).catch(() => null), // Previous day might not exist
        getAllRepos(user.id, dateStr)
      ]);

      setUserStats(userStatsData);
      setYesterdayStats(yesterdayStatsData);

      // Transform repos data and add additional properties
      const repoStatsData: RepoWithStats[] = allReposData.map((repo, index) => ({
        ...repo,
        id: `${repo.repo_full_name}-${index}`,
        description: `Repository: ${repo.repo_name}`,
        hasData: repo.commits > 0 || repo.lines_added > 0 || repo.lines_deleted > 0
      }));

      setRepoStats(repoStatsData);
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to fetch data for the selected date",
        variant: "destructive",
      });
      // Set empty states on error
      setUserStats({
        user_id: user.id,
        date: format(date, 'yyyy-MM-dd'),
        total_commits: 0,
        lines_added: 0,
        lines_deleted: 0,
        files_modified: 0,
        summary: null,
        highlights: null,
        suggestions: null,
        tomorrow_suggestions: null
      });
      setRepoStats([]);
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
  } : { commits: 0, additions: 0, deletions: 0, filesModified: 0 };

  // Calculate percentage changes from yesterday
  const getPercentageChange = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  };

  const percentageChanges = yesterdayStats ? {
    commits: getPercentageChange(totalStats.commits, yesterdayStats.total_commits),
    additions: getPercentageChange(totalStats.additions, yesterdayStats.lines_added),
    deletions: getPercentageChange(totalStats.deletions, yesterdayStats.lines_deleted),
    filesModified: getPercentageChange(totalStats.filesModified, yesterdayStats.files_modified),
  } : null;

  const mostActiveRepo = repoStats.length > 0 ? repoStats.reduce((max, repo) => {
    const maxActivity = max.commits + max.lines_added + max.lines_deleted + max.files_changed + max.files_added + max.files_deleted;
    const currentActivity = repo.commits + repo.lines_added + repo.lines_deleted + repo.files_changed + repo.files_added + repo.files_deleted;
    return currentActivity > maxActivity ? repo : max;
  }) : null;

  const paginatedRepos = repoStats.slice(
    (currentPage - 1) * reposPerPage,
    currentPage * reposPerPage
  );

  const totalPages = Math.ceil(repoStats.length / reposPerPage);

  const handleDateSelect = (date: Date | undefined) => {
    if (!date) return;
    
    if (isAfter(date, subDays(new Date(), 1))) {
      toast({
        title: "Invalid Date",
        description: "Can only view data up to yesterday (stats collected at 11 PM daily)",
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
                disabled={(date) => date > subDays(new Date(), 1) || isAfter(userCreatedAt, date)}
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
          title="Commits"
          value={totalStats.commits}
          description="across all repositories"
          icon={GitCommit}
          trend={percentageChanges ? { value: percentageChanges.commits, label: "vs previous day" } : undefined}
        />
        <StatsCard
          title="Lines Added"
          value={totalStats.additions.toLocaleString()}
          description="new code written"
          icon={Plus}
          className="border-success/20"
          trend={percentageChanges ? { value: percentageChanges.additions, label: "vs previous day" } : undefined}
        />
        <StatsCard
          title="Lines Deleted"
          value={totalStats.deletions.toLocaleString()}
          description="code removed/refactored"
          icon={Minus}
          className="border-destructive/20"
          trend={percentageChanges ? { value: percentageChanges.deletions, label: "vs previous day" } : undefined}
        />
        <StatsCard
          title="Files Modified"
          value={`${totalStats.filesModified}`}
          description="total files changed"
          icon={FileText}
          trend={percentageChanges ? { value: percentageChanges.filesModified, label: "vs previous day" } : undefined}
        />
      </div>

      {/* AI Summary Section */}
      <DailySummarySection 
        type="personal" 
        summary={userStats?.summary || null}
        highlights={userStats?.highlights || null}
        suggestions={Array.isArray(userStats?.suggestions) ? userStats.suggestions : []}
        tomorrowSuggestions={userStats?.tomorrow_suggestions || null}
      />

      {/* Activity Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Activity Overview - {format(selectedDate, "MMM dd, yyyy")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* Show simple stats instead of hourly chart since we don't have hourly data */}
          <div className="grid grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-primary">{totalStats.commits}</div>
              <div className="text-sm text-muted-foreground">Commits</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-success">+{totalStats.additions}</div>
              <div className="text-sm text-muted-foreground">Lines Added</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-destructive">-{totalStats.deletions}</div>
              <div className="text-sm text-muted-foreground">Lines Deleted</div>
            </div>
          </div>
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
              Most Active: {mostActiveRepo.repo_name}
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
              <h3 className="text-lg font-semibold mb-2">Quiet Day</h3>
              <p className="text-muted-foreground">
                Looks like you took a break on {format(selectedDate, "MMM dd, yyyy")}. 
                No repository activity was recorded for this date.
              </p>
              <p className="text-sm text-muted-foreground mt-2">
                Remember: stats are collected at 11 PM daily, so today's work won't appear until tomorrow.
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
                          <CardTitle className="text-lg">{repo.repo_name}</CardTitle>
                          {mostActiveRepo?.id === repo.id && (
                            <Badge variant="default" className="text-xs">Most Active</Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground">{repo.description}</p>
                        <div className="flex items-center space-x-4 text-xs text-muted-foreground">
                          <span className="flex items-center">
                            <GitBranch className="h-3 w-3 mr-1" />
                            {repo.repo_full_name}
                          </span>
                        </div>
                      </div>
                      <Link to={`/demo/repo/${encodeURIComponent(repo.repo_full_name)}`}>
                        <Button variant="default" size="sm">
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </Button>
                      </Link>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4 text-sm">
                      <div className="text-center">
                        <div className="text-lg font-semibold text-primary">{repo.commits}</div>
                        <div className="text-muted-foreground">Commits</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-success">+{repo.lines_added}</div>
                        <div className="text-muted-foreground">Added</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-destructive">-{repo.lines_deleted}</div>
                        <div className="text-muted-foreground">Deleted</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold">{repo.files_changed}</div>
                        <div className="text-muted-foreground">Changed</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-emerald-600">+{repo.files_added}</div>
                        <div className="text-muted-foreground">Added Files</div>
                      </div>
                      <div className="text-center">
                        <div className="text-lg font-semibold text-red-600">-{repo.files_deleted}</div>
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