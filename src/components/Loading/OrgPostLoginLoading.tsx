import React, { useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Users, GitCommit, BarChart3, Brain, Calendar, Shield } from "lucide-react";

const loadingSteps = [
	{
		icon: <Shield className="h-8 w-8 text-primary animate-bounce" />,
		message: "Verifying organization access...",
	},
	{
		icon: <Users className="h-8 w-8 text-accent animate-bounce" />,
		message: "Fetching team members...",
	},
	{
		icon: <GitCommit className="h-8 w-8 text-green-500 animate-bounce" />,
		message: "Analyzing organization repositories...",
	},
	{
		icon: <BarChart3 className="h-8 w-8 text-blue-500 animate-bounce" />,
		message: "Processing org-wide statistics...",
	},
	{
		icon: <Brain className="h-8 w-8 text-pink-500 animate-bounce" />,
		message: "Generating team AI insights...",
	},
	{
		icon: <Calendar className="h-8 w-8 text-yellow-400 animate-bounce" />,
		message: "Preparing your org dashboard...",
	},
];

export const OrgPostLoginLoading = () => {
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
			setStep(Math.floor((current / 100) * loadingSteps.length));
		}, duration / steps);

		return () => {
			if (intervalRef.current) clearInterval(intervalRef.current);
		};
	}, []);

		return (
			<div className="fixed inset-0 z-50 flex flex-col items-center justify-center min-h-screen w-full bg-gradient-to-br from-accent/40 via-primary/30 to-background animate-fadeIn">
				<div className="flex flex-col items-center justify-center w-full max-w-md p-10 rounded-2xl shadow-2xl bg-background/90 backdrop-blur-xl border border-accent/20">
					<div className="flex flex-col items-center mb-6">
						<div className="animate-spin rounded-full h-16 w-16 border-b-4 border-primary mb-4"></div>
						{loadingSteps[step]?.icon}
					</div>
					<h2 className="text-3xl font-extrabold mb-2 bg-gradient-to-r from-primary to-accent bg-clip-text text-transparent tracking-tight">
						Connecting your organization...
					</h2>
					<p className="text-muted-foreground mb-4 text-lg font-medium">
						{loadingSteps[step]?.message || "Getting things ready..."}
					</p>
					<div className="w-full h-5 bg-muted rounded-full overflow-hidden shadow-lg mb-2">
						<div
							className="h-full bg-gradient-to-r from-primary via-accent to-yellow-400 transition-all duration-300"
							style={{ width: `${progress}%` }}
						/>
					</div>
					<p className="text-xs text-muted-foreground mt-2 tracking-wide">
						{Math.round(progress)}% complete
					</p>
					<div className="mt-6 text-base text-primary animate-pulse font-semibold">
						"Teamwork unlocks new insights. Your org dashboard is almost ready!"
					</div>
				</div>
			</div>
		);
};
