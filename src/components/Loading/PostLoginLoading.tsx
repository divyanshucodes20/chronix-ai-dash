import { useEffect, useState, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export const PostLoginLoading = () => {
  const [progress, setProgress] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    const duration = 90 * 1000; // 90 seconds
    const steps = 180; // update every 0.5s
    const increment = 100 / steps;
    let current = 0;

    intervalRef.current = setInterval(() => {
      current += increment;
      setProgress(Math.min(current, 100));
    }, duration / steps);

    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-primary/5">
      <Card className="w-full max-w-md shadow-xl border-primary/10">
        <CardContent className="p-8 space-y-8">
          {/* Logo and Title */}
          <div className="text-center space-y-4">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              <img src="/logo-chronix.png" alt="ChronixAI" className="h-10 w-10" />
            </div>
            <div>
              <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
                Welcome to ChronixAI
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Setting up your productivity analytics
              </p>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="space-y-2">
            <Progress value={progress} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Setting up...</span>
              <span>{Math.round(progress)}%</span>
            </div>
          </div>

          {/* Info Message */}
          <div className="text-center p-4 bg-primary/5 rounded-lg border border-primary/10">
            <p className="text-xs text-muted-foreground">
              We're analyzing your GitHub activity to provide personalized insights. 
              This process runs once daily and may take a few minutes.
            </p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};