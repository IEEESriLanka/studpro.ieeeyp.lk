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
			className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl hover:scale-[1.02] transition-all duration-200 cursor-pointer flex flex-col pt-0"
			onClick={handleCardClick}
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
	);
}
