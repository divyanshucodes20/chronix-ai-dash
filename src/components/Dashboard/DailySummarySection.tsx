import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { SummaryCard } from "./SummaryCard";
import { 
  Brain, 
  Calendar, 
  TrendingUp, 
  Target,
  RefreshCw
} from "lucide-react";

// Mock LLM summary data
const mockPersonalSummary = {
  repoName: "web-dashboard",
  summary: "Great progress today! You've been actively working on the dashboard components, with a focus on improving the user interface. Your commit patterns show consistent work throughout the morning and afternoon. The TypeScript refactoring you did will make the codebase more maintainable.",
  highlights: [
    "Refactored 3 components to TypeScript",
    "Added responsive design",
    "Fixed critical bugs in authentication",
    "Improved error handling"
  ],
  suggestions: [
    {
      type: "suggestion" as const,
      text: "Consider adding unit tests for the new authentication logic to prevent future regressions.",
      priority: "high" as const
    },
    {
      type: "achievement" as const,
      text: "Excellent work on the responsive design! Your mobile-first approach will improve user experience.",
      priority: "medium" as const
    },
    {
      type: "suggestion" as const,
      text: "The error handling you added is comprehensive. Consider documenting these patterns for the team.",
      priority: "low" as const
    }
  ],
  todaysWork: {
    commits: 8,
    files: 12,
    linesChanged: 456
  }
};

const mockTeamSummaries = [
  {
    repoName: "web-dashboard",
    summary: "High activity day with multiple contributors focusing on frontend improvements. The team has been collaborating well on the new dashboard features, with clean commit messages and good PR practices.",
    highlights: [
      "3 major features completed",
      "UI/UX improvements",
      "Performance optimizations",
      "Code quality improvements"
    ],
    suggestions: [
      {
        type: "suggestion" as const,
        text: "Consider implementing a design system to maintain consistency across components.",
        priority: "high" as const
      },
      {
        type: "warning" as const,
        text: "Some large files were modified. Consider breaking them into smaller components.",
        priority: "medium" as const
      }
    ],
    contributors: [
      {
        name: "Alice Johnson",
        avatar: "https://avatars.githubusercontent.com/u/1?v=4",
        summary: "Focused on responsive design and TypeScript migration",
        commits: 5
      },
      {
        name: "Bob Smith",
        avatar: "https://avatars.githubusercontent.com/u/2?v=4", 
        summary: "Implemented authentication improvements and bug fixes",
        commits: 3
      }
    ],
    todaysWork: {
      commits: 15,
      files: 28,
      linesChanged: 892
    }
  },
  {
    repoName: "api-service",
    summary: "Backend team made solid progress on API optimizations and database improvements. Code quality is high with good test coverage on new features.",
    highlights: [
      "Database optimization",
      "API response times improved",
      "New endpoint testing"
    ],
    suggestions: [
      {
        type: "achievement" as const,
        text: "Great job on the database optimizations! Response times improved by 40%.",
        priority: "high" as const
      },
      {
        type: "suggestion" as const,
        text: "Consider adding caching layer for frequently accessed data.",
        priority: "medium" as const
      }
    ],
    contributors: [
      {
        name: "Carol Wilson",
        avatar: "https://avatars.githubusercontent.com/u/3?v=4",
        summary: "Database optimization and query improvements",
        commits: 4
      }
    ],
    todaysWork: {
      commits: 8,
      files: 15,
      linesChanged: 567
    }
  }
];

interface DailySummarySectionProps {
  type: 'personal' | 'team';
  className?: string;
}

export const DailySummarySection = ({ type, className = "" }: DailySummarySectionProps) => {
  const isPersonal = type === 'personal';
  
  return (
    <div className={`space-y-6 ${className}`}>
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Brain className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">
              {isPersonal ? "Your Daily Summary" : "Team Daily Summary"}
            </h2>
            <p className="text-sm text-muted-foreground">
              AI-powered insights from {isPersonal ? "your" : "team"} activity today
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="bg-primary/5 border-primary/20">
            <Calendar className="h-3 w-3 mr-1" />
            Today
          </Badge>
          <Button variant="ghost" size="sm" title="Data refreshes every 24 hours">
            <RefreshCw className="h-4 w-4" />
            <span className="ml-1 text-xs hidden sm:inline">24h</span>
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="space-y-4">
        {isPersonal ? (
          <SummaryCard
            title="Today's Progress"
            summary={mockPersonalSummary}
            variant="personal"
          />
        ) : (
          <>
            {mockTeamSummaries.map((summary, index) => (
              <SummaryCard
                key={index}
                title={`${summary.repoName} Repository`}
                summary={summary}
                variant="repo"
              />
            ))}
          </>
        )}
      </div>

      {/* Quick Actions & Goals */}
      <Card className="border-dashed border-primary/30 bg-primary/5">
        <CardContent className="pt-6">
          <div className="flex items-start space-x-3">
            <Target className="h-5 w-5 text-primary mt-0.5" />
            <div className="flex-1">
              <h3 className="font-medium mb-2">
                {isPersonal ? "Tomorrow's Suggestions" : "Team Focus Areas"}
              </h3>
              <div className="space-y-2 text-sm text-muted-foreground">
                {isPersonal ? (
                  <>
                    <p>• Add unit tests for authentication components</p>
                    <p>• Document the new error handling patterns</p>
                    <p>• Review pending PRs from teammates</p>
                  </>
                ) : (
                  <>
                    <p>• Implement design system for consistency</p>
                    <p>• Add caching layer for API performance</p>
                    <p>• Code review session for large file refactoring</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};