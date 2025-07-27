import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { 
  Brain, 
  ChevronDown, 
  ChevronUp, 
  GitCommit, 
  FileText, 
  AlertCircle,
  CheckCircle,
  Clock,
  User
} from "lucide-react";
import { useState } from "react";

interface SummaryItem {
  type: 'achievement' | 'suggestion' | 'warning' | 'info';
  text: string;
  priority?: 'high' | 'medium' | 'low';
}

interface RepoSummary {
  repoName: string;
  summary: string;
  highlights: string[];
  suggestions: SummaryItem[];
  contributors?: {
    name: string;
    avatar: string;
    summary: string;
    commits: number;
  }[];
  todaysWork?: {
    commits: number;
    files: number;
    linesChanged: number;
  };
}

interface SummaryCardProps {
  title: string;
  summary: RepoSummary;
  variant?: 'repo' | 'personal';
}

export const SummaryCard = ({ title, summary, variant = 'repo' }: SummaryCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getItemIcon = (type: SummaryItem['type']) => {
    switch (type) {
      case 'achievement': return <CheckCircle className="h-4 w-4 text-success" />;
      case 'suggestion': return <Brain className="h-4 w-4 text-primary" />;
      case 'warning': return <AlertCircle className="h-4 w-4 text-warning" />;
      default: return <FileText className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority) {
      case 'high': return 'border-destructive text-destructive';
      case 'medium': return 'border-warning text-warning';
      case 'low': return 'border-muted text-muted-foreground';
      default: return 'border-primary text-primary';
    }
  };

  return (
    <Card className="relative overflow-hidden">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="space-y-1">
            <CardTitle className="flex items-center text-lg">
              <Brain className="h-5 w-5 mr-2 text-primary" />
              {title}
            </CardTitle>
            {summary.todaysWork && (
              <div className="flex items-center space-x-4 text-sm text-muted-foreground">
                <span className="flex items-center">
                  <GitCommit className="h-3 w-3 mr-1" />
                  {summary.todaysWork.commits} commits
                </span>
                <span className="flex items-center">
                  <FileText className="h-3 w-3 mr-1" />
                  {summary.todaysWork.files} files
                </span>
                <span>±{summary.todaysWork.linesChanged} lines</span>
              </div>
            )}
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
          >
            {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </Button>
        </div>
      </CardHeader>

      <CardContent className="space-y-4">
        {/* Main Summary */}
        <div className="p-3 rounded-lg bg-muted/30 border-l-4 border-primary">
          <p className="text-sm leading-relaxed">{summary.summary}</p>
        </div>

        {/* Highlights */}
        {summary.highlights.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Key Highlights</h4>
            <div className="flex flex-wrap gap-2">
              {summary.highlights.map((highlight, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {highlight}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Contributors (for org view) */}
        {summary.contributors && isExpanded && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">Contributors Today</h4>
            <div className="space-y-2">
              {summary.contributors.map((contributor, index) => (
                <div key={index} className="flex items-start space-x-3 p-2 rounded-lg bg-card/50 border">
                  <img 
                    src={contributor.avatar} 
                    alt={contributor.name}
                    className="h-8 w-8 rounded-full"
                  />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">{contributor.name}</span>
                      <span className="text-xs text-muted-foreground">{contributor.commits} commits</span>
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                      {contributor.summary}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Suggestions & Actions */}
        {summary.suggestions.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">AI Insights & Suggestions</h4>
            <div className="space-y-2">
              {summary.suggestions.slice(0, isExpanded ? undefined : 2).map((item, index) => (
                <div 
                  key={index}
                  className={`flex items-start space-x-2 p-2 rounded-lg border ${getPriorityColor(item.priority)} bg-card/30`}
                >
                  {getItemIcon(item.type)}
                  <p className="text-sm flex-1">{item.text}</p>
                  {item.priority && (
                    <Badge variant="outline" className={`text-xs ${getPriorityColor(item.priority)}`}>
                      {item.priority}
                    </Badge>
                  )}
                </div>
              ))}
              {!isExpanded && summary.suggestions.length > 2 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsExpanded(true)}
                  className="w-full text-xs"
                >
                  Show {summary.suggestions.length - 2} more insights
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Empty State */}
        {summary.suggestions.length === 0 && summary.highlights.length === 0 && (
          <div className="text-center py-6 text-muted-foreground">
            <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No activity to summarize today</p>
            <p className="text-xs mt-1">AI insights will appear as you commit code</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};