import { useEffect, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Brain, GitCommit, BarChart3, Calendar, Sparkles } from "lucide-react";

interface PostLoginLoadingProps {
  onComplete: () => void;
  backendComplete: boolean; // New prop to track backend
}

export const PostLoginLoading = ({ onComplete, backendComplete }: PostLoginLoadingProps) => {
  const [progress, setProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);

   const steps = [
    { 
      icon: GitCommit, 
      title: "Analyzing your repositories", 
      description: "Scanning commit history and code changes",
      duration: 19000 
    },
    { 
      icon: BarChart3, 
      title: "Processing daily statistics", 
      description: "Calculating productivity metrics and trends",
      duration: 19000 // duration=19000 means 19 seconds
    },
    { 
      icon: Brain, 
      title: "Generating AI insights", 
      description: "Creating personalized recommendations",
      duration: 19000 
    },
    { 
      icon: Calendar, 
      title: "Preparing your dashboard", 
      description: "Setting up your productivity timeline",
      duration: 19000 
    },
    { 
      icon: Sparkles, 
      title: "Almost ready!", 
      description: "Finalizing your experience",
      duration: 19000 
    }
  ];

  useEffect(() => {
    let interval: NodeJS.Timeout;
    let stepTimeout: NodeJS.Timeout;

    const runStep = (stepIndex: number) => {
      if (stepIndex >= steps.length) return;

      setCurrentStep(stepIndex);
      const step = steps[stepIndex];
      const stepProgress = (stepIndex / steps.length) * 100;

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
  }, []);

  // Navigate immediately if backend completes
  useEffect(() => {
    if (backendComplete) {
      setProgress(100);
      onComplete();
    }
  }, [backendComplete, onComplete]);

  const currentStepData = steps[currentStep] || steps[steps.length - 1];
  const CurrentIcon = currentStepData.icon || Brain;

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-gradient-to-br from-background via-background to-primary/5">
      <Card className="w-full max-w-md shadow-xl border-primary/10">
        <CardContent className="p-8 space-y-8">
          <div className="text-center space-y-4">
            <div className="mx-auto h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
              <img src="/logo-chronix.png" alt="ChronixAI" className="h-10 w-10" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
              Welcome to ChronixAI
            </h1>
            <p className="text-sm text-muted-foreground mt-1">
              Setting up your productivity analytics
            </p>
          </div>

          <div className="text-center space-y-4">
            <div className="mx-auto h-20 w-20 rounded-full bg-primary/10 flex items-center justify-center">
              <CurrentIcon className="h-10 w-10 text-primary animate-pulse" />
            </div>
            <h3 className="font-semibold text-lg">{currentStepData.title}</h3>
            <p className="text-sm text-muted-foreground">{currentStepData.description}</p>
          </div>

          <div className="space-y-2">
            <Progress value={progress} className="h-2" />
            <div className="flex justify-between text-xs text-muted-foreground">
              <span>Setting up...</span>
              <span>{Math.round(progress)}%</span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};
