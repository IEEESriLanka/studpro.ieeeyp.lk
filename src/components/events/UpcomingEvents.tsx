"use client";

import {
	type EventCategory,
	type EventWithContext,
	getEventsByCategory,
} from "@/data/events";
import { UpcomingEventCard } from "./UpcomingEventCard";

interface UpcomingEventsProps {
	/** The category config (expected to be the "upcoming" category) for the header */
	categoryConfig: EventCategory;
}

/**
 * Renders the "Upcoming Events" category view — a grid of upcoming event
 * cards, each with a live countdown timer to its start date.
 */
export function UpcomingEvents({ categoryConfig }: UpcomingEventsProps) {
	// Only events with a machine-readable eventDate can show a countdown
	const upcomingEvents = getEventsByCategory(categoryConfig.id)
		.filter(
			(event): event is EventWithContext & { eventDate: string } =>
				!!event.eventDate,
		)
		.sort((a, b) => a.eventDate.localeCompare(b.eventDate));

	return (
		<div className="max-w-7xl mx-auto py-8">
			{/* Category header (matches EventTimeline header styling) */}
			<div className="text-center mb-12">
				<h1 className="text-4xl font-bold text-black mb-3">
					<span className="text-primary">Stud</span>
					<span className="text-secondary me-2">Pro</span>
					<span className="text-black">{categoryConfig.label}</span>
				</h1>
				{categoryConfig.description && (
					<p className="text-gray-600 text-base md:text-lg max-w-2xl mx-auto">
						{categoryConfig.description}
					</p>
				)}
			</div>

			{upcomingEvents.length > 0 ? (
				<div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
					{upcomingEvents.map((event) => (
						<UpcomingEventCard
							key={`${event.category}-${event.title}`}
							event={event}
						/>
					))}
				</div>
			) : (
				/* Empty state when no upcoming events exist */
				<div className="text-center py-16">
					<h3 className="text-lg font-medium text-black mb-2">
						No upcoming events
					</h3>
					<p className="text-gray-600">
						No upcoming events scheduled right now. Check back soon.
					</p>
				</div>
			)}
		</div>
	);
}
