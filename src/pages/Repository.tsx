import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuthStore } from "@/lib/store";
import { Navbar } from "@/components/Layout/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { StatsCard } from "@/components/Dashboard/StatsCard";
import { getRepoStats } from "@/services/apiServices";
import { format, subDays } from "date-fns";
import { useToast } from "@/hooks/use-toast";
import { 
  GitCommit, 
  Plus,
  Minus,
  FileText,
  ArrowLeft,
  Brain,
  CheckCircle,
  Eye,
  TrendingUp,
  Lightbulb
} from "lucide-react";
import { ActivityChart } from "@/components/Charts/ActivityChart";
import { Link } from "react-router-dom";

export const Repository = () => {
  const { name } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuthStore();
  const { toast } = useToast();
  const navigate = useNavigate();

  // Decode the repository name from URL parameter
  const repoFullName = name ? decodeURIComponent(name) : '';
  
  // Get date from URL parameter, fallback to yesterday if not provided
  const urlDate = searchParams.get('date');
  const selectedDate = urlDate ? new Date(urlDate) : subDays(new Date(), 1);
  if(selectedDate > new Date() || selectedDate < new Date(user.created_at)) {
    toast({
      title: "Invalid Date",
      description: "Selected date is invalid",
      variant: "destructive",
    });
    navigate("/dashboard");
    return;
  }
  const selectedDateStr = urlDate
  ? format(new Date(urlDate), 'yyyy-MM-dd')
  : format(subDays(new Date(), 1), 'yyyy-MM-dd');

  // State for API data
  const [repoCurrentStats, setRepoCurrentStats] = useState(null);
  const [repoPreviousStats, setRepoPreviousStats] = useState(null);
  const [loading, setLoading] = useState({
    currentStats: false,
    comparisonStats: false
  });

  // Calculate dates - selected date and day before
  const currentDate = selectedDate;
  const previousDate = subDays(selectedDate, 1);

  // Fetch repository stats for selected date and day before
  useEffect(() => {
    const fetchRepoStats = async () => {
      if (!repoFullName || !user?.user_id) return;
      
      
      setLoading({ currentStats: true, comparisonStats: true });
      
      try {
        const currentDateStr = format(currentDate, 'yyyy-MM-dd');
        const previousDateStr = format(previousDate, 'yyyy-MM-dd');
        
        // Construct GitHub URL from repository full name
        const repoUrl = `https://github.com/${repoFullName}`;
        
        // Fetch both dates in parallel
        const [currentStats, previousStats] = await Promise.all([
          getRepoStats(user.user_id, repoFullName, currentDateStr, repoUrl).catch(() => null),
          getRepoStats(user.user_id, repoFullName, previousDateStr, repoUrl).catch(() => null)
        ]);
        
        setRepoCurrentStats(currentStats);
        setRepoPreviousStats(previousStats);
      } catch (error) {
        console.error('Error fetching repository stats:', error);
        toast({
          title: "Note",
          description: "Using demo data - connect to API for real repository stats",
          variant: "default",
        });
      } finally {
        setLoading({ currentStats: false, comparisonStats: false });
      }
    };

    fetchRepoStats();
  }, [repoFullName, user?.user_id, selectedDateStr]);

  // Use real data if available, otherwise fall back to mock data
  const isLoadingAny = loading.currentStats || loading.comparisonStats;
  
  // Early return if user is not loaded
  if (!user) {
    return (
      <div className="min-h-screen bg-background">
        <Navbar />
        <main className="container mx-auto p-6">
          <div className="flex items-center justify-center py-8">
            <div className="text-center">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="mt-2 text-sm text-muted-foreground">Loading data...</p>
            </div>
          </div>
        </main>
      </div>
    );
  }
  
  // Helper function to calculate percentage change
  const getPercentageChange = (current: number, previous: number) => {
    if (previous === 0) return current > 0 ? 100 : 0;
    return Math.round(((current - previous) / previous) * 100);
  };

  // Calculate trends if we have comparison data
  const getTrends = () => {
    if (!repoCurrentStats || !repoPreviousStats) return null;
    
    return {
      commits: getPercentageChange(repoCurrentStats.commits, repoPreviousStats.commits),
      additions: getPercentageChange(repoCurrentStats.lines_added, repoPreviousStats.lines_added),
      deletions: getPercentageChange(repoCurrentStats.lines_deleted, repoPreviousStats.lines_deleted),
      filesModified: getPercentageChange(repoCurrentStats.files_changed, repoPreviousStats.files_changed),
    };
  };
  
  const trends = getTrends();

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
                <div>
                  <h1 className="text-3xl font-bold">{repoFullName}</h1>
                  <p className="text-muted-foreground">Repository Stats Dashboard</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-6 text-sm text-muted-foreground">
                <span>Selected Date Activity: {format(currentDate, "MMM dd, yyyy")}</span>
              </div>
            </div>
            
            <div className="flex space-x-2">
              <Button variant="outline" asChild>
                <a href={`https://github.com/${repoFullName}`} target="_blank" rel="noopener noreferrer">
                  <Eye className="h-4 w-4 mr-2" />
                  View on GitHub
                </a>
              </Button>
            </div>
          </div>

          {/* Selected Date Repository Stats */}
          {isLoadingAny ? (
            <div className="text-center py-8">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto"></div>
              <p className="text-muted-foreground mt-2">
                Loading repository stats for {format(currentDate, "MMM dd, yyyy")}...
                {loading.currentStats && " • Current Stats"}
                {loading.comparisonStats && " • Comparison Data"}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatsCard
                title="Commits"
                value={loading.currentStats ? "..." : (repoCurrentStats?.commits || 0)}
                description="by team members"
                icon={GitCommit}
                trend={trends ? { value: trends.commits, label: "vs previous day" } : undefined}
              />
              <StatsCard
                title="Lines Added"
                value={loading.currentStats ? "..." : (repoCurrentStats?.lines_added || 0).toLocaleString()}
                description="new code"
                icon={Plus}
                className="border-success/20"
                trend={trends ? { value: trends.additions, label: "vs previous day" } : undefined}
              />
              <StatsCard
                title="Lines Deleted"
                value={loading.currentStats ? "..." : (repoCurrentStats?.lines_deleted || 0).toLocaleString()}
                description="removed code"
                icon={Minus}
                className="border-destructive/20"
                trend={trends ? { value: trends.deletions, label: "vs previous day" } : undefined}
              />
              <StatsCard
                title="Files Changed"
                value={loading.currentStats ? "..." : (repoCurrentStats?.files_changed || 0)}
                description="files modified"
                icon={FileText}
                trend={trends ? { value: trends.filesModified, label: "vs previous day" } : undefined}
              />
            </div>
          )}

          {/* Activity Chart */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Activity Chart - {format(currentDate, "MMM dd, yyyy")}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoadingAny ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mr-3"></div>
                  <span className="text-muted-foreground">Loading activity data...</span>
                </div>
              ) : (
                <ActivityChart 
                  data={[{
                    time: format(currentDate, "HH:mm"),
                    commits: repoCurrentStats?.commits || 0,
                    lines_added: repoCurrentStats?.lines_added || 0,
                    lines_deleted: repoCurrentStats?.lines_deleted || 0,
                    files_modified: repoCurrentStats?.files_changed || 0
                  }]}
                />
              )}
            </CardContent>
          </Card>

          {/* Repository Summary */}
          {repoCurrentStats && (
            <Card className="border-primary/10">
              <CardHeader>
                <CardTitle className="flex items-center text-lg">
                  <Brain className="h-5 w-5 mr-2 text-primary" />
                  {repoFullName.split('/')[1]} - {format(currentDate, "MMM dd, yyyy")} Summary
                </CardTitle>
                <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                  <span className="flex items-center">
                    <GitCommit className="h-3 w-3 mr-1" />
                    {repoCurrentStats.commits} commits
                  </span>
                  <span className="flex items-center">
                    <FileText className="h-3 w-3 mr-1" />
                    {repoCurrentStats.files_changed} files
                  </span>
                  <span>+{repoCurrentStats.lines_added}/-{repoCurrentStats.lines_deleted} lines</span>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {repoCurrentStats.summary_text ? (
                    <div>
                      <h4 className="font-medium text-sm mb-2">Summary</h4>
                      <p className="text-muted-foreground">{repoCurrentStats.summary_text}</p>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">
                      Repository activity summary for {format(currentDate, "MMMM dd, yyyy")}. 
                      {repoCurrentStats.commits > 0 
                        ? `Active development with ${repoCurrentStats.commits} commit${repoCurrentStats.commits > 1 ? 's' : ''} and ${repoCurrentStats.files_changed} file${repoCurrentStats.files_changed > 1 ? 's' : ''} modified.`
                        : "No activity recorded for this date."
                      }
                    </p>
                  )}
                  
                  {repoCurrentStats.highlights && repoCurrentStats.highlights.length > 0 && (
                    <div>
                      <h4 className="font-medium text-sm mb-2 flex items-center">
                        <Lightbulb className="h-4 w-4 mr-1" />
                        Highlights
                      </h4>
                      <ul className="space-y-1">
                        {repoCurrentStats.highlights.map((highlight, index) => (
                          <li key={index} className="flex items-start text-sm text-muted-foreground">
                            <CheckCircle className="h-3 w-3 mr-2 mt-0.5 text-success flex-shrink-0" />
                            {highlight}
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}

                  {repoCurrentStats.commits > 0 && (
                    <div className="space-y-2">
                      <h4 className="font-medium text-sm">Activity for {format(currentDate, "MMM dd, yyyy")}:</h4>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
                        <div className="flex items-center text-muted-foreground">
                          <CheckCircle className="h-3 w-3 mr-2 text-success" />
                          {repoCurrentStats.commits} commit{repoCurrentStats.commits > 1 ? 's' : ''} made
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <CheckCircle className="h-3 w-3 mr-2 text-success" />
                          {repoCurrentStats.lines_added} lines added
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <CheckCircle className="h-3 w-3 mr-2 text-success" />
                          {repoCurrentStats.lines_deleted} lines removed
                        </div>
                        <div className="flex items-center text-muted-foreground">
                          <CheckCircle className="h-3 w-3 mr-2 text-success" />
                          {repoCurrentStats.files_changed} file{repoCurrentStats.files_changed > 1 ? 's' : ''} modified
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          )}

        </div>
      </main>
    </div>
  );
};