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

interface DailySummarySectionProps {
  type: 'personal' | 'org';
  summary: string | null;
  highlights: string[] | null;
  suggestions: Array<{message: string; level: string}> | null;
  tomorrowSuggestions: string[] | null;
  className?: string;
}

export const DailySummarySection = ({ 
  type, 
  summary, 
  highlights, 
  suggestions, 
  tomorrowSuggestions, 
  className = "" 
}: DailySummarySectionProps) => {
  
  return (
    <div className={`space-y-6 ${className}`}>
      {/* Section Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div className="p-2 rounded-lg bg-primary/10">
            <Brain className="h-5 w-5 text-primary" />
          </div>
          <div>
            <h2 className="text-xl font-semibold">Your Daily Summary</h2>
            <p className="text-sm text-muted-foreground">
              AI-powered insights from your activity
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <Badge variant="outline" className="bg-primary/5 border-primary/20">
            <Calendar className="h-3 w-3 mr-1" />
            Yesterday
          </Badge>
          <Button variant="ghost" size="sm" title="Data refreshes every 24 hours">
            <RefreshCw className="h-4 w-4" />
            <span className="ml-1 text-xs hidden sm:inline">24h</span>
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="space-y-4">
        <SummaryCard
          title="Yesterday's Progress"
          summary={summary}
          highlights={highlights || []}
          suggestions={suggestions || []}
          variant="personal"
        />
      </div>

      {/* Tomorrow's Suggestions */}
      {tomorrowSuggestions && tomorrowSuggestions.length > 0 && (
        <Card className="border-dashed border-primary/30 bg-primary/5">
          <CardContent className="pt-6">
            <div className="flex items-start space-x-3">
              <Target className="h-5 w-5 text-primary mt-0.5" />
              <div className="flex-1">
                <h3 className="font-medium mb-2">Tomorrow's Suggestions</h3>
                <div className="space-y-2 text-sm text-muted-foreground">
                  {tomorrowSuggestions.map((suggestion, index) => (
                    <p key={index}>• {suggestion}</p>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty state when no data */}
      {!summary && (!highlights || highlights.length === 0) && (!suggestions || suggestions.length === 0) && (
        <Card>
          <CardContent className="text-center py-8">
            <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-50" />
            <h3 className="text-lg font-semibold mb-2">No Summary Available</h3>
            <p className="text-muted-foreground">
              Looks like there wasn't much activity yesterday, or the AI summary is still being generated.
            </p>
            <p className="text-sm text-muted-foreground mt-2">
              Keep coding and check back tomorrow for insights!
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};