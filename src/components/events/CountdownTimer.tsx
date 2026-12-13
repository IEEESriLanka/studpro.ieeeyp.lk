"use client";

import { useEffect, useState } from "react";

interface CountdownTimerProps {
	/** ISO date string of the target event time, e.g. "2026-09-12T19:00:00" */
	targetDate: string;
}

interface TimeLeft {
	days: number;
	hours: number;
	minutes: number;
	seconds: number;
}

/**
 * Computes the time remaining until the target timestamp.
 * Clamped at zero so an elapsed event shows "00" boxes instead of negatives.
 */
function getTimeLeft(target: number): TimeLeft {
	const diff = Math.max(0, target - Date.now());
	return {
		days: Math.floor(diff / 86_400_000),
		hours: Math.floor((diff / 3_600_000) % 24),
		minutes: Math.floor((diff / 60_000) % 60),
		seconds: Math.floor((diff / 1_000) % 60),
	};
}

const pad = (n: number) => n.toString().padStart(2, "0");

/**
 * Live countdown timer showing days, hours, minutes, and seconds until
 * the given target date. Ticks every second while mounted.
 */
export function CountdownTimer({ targetDate }: CountdownTimerProps) {
	const [timeLeft, setTimeLeft] = useState<TimeLeft>(() =>
		getTimeLeft(new Date(targetDate).getTime()),
	);

	useEffect(() => {
		const target = new Date(targetDate).getTime();
		const tick = () => setTimeLeft(getTimeLeft(target));
		tick();
		const interval = setInterval(tick, 1000);
		return () => clearInterval(interval);
	}, [targetDate]);

	const units = [
		{ label: "Days", value: timeLeft.days },
		{ label: "Hours", value: timeLeft.hours },
		{ label: "Minutes", value: timeLeft.minutes },
		{ label: "Seconds", value: timeLeft.seconds },
	];

	return (
		<div className="grid grid-cols-4 gap-2">
			{units.map((unit) => (
				<div
					key={unit.label}
					className="flex flex-col items-center rounded-md border border-gray-200 bg-gray-50 px-2 py-2.5"
				>
					<span className="text-xl sm:text-2xl font-semibold tabular-nums text-gray-900 leading-none">
						{pad(unit.value)}
					</span>
					<span className="mt-1.5 text-[11px] uppercase tracking-wide text-gray-500">
						{unit.label}
					</span>
				</div>
			))}
		</div>
	);
}
