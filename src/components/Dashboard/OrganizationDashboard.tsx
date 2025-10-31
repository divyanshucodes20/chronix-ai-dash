import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "./StatsCard";
import { TeamActivityHeatmap } from "@/components/Charts/TeamActivityHeatmap";
import { DailySummarySection } from "./DailySummarySection";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogClose } from "@/components/ui/dialog";
import { User } from "@/types";
import { format, isAfter, subWeeks, subMonths, parseISO, subDays } from "date-fns";
import { cn } from "@/lib/utils";
import { 
  Users, 
  GitCommit, 
  GitPullRequest, 
  Trophy,
  Clock,
  TrendingUp,
  Star,
  Eye,
  Crown,
  Calendar as CalendarIcon
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { getOrgSummaryRange } from "@/services/apiServices";

interface OrganizationDashboardProps {
  user: User;
  orgStats?: any;
  orgRepos?: any[];
}

// Mock data for organization
const mockTeamStats = [
  {
    id: 1,
    name: "Alice Johnson",
    avatar: "https://avatars.githubusercontent.com/u/1?v=4",
    commits: 8,
    additions: 567,
    deletions: 123,
    prsOpened: 3,
    prsMerged: 2,
    topRepo: "web-dashboard",
    fastestMerge: 23
  },
  {
    id: 2,
    name: "Bob Smith", 
    avatar: "https://avatars.githubusercontent.com/u/2?v=4",
    commits: 5,
    additions: 342,
    deletions: 87,
    prsOpened: 2,
    prsMerged: 2,
    topRepo: "api-service",
    fastestMerge: 45
  },
  {
    id: 3,
    name: "Carol Wilson",
    avatar: "https://avatars.githubusercontent.com/u/3?v=4", 
    commits: 12,
    additions: 789,
    deletions: 234,
    prsOpened: 4,
    prsMerged: 3,
    topRepo: "mobile-app",
    fastestMerge: 15
  }
];

const mockOrgRepos = [
  {
    id: 1,
    name: "web-dashboard",
    commitsToday: 15,
    contributors: 8,
    prsOpen: 12,
    prsMerged: 5,
    filesChanged: 34
  },
  {
    id: 2,
    name: "api-service", 
    commitsToday: 8,
    contributors: 5,
    prsOpen: 6,
    prsMerged: 3,
    filesChanged: 18
  },
  {
    id: 3,
    name: "mobile-app",
    commitsToday: 12,
    contributors: 6,
    prsOpen: 9,
    prsMerged: 7,
    filesChanged: 28
  }
];

const mockHeatmapData = [
  { hour: 9, day: "Mon", value: 5 },
  { hour: 10, day: "Mon", value: 8 },
  { hour: 11, day: "Mon", value: 12 },
  { hour: 14, day: "Mon", value: 15 },
  { hour: 15, day: "Mon", value: 10 },
  { hour: 16, day: "Mon", value: 7 },
  { hour: 9, day: "Tue", value: 3 },
  { hour: 10, day: "Tue", value: 6 },
  { hour: 11, day: "Tue", value: 9 },
  { hour: 14, day: "Tue", value: 18 },
  { hour: 15, day: "Tue", value: 14 },
  { hour: 16, day: "Tue", value: 11 },
  // Add more data points for other days
];

export const OrganizationDashboard = ({ user }: OrganizationDashboardProps) => {
  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  const [timeFilter, setTimeFilter] = useState<'daily' | 'weekly' | 'monthly'>('daily');
  const { toast } = useToast();
  const [exportOpen, setExportOpen] = useState(false);
  const [exportRange, setExportRange] = useState<{ from?: Date; to?: Date }>({});

  const userCreatedAt = user.org_created_at ? parseISO(user.org_created_at) : (user.created_at ? parseISO(user.created_at) : new Date());
  const canShowWeekly = !isAfter(subWeeks(new Date(), 1), userCreatedAt);
  const canShowMonthly = !isAfter(subMonths(new Date(), 1), userCreatedAt);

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
  const handleExportOrgSummaries = async () => {
    if (!user.org_id) {
      toast({ title: 'Export failed', description: 'Missing organization id', variant: 'destructive' });
      return;
    }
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
      toast({ title: 'Out of bounds', description: 'Dates must be between org start and yesterday', variant: 'destructive' });
      return;
    }
    try {
      const startStr = format(from, 'yyyy-MM-dd');
      const endStr = format(to, 'yyyy-MM-dd');
      const res = await getOrgSummaryRange(user.org_id, startStr, endStr);
      const rows: string[] = [];
      rows.push('date,summary');
      const data = Array.isArray(res?.data) ? res.data : [];
      for (const item of data) {
        const dateCell = item.date ? String(item.date) : '';
        const summaryCell = item.summary ? escapeCSV(String(item.summary)) : '""';
        rows.push(`${dateCell},${summaryCell}`);
      }
      const csv = rows.join('\n');
      downloadCSV(`org_summaries_${startStr}_to_${endStr}.csv`, csv);
      setExportOpen(false);
    } catch (err) {
      toast({ title: 'Export failed', description: 'Could not export org summaries for selected range', variant: 'destructive' });
    }
  };
  const totalTeamStats = mockTeamStats.reduce((acc, member) => ({
    commits: acc.commits + member.commits,
    additions: acc.additions + member.additions,
    deletions: acc.deletions + member.deletions,
    prsOpened: acc.prsOpened + member.prsOpened,
    prsMerged: acc.prsMerged + member.prsMerged,
  }), { commits: 0, additions: 0, deletions: 0, prsOpened: 0, prsMerged: 0 });

  const topContributor = mockTeamStats.reduce((max, member) => 
    member.commits > max.commits ? member : max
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
          <p className="text-muted-foreground">Organization Dashboard</p>
          <div className="flex items-center space-x-4 mt-2 text-sm text-muted-foreground">
            <span className="flex items-center">
              <Users className="h-4 w-4 mr-1" />
              {mockTeamStats.length} team members
            </span>
            <span className="flex items-center">
              <GitCommit className="h-4 w-4 mr-1" />
              {mockOrgRepos.length} active repositories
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
            Team data for {format(selectedDate, "MMM dd, yyyy")}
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
          {/* <Button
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
          </Button> */}
          <Dialog open={exportOpen} onOpenChange={setExportOpen}>
            <DialogTrigger asChild  >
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
                  disabled={(date) => date > subDays(new Date(), 1) || isAfter(userCreatedAt, date)}
                  fromDate={userCreatedAt}
                  toDate={subDays(new Date(), 1)}
                  numberOfMonths={2}
                  className="p-3 pointer-events-auto"
                />
                <div className="flex justify-end gap-2">
                  <DialogClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DialogClose>
                  <Button onClick={handleExportOrgSummaries}>Export CSV</Button>
                </div>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Team Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatsCard
          title="Team Commits Today"
          value={totalTeamStats.commits}
          description="across all repositories"
          icon={GitCommit}
          trend={{ value: 23, label: "vs yesterday" }}
        />
        <StatsCard
          title="Pull Requests"
          value={`${totalTeamStats.prsOpened}/${totalTeamStats.prsMerged}`}
          description="opened / merged today"
          icon={GitPullRequest}
          trend={{ value: 8, label: "vs yesterday" }}
        />
        <StatsCard
          title="Top Contributor"
          value={topContributor.name}
          description={`${topContributor.commits} commits today`}
          icon={Crown}
          className="border-accent/20"
        />
        <StatsCard
          title="Active Repos"
          value={mockOrgRepos.length}
          description="with commits today"
          icon={Star}
        />
      </div>

      {/* AI Team Summary */}
        <DailySummarySection 
          type="personal" 
          summary="Organization dashboard coming soon"
          highlights={[]}
          suggestions={[]}
          tomorrowSuggestions={[]}
        />

      {/* Team Leaderboard */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Trophy className="h-5 w-5 mr-2" />
            Team Leaderboard - Today
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {mockTeamStats
              .sort((a, b) => b.commits - a.commits)
              .map((member, index) => (
                <div key={member.id} className="flex items-center justify-between p-4 rounded-lg border bg-card/50">
                  <div className="flex items-center space-x-4">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-bold">
                      {index + 1}
                    </div>
                    <img 
                      src={member.avatar} 
                      alt={member.name}
                      className="h-10 w-10 rounded-full"
                    />
                    <div>
                      <div className="font-medium">{member.name}</div>
                      <div className="text-sm text-muted-foreground">
                        Top repo: {member.topRepo}
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-5 gap-6 text-center text-sm">
                    <div>
                      <div className="font-semibold text-primary">{member.commits}</div>
                      <div className="text-muted-foreground">Commits</div>
                    </div>
                    <div>
                      <div className="font-semibold text-success">+{member.additions}</div>
                      <div className="text-muted-foreground">Added</div>
                    </div>
                    <div>
                      <div className="font-semibold text-destructive">-{member.deletions}</div>
                      <div className="text-muted-foreground">Deleted</div>
                    </div>
                    <div>
                      <div className="font-semibold">{member.prsOpened}/{member.prsMerged}</div>
                      <div className="text-muted-foreground">PRs O/M</div>
                    </div>
                    <div>
                      <div className="font-semibold">{member.fastestMerge}m</div>
                      <div className="text-muted-foreground">Fastest</div>
                    </div>
                  </div>
                </div>
              ))}
          </div>
        </CardContent>
      </Card>

      {/* Repository Overview */}
      <Card>
        <CardHeader>
          <CardTitle>Repository Activity</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4">
            {mockOrgRepos.map((repo) => (
              <div key={repo.id} className="flex items-center justify-between p-4 rounded-lg border bg-card/50">
                <div>
                  <div className="font-medium">{repo.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {repo.contributors} contributors active today
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-6 text-center text-sm">
                  <div>
                    <div className="font-semibold">{repo.commitsToday}</div>
                    <div className="text-muted-foreground">Commits</div>
                  </div>
                  <div>
                    <div className="font-semibold">{repo.prsOpen}</div>
                    <div className="text-muted-foreground">PRs Open</div>
                  </div>
                  <div>
                    <div className="font-semibold text-success">{repo.prsMerged}</div>
                    <div className="text-muted-foreground">Merged</div>
                  </div>
                  <div>
                    <div className="font-semibold">{repo.filesChanged}</div>
                    <div className="text-muted-foreground">Files</div>
                  </div>
                </div>
                <Button variant="ghost" size="sm">
                  <Eye className="h-4 w-4 mr-2" />
                  View
                </Button>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Team Activity Heatmap */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <TrendingUp className="h-5 w-5 mr-2" />
            Team Activity Heatmap
          </CardTitle>
        </CardHeader>
        <CardContent>
          <TeamActivityHeatmap data={mockHeatmapData} />
        </CardContent>
      </Card>
    </div>
  );
};