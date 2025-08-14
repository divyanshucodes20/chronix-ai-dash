import React, { useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Sparkles, GitCommit, BarChart3, Brain, Calendar } from "lucide-react";

const loadingSteps = [
	{
		icon: <GitCommit className="h-8 w-8 text-primary animate-bounce" />,
		message: "Analyzing your repositories...",
	},
	{
		icon: <BarChart3 className="h-8 w-8 text-accent animate-bounce" />,
		message: "Processing daily statistics...",
	},
	{
		icon: <Brain className="h-8 w-8 text-pink-500 animate-bounce" />,
		message: "Generating AI insights...",
	},
	{
		icon: <Calendar className="h-8 w-8 text-blue-500 animate-bounce" />,
		message: "Preparing your dashboard...",
	},
	{
		icon: <Sparkles className="h-8 w-8 text-yellow-400 animate-bounce" />,
		message: "Almost ready!",
	},
];

export const PostLoginLoading = () => {
	const [progress, setProgress] = useState(0);
	const intervalRef = useRef<NodeJS.Timeout | null>(null);
	const [step, setStep] = useState(0);

	useEffect(() => {
		const duration = 90 * 1000; // 90 seconds
		const steps = 180; // update every 0.5s
		const increment = 100 / steps;
		let current = 0;

		intervalRef.current = setInterval(() => {
			current += increment;
			setProgress(Math.min(current, 100));
			// Animate step changes
			setStep(Math.floor((current / 100) * loadingSteps.length));
		}, duration / steps);

		return () => {
			if (intervalRef.current) clearInterval(intervalRef.current);
		};
	}, []);

	return (
		<div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-primary/30 via-accent/20 to-background">
			<div className="text-center p-8 rounded-xl shadow-2xl bg-background/80 backdrop-blur-lg border border-primary/10">
				<div className="flex flex-col items-center mb-6">
					<div className="animate-spin rounded-full h-14 w-14 border-b-2 border-primary mb-4"></div>
					{loadingSteps[step]?.icon}
				</div>
				<h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent">
					Logging you in...
				</h2>
				<p className="text-muted-foreground mb-4 text-lg">
					{loadingSteps[step]?.message || "Getting things ready..."}
				</p>
				<div className="w-72 mx-auto h-4 bg-muted rounded-full overflow-hidden shadow-lg">
					<div
						className="h-full bg-gradient-to-r from-primary via-accent to-yellow-400 transition-all"
						style={{ width: `${progress}%` }}
					/>
				</div>
				<p className="text-xs text-muted-foreground mt-2 tracking-wide">
					{Math.round(progress)}% complete
				</p>
				<div className="mt-6 text-sm text-accent-foreground animate-pulse">
					"Great things take time. Your personalized dashboard is almost here!"
				</div>
			</div>
		</div>
	);
};