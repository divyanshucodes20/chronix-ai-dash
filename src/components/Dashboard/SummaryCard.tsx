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
  message: string;
  level: string;
}

interface SummaryCardProps {
  title: string;
  summary: string | null;
  highlights: string[];
  suggestions: SummaryItem[];
  variant?: 'repo' | 'personal';
}

export const SummaryCard = ({ title, summary, highlights, suggestions, variant = 'repo' }: SummaryCardProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  const getItemIcon = (level: string) => {
    switch (level.toLowerCase()) {
      case 'high': return <AlertCircle className="h-4 w-4 text-destructive" />;
      case 'medium': return <Brain className="h-4 w-4 text-warning" />;
      case 'low': return <CheckCircle className="h-4 w-4 text-primary" />;
      default: return <FileText className="h-4 w-4 text-muted-foreground" />;
    }
  };

  const getPriorityColor = (level?: string) => {
    switch (level?.toLowerCase()) {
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
        {summary && (
          <div className="p-3 rounded-lg bg-muted/30 border-l-4 border-primary">
            <p className="text-sm leading-relaxed">{summary}</p>
          </div>
        )}

        {/* Highlights */}
        {highlights.length > 0 && (
          <div className="space-y-2">
            <h4 className="text-sm font-medium text-muted-foreground">Key Highlights</h4>
            <div className="flex flex-wrap gap-2">
              {highlights.map((highlight, index) => (
                <Badge key={index} variant="secondary" className="text-xs">
                  {highlight}
                </Badge>
              ))}
            </div>
          </div>
        )}

        {/* Suggestions & Actions */}
        {suggestions.length > 0 && (
          <div className="space-y-3">
            <h4 className="text-sm font-medium text-muted-foreground">AI Insights & Suggestions</h4>
            <div className="space-y-2">
              {suggestions.slice(0, isExpanded ? undefined : 2).map((item, index) => (
                <div 
                  key={index}
                  className={`flex items-start space-x-2 p-2 rounded-lg border ${getPriorityColor(item.level)} bg-card/30`}
                >
                  {getItemIcon(item.level)}
                  <p className="text-sm flex-1">{item.message}</p>
                  <Badge variant="outline" className={`text-xs ${getPriorityColor(item.level)}`}>
                    {item.level}
                  </Badge>
                </div>
              ))}
              {!isExpanded && suggestions.length > 2 && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => setIsExpanded(true)}
                  className="w-full text-xs"
                >
                  Show {suggestions.length - 2} more insights
                </Button>
              )}
            </div>
          </div>
        )}

        {/* Empty State */}
        {suggestions.length === 0 && highlights.length === 0 && !summary && (
          <div className="text-center py-6 text-muted-foreground">
            <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No activity to summarize</p>
            <p className="text-xs mt-1">AI insights will appear as you commit code</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};