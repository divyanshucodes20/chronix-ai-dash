import { Navbar } from "@/components/Layout/Navbar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { StatsCard } from "@/components/Dashboard/StatsCard";
import { TeamActivityHeatmap } from "@/components/Charts/TeamActivityHeatmap";
import { 
  Users, 
  GitCommit, 
  GitPullRequest, 
  Trophy,
  TrendingUp,
  Crown,
  Star,
  Calendar
} from "lucide-react";

// Mock data
const mockTeamMembers = [
  {
    id: 1,
    name: "Alice Johnson",
    username: "alice",
    avatar: "https://avatars.githubusercontent.com/u/1?v=4",
    role: "Senior Developer",
    weekStats: {
      commits: 45,
      additions: 2340,
      deletions: 567,
      prsOpened: 8,
      prsMerged: 6,
      linesOfCode: 1773
    },
    topRepos: ["web-dashboard", "api-service"]
  },
  {
    id: 2,
    name: "Bob Smith",
    username: "bob",
    avatar: "https://avatars.githubusercontent.com/u/2?v=4", 
    role: "Full Stack Developer",
    weekStats: {
      commits: 32,
      additions: 1890,
      deletions: 423,
      prsOpened: 5,
      prsMerged: 4,
      linesOfCode: 1467
    },
    topRepos: ["mobile-app", "api-service"]
  },
  {
    id: 3,
    name: "Carol Wilson",
    username: "carol",
    avatar: "https://avatars.githubusercontent.com/u/3?v=4",
    role: "Frontend Developer", 
    weekStats: {
      commits: 28,
      additions: 1560,
      deletions: 234,
      prsOpened: 7,
      prsMerged: 5,
      linesOfCode: 1326
    },
    topRepos: ["web-dashboard", "design-system"]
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
];

const Team = () => {
  const totalTeamStats = mockTeamMembers.reduce((acc, member) => ({
    commits: acc.commits + member.weekStats.commits,
    additions: acc.additions + member.weekStats.additions,
    deletions: acc.deletions + member.weekStats.deletions,
    prsOpened: acc.prsOpened + member.weekStats.prsOpened,
    prsMerged: acc.prsMerged + member.weekStats.prsMerged,
  }), { commits: 0, additions: 0, deletions: 0, prsOpened: 0, prsMerged: 0 });

  const topPerformer = mockTeamMembers.reduce((max, member) => 
    member.weekStats.commits > max.weekStats.commits ? member : max
  );

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      <main className="container mx-auto p-6">
        <div className="space-y-8">
          {/* Header */}
          <div className="space-y-4">
            <h1 className="text-3xl font-bold">Team Overview</h1>
            <p className="text-muted-foreground">Weekly performance and collaboration insights</p>
          </div>

          {/* Team Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <StatsCard
              title="Team Commits"
              value={totalTeamStats.commits}
              description="this week"
              icon={GitCommit}
              trend={{ value: 12, label: "vs last week" }}
            />
            <StatsCard
              title="Pull Requests"
              value={`${totalTeamStats.prsOpened}/${totalTeamStats.prsMerged}`}
              description="opened / merged"
              icon={GitPullRequest}
              trend={{ value: 8, label: "vs last week" }}
            />
            <StatsCard
              title="Top Performer"
              value={topPerformer.name}
              description={`${topPerformer.weekStats.commits} commits`}
              icon={Crown}
              className="border-accent/20"
            />
            <StatsCard
              title="Team Members"
              value={mockTeamMembers.length}
              description="active contributors"
              icon={Users}
            />
          </div>

          {/* Team Member Cards */}
          <div className="grid gap-6">
            <h2 className="text-2xl font-bold">Team Members</h2>
            {mockTeamMembers
              .sort((a, b) => b.weekStats.commits - a.weekStats.commits)
              .map((member, index) => (
                <Card key={member.id} className={`transition-all hover:shadow-lg ${index === 0 ? 'ring-2 ring-accent/20' : ''}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="relative">
                          <img 
                            src={member.avatar}
                            alt={member.name}
                            className="h-16 w-16 rounded-full"
                          />
                          {index === 0 && (
                            <div className="absolute -top-1 -right-1 h-6 w-6 rounded-full bg-accent flex items-center justify-center">
                              <Crown className="h-3 w-3 text-accent-foreground" />
                            </div>
                          )}
                        </div>
                        <div>
                          <h3 className="text-xl font-semibold">{member.name}</h3>
                          <p className="text-muted-foreground">@{member.username}</p>
                          <Badge variant="secondary" className="mt-1">{member.role}</Badge>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-2xl font-bold text-primary">#{index + 1}</div>
                        <div className="text-sm text-muted-foreground">This Week</div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="grid grid-cols-2 md:grid-cols-5 gap-6 text-center">
                      <div>
                        <div className="text-2xl font-bold text-primary">{member.weekStats.commits}</div>
                        <div className="text-sm text-muted-foreground">Commits</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-success">{member.weekStats.additions.toLocaleString()}</div>
                        <div className="text-sm text-muted-foreground">Lines Added</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold text-destructive">{member.weekStats.deletions.toLocaleString()}</div>
                        <div className="text-sm text-muted-foreground">Lines Deleted</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold">{member.weekStats.prsOpened}/{member.weekStats.prsMerged}</div>
                        <div className="text-sm text-muted-foreground">PRs O/M</div>
                      </div>
                      <div>
                        <div className="text-2xl font-bold">{member.weekStats.linesOfCode.toLocaleString()}</div>
                        <div className="text-sm text-muted-foreground">Net LoC</div>
                      </div>
                    </div>
                    <div className="mt-4 pt-4 border-t">
                      <div className="text-sm text-muted-foreground mb-2">Top Repositories:</div>
                      <div className="flex space-x-2">
                        {member.topRepos.map((repo) => (
                          <Badge key={repo} variant="outline" className="text-xs">
                            {repo}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
          </div>

          {/* Team Activity Heatmap */}
          {/* <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <TrendingUp className="h-5 w-5 mr-2" />
                Team Activity Heatmap
              </CardTitle>
            </CardHeader>
            <CardContent>
              <TeamActivityHeatmap data={mockHeatmapData} />
            </CardContent>
          </Card> */}

          {/* Collaboration Insights */}
          <div className="grid md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <GitPullRequest className="h-5 w-5 mr-2" />
                  PR Review Activity
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Average Review Time</span>
                    <Badge variant="secondary">2.3 hours</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>PRs Pending Review</span>
                    <Badge variant="secondary">7</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Most Active Reviewer</span>
                    <Badge variant="secondary">Alice Johnson</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="flex items-center">
                  <Calendar className="h-5 w-5 mr-2" />
                  Weekly Trends
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <span>Most Productive Day</span>
                    <Badge variant="secondary">Tuesday</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Peak Activity Hours</span>
                    <Badge variant="secondary">2-4 PM</Badge>
                  </div>
                  <div className="flex justify-between items-center">
                    <span>Code Quality Score</span>
                    <Badge variant="secondary" className="bg-success/10 text-success">95%</Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
};

export default Team;