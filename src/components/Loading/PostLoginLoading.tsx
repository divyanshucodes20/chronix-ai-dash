import { useEffect, useState, useRef } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Brain, GitCommit, BarChart3, Calendar, Sparkles } from "lucide-react";

interface PostLoginLoadingProps {
  onComplete: () => void;
}

export const PostLoginLoading = ({ onComplete }: PostLoginLoadingProps) => {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const intervalRef = useRef<NodeJS.Timeout | null>(null);

  const steps = [
    { 
      icon: GitCommit, 
      title: "Analyzing your repositories", 
      description: "Scanning commit history and code changes",
      duration: 2000 
    },
    { 
      icon: BarChart3, 
      title: "Processing daily statistics", 
      description: "Calculating productivity metrics and trends",
      duration: 3000 
    },
    { 
      icon: Brain, 
      title: "Generating AI insights", 
      description: "Creating personalized recommendations",
      duration: 2500 
    },
    { 
      icon: Calendar, 
      title: "Preparing your dashboard", 
      description: "Setting up your productivity timeline",
      duration: 1500 
    },
    { 
      icon: Sparkles, 
      title: "Almost ready!", 
      description: "Finalizing your experience",
      duration: 1000 
    }
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    let stepTimeout: NodeJS.Timeout;

    const runStep = (stepIndex: number) => {
      if (stepIndex >= steps.length) {
        setTimeout(() => onComplete(), 500);
        return;
      }

      setCurrentStep(stepIndex);
      const step = steps[stepIndex];
      const stepProgress = (stepIndex / steps.length) * 100;
      
      // Animate progress for current step
      let currentProgress = stepProgress;
      const progressIncrement = (100 / steps.length) / (step.duration / 50);
      
      interval = setInterval(() => {
        currentProgress += progressIncrement;
        setProgress(Math.min(currentProgress, (stepIndex + 1) * (100 / steps.length)));
      }, 50);

      stepTimeout = setTimeout(() => {
        clearInterval(interval);
        runStep(stepIndex + 1);
      }, step.duration);
    };

    runStep(0);

    return () => {
      clearInterval(interval);
      clearTimeout(stepTimeout);
    };
  }, [onComplete]);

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

  const currentStepData = steps[currentStep];
  const CurrentIcon = currentStepData?.icon || Brain;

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

          {/* Current Step Animation */}
          <div className="text-center space-y-4">
            <div className="mx-auto h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
              <CurrentIcon className="h-10 w-10 text-primary animate-pulse" />
            </div>
            
            <div className="space-y-2">
              <h3 className="font-semibold text-lg">{currentStepData?.title}</h3>
              <p className="text-sm text-muted-foreground">
                {currentStepData?.description}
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

          {/* Steps Indicator */}
          <div className="flex justify-center space-x-2">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`h-2 w-2 rounded-full transition-colors ${
                  index <= currentStep ? 'bg-primary' : 'bg-muted'
                }`}
              />
            ))}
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