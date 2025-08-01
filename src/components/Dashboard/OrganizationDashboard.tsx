import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { StatsCard } from "./StatsCard";
import { TeamActivityHeatmap } from "@/components/Charts/TeamActivityHeatmap";
import { DailySummarySection } from "./DailySummarySection";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Calendar } from "@/components/ui/calendar";
import { User } from "@/types";
import { format } from "date-fns";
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

interface OrganizationDashboardProps {
  user: User;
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
              initialFocus
              className="p-3 pointer-events-auto"
            />
          </PopoverContent>
        </Popover>
        <Badge variant="outline">
          Team data for {format(selectedDate, "MMM dd, yyyy")}
        </Badge>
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
      <DailySummarySection type="team" />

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