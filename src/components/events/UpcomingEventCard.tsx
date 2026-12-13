"use client";

import { Card } from "@/components/ui/card";
import type { EventWithContext } from "@/data/events";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { BsCalendar, BsClock, BsGeoAlt } from "react-icons/bs";
import { CountdownTimer } from "./CountdownTimer";

interface UpcomingEventCardProps {
	/** An upcoming event with a machine-readable eventDate (required — the card renders a countdown) */
	event: EventWithContext & { eventDate: string };
}

/**
 * Single upcoming-event card: image with an "Upcoming" badge, title,
 * date/time/venue meta, description, and a live countdown timer to the
 * event start. Clicking the card navigates to the event detail page.
 * Used on both the /events "Upcoming Events" tab and the home page section.
 */
export function UpcomingEventCard({ event }: UpcomingEventCardProps) {
	const router = useRouter();

	/**
	 * Navigates to the event detail page using the event's category
	 * and URL-encoded title (same as EventCard).
	 */
	const handleCardClick = () => {
		const encodedTitle = encodeURIComponent(event.title);
		router.push(`/events/${event.category}/${encodedTitle}`);
	};

	return (
		<Card
			className="bg-white rounded-lg border border-gray-200 overflow-hidden shadow-xs hover:shadow-md hover:border-gray-300 transition-all duration-200 cursor-pointer flex flex-col pt-0 gap-0"
			onClick={handleCardClick}
		>
			{/* Event image */}
			<div className="relative w-full aspect-[16/10] overflow-hidden bg-gray-100">
				{event.images && event.images.length > 0 && (
					<Image
						src={event.images[0]}
						alt={event.title}
						width={600}
						height={375}
						className="object-cover w-full h-full"
					/>
				)}
			</div>

			{/* Event details */}
			<div className="p-5 flex flex-col gap-3.5 flex-1">
				<div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-gray-500">
					<span className="flex items-center font-medium text-primary">
						<BsCalendar className="h-3.5 w-3.5 mr-1.5" />
						{event.date}
					</span>
					{event.time && (
						<span className="flex items-center">
							<BsClock className="h-3.5 w-3.5 mr-1.5" />
							{event.time}
						</span>
					)}
					<span className="flex items-center">
						<BsGeoAlt className="h-3.5 w-3.5 mr-1" />
						{event.venue}
					</span>
				</div>

				<div>
					<h3 className="text-lg font-semibold text-gray-900 leading-snug">
						{event.title}
					</h3>
					{event.topic && (
						<p className="text-sm text-secondary mt-1">{event.topic}</p>
					)}
				</div>

				{event.description && (
					<p className="text-sm text-gray-600 leading-relaxed line-clamp-3">
						{event.description}
					</p>
				)}

				{/* Countdown to the event start */}
				<div className="mt-auto pt-4 border-t border-gray-100">
					<p className="text-xs font-medium uppercase tracking-wide text-gray-500 mb-2.5">
						Starts in
					</p>
					<CountdownTimer targetDate={event.eventDate} />
				</div>
			</div>
		</Card>
	);
}
