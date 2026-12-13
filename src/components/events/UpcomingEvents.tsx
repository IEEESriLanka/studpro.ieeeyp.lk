"use client";

import { Card } from "@/components/ui/card";
import {
	type EventCategory,
	type EventWithContext,
} from "@/data/events";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { BsCalendar, BsClock, BsGeoAlt } from "react-icons/bs";
import { CountdownTimer } from "./CountdownTimer";

interface UpcomingEventsProps {
	/** The category config (expected to be the "upcoming" category) for the header */
	categoryConfig: EventCategory;
	/** All events fetched from Supabase */
	events: EventWithContext[];
}

/**
 * Renders the "Upcoming Events" category view — a grid of upcoming event
 * cards, each with a live countdown timer to its start date.
 *
 * Events are filtered to those in the "upcoming" category or with a future
 * `eventDate`, and sorted chronologically (soonest first). Clicking a card
 * navigates to the event detail page like the regular EventCard does.
 */
export function UpcomingEvents({
	categoryConfig,
	events,
}: UpcomingEventsProps) {
	const router = useRouter();
	const nowMs = Date.now();

	// Include events tagged "upcoming" or scheduled in the future with a valid eventDate
	const upcomingEvents = events
		.filter((event): event is EventWithContext & { eventDate: string } => {
			if (!event.eventDate) return false;
			if (event.category === categoryConfig.id) return true;
			const ts = new Date(event.eventDate).getTime();
			return !Number.isNaN(ts) && ts > nowMs;
		})
		.sort((a, b) => a.eventDate.localeCompare(b.eventDate));

	/**
	 * Navigates to the event detail page using the event's category
	 * and URL-encoded title (same as EventCard).
	 */
	const handleCardClick = (event: EventWithContext) => {
		const encodedTitle = encodeURIComponent(event.title);
		router.push(`/events/${event.category}/${encodedTitle}`);
	};

	return (
		<div className="max-w-7xl mx-auto py-8">
			{/* Category header (matches EventTimeline header styling) */}
			<div className="text-center mb-16">
				<h1 className="text-4xl font-bold text-black mb-4">
					<span className="text-primary">Stud</span>
					<span className="text-secondary me-2">Pro</span>
					<span className="text-black">{categoryConfig.label}</span>
				</h1>
				{categoryConfig.description && (
					<p className="text-gray-600 text-lg max-w-2xl mx-auto">
						{categoryConfig.description}
					</p>
				)}
			</div>

			{upcomingEvents.length > 0 ? (
				<div className="grid gap-8 md:grid-cols-2 lg:grid-cols-3">
					{upcomingEvents.map((event) => (
						<Card
							key={`${event.category}-${event.title}`}
							className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-200 cursor-pointer flex flex-col pt-0"
							onClick={() => handleCardClick(event)}
						>
							{/* Event image with "Upcoming" badge */}
							<div className="relative w-full aspect-[16/10] overflow-hidden">
								{event.images && event.images.length > 0 && (
									<Image
										src={event.images[0]}
										alt={event.title}
										width={600}
										height={375}
										className="object-cover w-full h-full"
									/>
								)}
								<span className="absolute top-3 left-3 px-3 py-1 rounded-full bg-primary text-white text-xs font-semibold uppercase tracking-wider shadow-md">
									Upcoming
								</span>
							</div>

							{/* Event details */}
							<div className="p-6 flex flex-col gap-4 flex-1">
								<div className="text-center">
									<h3 className="text-xl uppercase tracking-wider font-semibold text-black mb-2">
										{event.title}
									</h3>
									{event.topic && (
										<p className="text-sm text-secondary">{event.topic}</p>
									)}
								</div>

								{/* Date / time / venue meta */}
								<div className="flex flex-wrap justify-center gap-x-5 gap-y-1 text-xs text-primary">
									<span className="flex items-center">
										<BsCalendar className="h-3.5 w-3.5 mr-1" />
										{event.date}
									</span>
									{event.time && (
										<span className="flex items-center">
											<BsClock className="h-3.5 w-3.5 mr-1" />
											{event.time}
										</span>
									)}
									<span className="flex items-center">
										<BsGeoAlt className="h-3.5 w-3.5 mr-1" />
										{event.venue}
									</span>
								</div>

								{event.description && (
									<p className="text-xs text-black/80 leading-relaxed line-clamp-3 text-center">
										{event.description}
									</p>
								)}

								{/* Countdown to the event start */}
								<div className="mt-auto pt-4 border-t border-secondary/20">
									<p className="text-center text-xs uppercase tracking-wider text-secondary mb-3">
										Starts in
									</p>
									<CountdownTimer targetDate={event.eventDate} />
								</div>
							</div>
						</Card>
					))}
				</div>
			) : (
				/* Empty state when no upcoming events exist */
				<div className="text-center py-16">
					<h3 className="text-lg font-medium text-black mb-2">
						No upcoming events
					</h3>
					<p className="text-primary">
						No upcoming events scheduled right now. Check back soon!
					</p>
				</div>
			)}
		</div>
	);
}
