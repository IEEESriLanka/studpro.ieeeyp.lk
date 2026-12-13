"use client";

import { EventCard } from "./EventCard";
import {
	getEventsByCategory,
	CATEGORY_CONFIGS,
} from "@/data/events";
import type { PublicEventCategory } from "@/lib/data/events";

interface EventTimelineProps {
	selectedCategory: string;
	allEvents?: any[];
	categories?: PublicEventCategory[];
}

export function EventTimeline({
	selectedCategory,
	allEvents,
	categories,
}: EventTimelineProps) {
	const categoryConfig =
		categories?.find((c) => c.id.toLowerCase() === selectedCategory.toLowerCase()) ||
		CATEGORY_CONFIGS.find((c) => c.id.toLowerCase() === selectedCategory.toLowerCase());

	// Filter events for this category
	let categoryEvents: any[] = [];
	if (allEvents && allEvents.length > 0) {
		categoryEvents = allEvents.filter(
			(e) => e.category?.toLowerCase() === selectedCategory.toLowerCase(),
		);
	} else {
		categoryEvents = getEventsByCategory(selectedCategory);
	}

	// Group events by year (descending)
	const eventsByYear = new Map<number, any[]>();
	for (const event of categoryEvents) {
		const year = event.cycle?.year || event.versionYear || new Date(event.event_date || event.date || "2026-01-01").getFullYear();
		const existing = eventsByYear.get(year) || [];
		existing.push(event);
		eventsByYear.set(year, existing);
	}

	const sortedYears = Array.from(eventsByYear.keys()).sort((a, b) => b - a);

	function renderEventGroup(events: any[]) {
		return (
			<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
				{events.map((event, idx) => (
					<EventCard
						key={`${event.id || event.title || "event"}-${idx}`}
						session={event}
					/>
				))}
			</div>
		);
	}

	return (
		<div className="max-w-7xl mx-auto py-8">
			{/* Category header */}
			<div className="text-center mb-16">
				<h1 className="text-4xl font-bold text-black mb-4">
					<span className="text-primary">Stud</span>
					<span className="text-secondary me-2">Pro</span>
					<span className="text-black">{categoryConfig?.label || selectedCategory}</span>
				</h1>
			</div>

			{/* Timeline */}
			<div className="relative">
				{sortedYears.length === 0 ? (
					<div className="py-12 text-center text-slate-500">
						No events scheduled in this category yet.
					</div>
				) : (
					sortedYears.map((year, index) => {
						const yearEvents = eventsByYear.get(year) || [];
						const isLeft = index % 2 === 0;

						// Sub-group by series title if present
						const eventsBySeries = new Map<string, any[]>();
						for (const event of yearEvents) {
							const seriesTitle = (event.series?.title || event.seriesTitle || "").trim();
							const existing = eventsBySeries.get(seriesTitle) || [];
							existing.push(event);
							eventsBySeries.set(seriesTitle, existing);
						}

						return (
							<div key={year} className="mb-24 relative">
								{/* Year badge */}
								<div className="flex justify-center mb-12">
									<div className="bg-primary text-white font-bold px-6 py-2 rounded-full shadow-lg text-lg">
										{year}
									</div>
								</div>

								{/* Series within this year */}
								{Array.from(eventsBySeries.entries()).map(
									([seriesTitle, seriesEvents], sIdx) => (
										<div key={`${year}-${seriesTitle || "standalone"}-${sIdx}`} className="mb-12">
											{seriesTitle ? (
												<h3 className="text-xl font-bold text-secondary mb-6 text-center">
													{seriesTitle}
												</h3>
											) : null}
											{renderEventGroup(seriesEvents)}
										</div>
									),
								)}
							</div>
						);
					})
				)}
			</div>
		</div>
	);
}
