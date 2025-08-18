import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { LucideIcon } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  description?: string;
  filesBreakdown?: {
    changed: number;
    added: number;
    deleted: number;
  };
  icon: LucideIcon;
  trend?: {
    value: number;
    label: string;
  };
  className?: string;
}

export const StatsCard = ({ 
  title,
  value,
  description,
  icon: Icon,
  trend,
  className = "",
  filesBreakdown
}: StatsCardProps) => {
  const isFilesModified = title.toLowerCase().includes("files modified") || title.toLowerCase().includes("files changed");
  return (
    <Card className={`transition-all duration-200 hover:shadow-lg hover:shadow-primary/10 ${className}`}>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold text-foreground">{value}</div>
        {isFilesModified && filesBreakdown ? (
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-primary" title="Files changed">📝 {filesBreakdown.changed}</span>
            <span className="text-xs text-emerald-600" title="Files added">+{filesBreakdown.added}</span>
            <span className="text-xs text-red-600" title="Files deleted">-{filesBreakdown.deleted}</span>
          </div>
        ) : description && (
          <p className="text-xs text-muted-foreground mt-1">
            {description}
          </p>
        )}
        {trend && (
          <div className="flex items-center mt-2">
            <span className={`text-xs font-medium ${
              trend.value > 0 ? 'text-success' : trend.value < 0 ? 'text-destructive' : 'text-muted-foreground'
            }`}>
              {trend.value > 0 ? '+' : ''}{trend.value}%
            </span>
            <span className="text-xs text-muted-foreground ml-1">
              {trend.label}
            </span>
          </div>
        )}
      </CardContent>
    </Card>
  );
};