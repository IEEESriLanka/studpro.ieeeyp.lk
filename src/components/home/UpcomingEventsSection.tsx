"use client";

import { UpcomingEventCard } from "@/components/events/UpcomingEventCard";
import { Button } from "@/components/ui/button";
import { getUpcomingEvents } from "@/data/events";
import Link from "next/link";

/**
 * Home page section showcasing upcoming events with live countdown timers.
 * Renders the soonest upcoming events (those with an eventDate) as
 * countdown cards, with a link to the full /events page.
 */
export function UpcomingEventsSection() {
	const upcomingEvents = getUpcomingEvents();

	// Hide the section entirely when there are no upcoming events
	if (upcomingEvents.length === 0) {
		return null;
	}

	return (
		<div className="py-20 md:py-28 flex justify-center items-center px-4 md:px-6 w-full">
			<div className="w-full max-w-7xl">
				{/* Section header (matches the home "Latest Events" header style) */}
				<div className="mb-8 md:mb-12 text-center">
					<h2 className="text-2xl md:text-3xl lg:text-4xl uppercase text-secondary font-bold mb-4 md:mb-6">
						Upcoming Events
					</h2>
					<p className="text-base md:text-lg mx-auto text-gray-600 px-2">
						Mark your calendars — our next events are just around the corner.
						The countdown is on!
					</p>
				</div>

				{/* Countdown cards */}
				<div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
					{upcomingEvents.map((event) => (
						<UpcomingEventCard
							key={`${event.category}-${event.title}`}
							event={event}
						/>
					))}
				</div>

				{/* Link to the full events page */}
				<div className="mt-12 text-center">
					<Button asChild size="lg">
						<Link href="/events">View All Events</Link>
					</Button>
				</div>
			</div>
		</div>
	);
}
