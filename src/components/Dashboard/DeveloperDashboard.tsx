import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "./StatsCard";
import { ActivityChart } from "@/components/Charts/ActivityChart";
import { DailySummarySection } from "./DailySummarySection";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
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
import { getUserStats, getAllRepos, getUserSummaryRange } from "@/services/apiServices";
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
  // Email validation helper
  const isValidEmail = (email: string) => /^[\w-.]+@([\w-]+\.)+[\w-]{2,4}$/.test(email);
  // Invite a Friend form state
  const [inviteData, setInviteData] = useState({ name: "", email: "" });
  const [isInviting, setIsInviting] = useState(false);

  const handleInviteInputChange = (field: string, value: string) => {
    setInviteData(prev => ({ ...prev, [field]: value }));
  };

  const handleInviteUser = async () => {
    setIsInviting(true);
    try {
      const { inviteUser } = await import("@/services/apiServices");
      await inviteUser({ name: inviteData.name, email: inviteData.email });
      toast({ title: "Invite Sent", description: "Your invitation has been sent!", variant: "default" });
      setInviteData({ name: "", email: "" });
    } catch (err) {
      toast({ title: "Invite Error", description: "Failed to send invite.", variant: "destructive" });
    } finally {
      setIsInviting(false);
    }
  };
  // Feedback form state
  const [feedbackData, setFeedbackData] = useState({
    name: user?.name || "",
    email: user?.email || "",
    feedbackType: "",
    subject: "",
    message: ""
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInputChange = (field: string, value: string) => {
    setFeedbackData(prev => ({ ...prev, [field]: value }));
  };
  const handleSubmitFeedback = async () => {
    setIsSubmitting(true);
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
      setFeedbackData({
        name: user?.name || "",
        email: user?.email || "",
        feedbackType: "",
        subject: "",
        message: ""
      });
    } catch (err) {
      toast({ title: "Feedback Error", description: "Failed to submit feedback.", variant: "destructive" });
    } finally {
      setIsSubmitting(false);
    }
  };
  // Use yesterday's date since stats are collected at 11 PM daily
  const [selectedDate, setSelectedDate] = useState<Date>(subDays(new Date(), 1));
  const [timeFilter, setTimeFilter] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const [userStats, setUserStats] = useState<UserStatsResponse | null>(null);
  const [dayBeforeYesterdayStats, setDayBeforeYesterdayStats] = useState<UserStatsResponse | null>(null);
  const [repoStats, setRepoStats] = useState<RepoWithStats[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [loading, setLoading] = useState({
    currentStats: false,
    comparisonStats: false,
    repoStats: false
  });
  const { toast } = useToast();
  const reposPerPage = 3;
  // Export summaries dialog state
  const [exportOpen, setExportOpen] = useState(false);
  const [exportRange, setExportRange] = useState<{ from?: Date; to?: Date }>({});
  
  // State for user-dependent calculations
  const [userCreatedAt, setUserCreatedAt] = useState<Date>(new Date());
  const [canShowWeekly, setCanShowWeekly] = useState(false);
  const [canShowMonthly, setCanShowMonthly] = useState(false);

  // Calculate user-dependent values when user changes
  useEffect(() => {
    if (user?.created_at) {
      const createdDate = parseISO(user.created_at);
      setUserCreatedAt(subDays(createdDate, 1)); // Set user created date to day before
      setCanShowWeekly(!isAfter(subWeeks(new Date(), 1), createdDate));
      setCanShowMonthly(!isAfter(subMonths(new Date(), 1), createdDate));
    }
  }, [user?.created_at]);

  // Calculate dates - we want yesterday and day before yesterday data
  const yesterdayDate = subDays(selectedDate, 0); // selectedDate is already yesterday
  const dayBeforeYesterdayDate = subDays(selectedDate, 1);

  // Fetch user stats for yesterday and day before yesterday in parallel
  useEffect(() => {
    const fetchUserStats = async () => {
      if (!user?.user_id) {
        return;
      }
      
      setLoading(prev => ({ ...prev, currentStats: true, comparisonStats: true }));

      try {
        const yesterdayDateStr = format(yesterdayDate, 'yyyy-MM-dd');
        const dayBeforeDateStr = format(dayBeforeYesterdayDate, 'yyyy-MM-dd');
        
        // Fetch user stats for both dates in parallel
        const [userStatsData, dayBeforeStatsData] = await Promise.all([
          getUserStats(user.user_id, yesterdayDateStr).catch(() => ({
            user_id: user.user_id,
            date: yesterdayDateStr,
            total_commits: 0,
            lines_added: 0,
            lines_deleted: 0,
            files_modified: 0,
            summary: null,
            highlights: null,
            suggestions: null,
            tomorrow_suggestions: null
          })),
          getUserStats(user.user_id, dayBeforeDateStr).catch(() => null)
        ]);
        
        // Set current stats (yesterday)
        setUserStats(userStatsData);
        
        // Set comparison stats (day before yesterday)
        setDayBeforeYesterdayStats(dayBeforeStatsData);
        
      } catch (error) {
        console.error('Error fetching user stats:', error);
        toast({
          title: "Error",
          description: "Failed to fetch user stats for the selected date",
          variant: "destructive",
        });
      } finally {
        setLoading(prev => ({ ...prev, currentStats: false, comparisonStats: false }));
      }
    };

    fetchUserStats();
  }, [selectedDate, user?.user_id]);

  // Fetch repository stats separately for better separation of concerns
  useEffect(() => {
    const fetchRepoStats = async () => {
      if (!user?.user_id) {
        return;
      }
      
      setLoading(prev => ({ ...prev, repoStats: true }));

      try {
        const yesterdayDateStr = format(yesterdayDate, 'yyyy-MM-dd');
        const allReposData = await getAllRepos(user.user_id, yesterdayDateStr);
        
        // Transform and set repo stats
        const repoStatsData: RepoWithStats[] = allReposData.map((repo, index) => ({
          ...repo,
          id: `${repo.repo_full_name}-${index}`,
          description: `Repository: ${repo.repo_name}`,
          hasData: repo.commits > 0 || repo.lines_added > 0 || repo.lines_deleted > 0
        }));
        setRepoStats(repoStatsData);
        
      } catch (error) {
        console.error('Error fetching repo stats:', error);
        toast({
          title: "Error",
          description: "Failed to fetch repository stats for the selected date",
          variant: "destructive",
        });
        setRepoStats([]);
      } finally {
        setLoading(prev => ({ ...prev, repoStats: false }));
      }
    };

    fetchRepoStats();
  }, [selectedDate, user?.user_id]);

  const totalStats = userStats ? {
    commits: userStats.total_commits,
    additions: userStats.lines_added,
    deletions: userStats.lines_deleted,
    filesModified: userStats.files_modified,
  } : { commits: 0, additions: 0, deletions: 0, filesModified: 0 };

  // Calculate percentage changes from day before yesterday to yesterday
  const getPercentageChange = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  };

  const percentageChanges = dayBeforeYesterdayStats ? {
    commits: getPercentageChange(totalStats.commits, dayBeforeYesterdayStats.total_commits),
    additions: getPercentageChange(totalStats.additions, dayBeforeYesterdayStats.lines_added),
    deletions: getPercentageChange(totalStats.deletions, dayBeforeYesterdayStats.lines_deleted),
    filesModified: getPercentageChange(totalStats.filesModified, dayBeforeYesterdayStats.files_modified),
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
  // CSV helpers
  const escapeCSV = (val: string) => `"${val.replace(/"/g, '""')}"`;
  const downloadCSV = (filename: string, content: string) => {
    const blob = new Blob([content], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };
  const handleExportSummaries = async () => {
    const minDate = userCreatedAt;
    const maxDate = subDays(new Date(), 1);
    const { from, to } = exportRange;
    if (!from || !to) {
      toast({ title: 'Select range', description: 'Please select a start and end date', variant: 'destructive' });
      return;
    }
    if (isAfter(from, to)) {
      toast({ title: 'Invalid range', description: 'Start date must be before end date', variant: 'destructive' });
      return;
    }
    if (isAfter(from, maxDate) || isAfter(minDate, from) || isAfter(to, maxDate) || isAfter(minDate, to)) {
      toast({ title: 'Out of bounds', description: 'Dates must be between your account start and yesterday', variant: 'destructive' });
      return;
    }
    try {
      const startStr = format(from, 'yyyy-MM-dd');
      const endStr = format(to, 'yyyy-MM-dd');
      const res = await getUserSummaryRange(startStr, endStr);
      const rows: string[] = [];
      rows.push('date,summary');
      const data = Array.isArray(res?.data) ? res.data : [];
      for (const item of data) {
        const dateCell = item.date ? String(item.date) : '';
        const summaryCell = item.summary ? escapeCSV(String(item.summary)) : '""';
        rows.push(`${dateCell},${summaryCell}`);
      }
      const csv = rows.join('\n');
      downloadCSV(`user_summaries_${startStr}_to_${endStr}.csv`, csv);
      setExportOpen(false);
    } catch (err) {
      toast({ title: 'Export failed', description: 'Could not export summaries for selected range', variant: 'destructive' });
    }
  };
  if (!user || !user.created_at) {
    return (
      <div className="space-y-8">
        <div className="flex items-center justify-center p-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="mt-2 text-sm text-muted-foreground"> Please wait while loading data...</p>
          </div>
        </div>
      </div>
    );
  }

  return (  
    <div className="space-y-8">
      {/* Header with Invite/Feedback in top right */}
      <div className="flex items-center justify-between">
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
        {/* Invite/Feedback/Export Modal Triggers in line, right corner */}
        <div className="flex items-center gap-2">
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="gradient" className="text-base font-semibold border border-primary/30 shadow-sm">Invite a Friend</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Invite a Friend</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Friend's Name</label>
                  <input type="text" className="w-full px-3 py-2 border rounded bg-background" value={inviteData.name} onChange={e => handleInviteInputChange("name", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Friend's Email</label>
                  <input type="email" className="w-full px-3 py-2 border rounded bg-background" value={inviteData.email} onChange={e => handleInviteInputChange("email", e.target.value)} />
                  {!isValidEmail(inviteData.email) && inviteData.email && (
                    <span className="text-xs text-destructive">Enter a valid email address</span>
                  )}
                </div>
                <DialogClose asChild>
                  <button
                    className="mt-2 px-6 py-2 bg-primary text-white rounded disabled:opacity-50 w-full"
                    onClick={handleInviteUser}
                    disabled={isInviting || !inviteData.name || !inviteData.email || !isValidEmail(inviteData.email)}
                  >
                    {isInviting ? "Sending..." : "Send Invite"}
                  </button>
                </DialogClose>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog open={exportOpen} onOpenChange={setExportOpen}>
            <DialogTrigger asChild>
              <Button variant="gradient" className="text-base font-semibold border border-primary/30 shadow-sm" size="sm">Export Summary</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Select date range</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <Calendar
                  mode="range"
                  selected={exportRange as any}
                  onSelect={setExportRange as any}
                  disabled={(date) => date > subDays(new Date(), 1) || date < userCreatedAt}
                  fromDate={userCreatedAt}
                  toDate={subDays(new Date(), 1)}
                  numberOfMonths={2}
                  className="p-3 pointer-events-auto"
                />
                <div className="flex justify-end gap-2">
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button onClick={handleExportSummaries}>Export CSV</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
          <Dialog>
            <DialogTrigger asChild>
              <Button variant="gradient" className="text-base font-semibold border border-primary/30 shadow-sm">Add Feedback</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Send Feedback</DialogTitle>
              </DialogHeader>
              <div className="space-y-4">
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <label className="block text-sm font-medium">Name</label>
                    <input type="text" className="w-full px-3 py-2 border rounded bg-background" value={feedbackData.name} onChange={e => handleInputChange("name", e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <label className="block text-sm font-medium">Email</label>
                    <input type="email" className="w-full px-3 py-2 border rounded bg-background" value={feedbackData.email} onChange={e => handleInputChange("email", e.target.value)} />
                    {!isValidEmail(feedbackData.email) && feedbackData.email && (
                      <span className="text-xs text-destructive">Enter a valid email address</span>
                    )}
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Feedback Type</label>
                  <select className="w-full px-3 py-2 border rounded bg-background" value={feedbackData.feedbackType} onChange={e => handleInputChange("feedbackType", e.target.value)}>
                    <option value="">Select type</option>
                    <option value="bug">Bug Report</option>
                    <option value="feature">Feature Request</option>
                    <option value="improvement">Improvement Suggestion</option>
                    <option value="general">General Feedback</option>
                    <option value="support">Support Question</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Subject</label>
                  <input type="text" className="w-full px-3 py-2 border rounded bg-background" value={feedbackData.subject} onChange={e => handleInputChange("subject", e.target.value)} />
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-medium">Message</label>
                  <textarea className="w-full px-3 py-2 border rounded min-h-[100px] bg-background" value={feedbackData.message} onChange={e => handleInputChange("message", e.target.value)} />
                </div>
                <DialogClose asChild>
                  <button
                    className="mt-2 px-6 py-2 bg-primary text-white rounded disabled:opacity-50 w-full"
                    onClick={handleSubmitFeedback}
                    disabled={isSubmitting || !feedbackData.name || !feedbackData.email || !isValidEmail(feedbackData.email) || !feedbackData.feedbackType || !feedbackData.subject || !feedbackData.message}
                  >
                    {isSubmitting ? "Submitting..." : "Send Feedback"}
                  </button>
                </DialogClose>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Date & Time Filter Selector */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-4">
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
                onSelect={handleDateSelect}
                disabled={(date) => 
                  date > subDays(new Date(), 1) || 
                  date < userCreatedAt
                }
                fromDate={userCreatedAt}
                toDate={subDays(new Date(), 1)}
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
        </div>
      </div>

      {/* Yesterday's Stats (avoiding today as data might be incomplete) */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Commits"
          value={loading.currentStats ? "..." : totalStats.commits}
          description="across all repositories"
          icon={GitCommit}
          trend={percentageChanges ? { value: percentageChanges.commits, label: "vs previous day" } : undefined}
        />
        <StatsCard
          title="Lines Added"
          value={loading.currentStats ? "..." : totalStats.additions.toLocaleString()}
          description="new code written"
          icon={Plus}
          className="border-success/20"
          trend={percentageChanges ? { value: percentageChanges.additions, label: "vs previous day" } : undefined}
        />
        <StatsCard
          title="Lines Deleted"
          value={loading.currentStats ? "..." : totalStats.deletions.toLocaleString()}
          description="code removed/refactored"
          icon={Minus}
          className="border-destructive/20"
          trend={percentageChanges ? { value: percentageChanges.deletions, label: "vs previous day" } : undefined}
        />
        <StatsCard
          title="Files Modified"
          value={loading.currentStats ? "..." : `${totalStats.filesModified}`}
          description="total files changed"
          icon={FileText}
          trend={percentageChanges ? { value: percentageChanges.filesModified, label: "vs previous day" } : undefined}
          filesBreakdown={{
            changed: userStats?.files_changed || 0,
            added: userStats?.files_added || 0,
            deleted: userStats?.files_deleted || 0
          }}
        />
      </div>

      {/* AI Summary Section */}
        <DailySummarySection 
          type="personal" 
          summary={loading.currentStats ? null : (userStats?.summary || null)}
          highlights={loading.currentStats ? null : (userStats?.highlights || null)}
          suggestions={loading.currentStats ? [] : (Array.isArray(userStats?.suggestions) ? [...userStats.suggestions].sort((a, b) => {
            const order = { high: 0, medium: 1, low: 2 };
            return (order[a.level?.toLowerCase?.()] ?? 3) - (order[b.level?.toLowerCase?.()] ?? 3);
          }) : [])}
          tomorrowSuggestions={loading.currentStats ? null : (userStats?.tomorrow_suggestions || null)}
        />

      {/* Activity Chart */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Activity Chart - {format(selectedDate, "MMM dd, yyyy")}
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading.currentStats ? (
            <div className="flex items-center justify-center py-8">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mr-3"></div>
              <span className="text-muted-foreground">Loading activity data...</span>
            </div>
          ) : (
            <ActivityChart 
              data={[
                {
                  time: format(dayBeforeYesterdayDate, "MMM dd"),
                  commits: dayBeforeYesterdayStats?.total_commits || 0,
                  lines_added: dayBeforeYesterdayStats?.lines_added || 0,
                  lines_deleted: dayBeforeYesterdayStats?.lines_deleted || 0,
                  files_modified: dayBeforeYesterdayStats?.files_modified || 0
                },
                {
                  time: format(yesterdayDate, "MMM dd"),
                  commits: userStats?.total_commits || 0,
                  lines_added: userStats?.lines_added || 0,
                  lines_deleted: userStats?.lines_deleted || 0,
                  files_modified: userStats?.files_modified || 0
                }
              ]}
            />
          )}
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
        
        {loading.repoStats ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
            <p className="text-muted-foreground mt-2">
              Loading repository data for {format(selectedDate, "MMM dd, yyyy")}...
            </p>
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
                      <Link to={`/repo/${encodeURIComponent(repo.repo_full_name)}?date=${format(selectedDate, 'yyyy-MM-dd')}`}>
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