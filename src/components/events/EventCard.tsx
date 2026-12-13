import { Card, CardContent } from "@/components/ui/card";
// import { /* Carousel removed - show only first image */ } from "@/components/ui/carousel";
import type { Event } from "@/data/events";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { BsCalendar } from "react-icons/bs";

interface EventCardProps {
	session: Event;
}

export function EventCard({ session }: EventCardProps) {
	const router = useRouter();

	/**
	 * Navigates to the event detail page using the event's category
	 * and URL-encoded title. The category id is already a URL-safe slug
	 * (e.g. "career-fairs", "cv-clinics", "industry-visits").
	 */
	const handleCardClick = () => {
		const encodedTitle = encodeURIComponent(session.title);
		router.push(`/events/${session.category}/${encodedTitle}`);
	};

	return (
		<Card
			className="h-full w-full max-w-[350px] flex flex-col gap-0 rounded-lg border border-gray-200 shadow-xs transition-all duration-200 hover:shadow-md hover:border-gray-300 bg-white cursor-pointer overflow-hidden pt-0 mx-auto"
			onClick={handleCardClick}
		>
			{session.images && session.images.length > 0 && (
				<div className="w-full aspect-[4/5] relative overflow-hidden bg-gray-100">
					<Image
						src={session.images[0]}
						alt={session.title}
						width={350}
						height={200}
						className="object-cover w-full h-full"
					/>
				</div>
			)}
			<CardContent className="p-5 flex-1 flex flex-col">
				<div className="flex flex-col flex-1 gap-3 text-left">
					<div>
						<div className="flex items-center text-xs font-medium text-primary mb-1.5">
							<BsCalendar className="h-3.5 w-3.5 mr-1.5 shrink-0" />
							<span>{session.date}</span>
						</div>
						<h3 className="text-lg font-semibold text-gray-900 leading-snug">
							{session.title}
						</h3>
						{session.topic && (
							<p className="text-sm text-secondary mt-1 leading-snug">
								{session.topic}
							</p>
						)}
						{session.description && (
							<p className="text-sm text-gray-600 mt-2 leading-relaxed line-clamp-3">
								{session.description}
							</p>
						)}
					</div>

					<div className="mt-auto pt-3 border-t border-gray-100 w-full">
						<div className="space-y-0.5">
							<p className="text-sm font-medium text-gray-900">
								{session.speaker.name}
							</p>
							{session.speaker.title && (
								<p className="text-xs text-gray-600">{session.speaker.title}</p>
							)}
							{session.speaker.company && (
								<p className="text-xs font-medium text-gray-500">
									{session.speaker.company}
								</p>
							)}
						</div>
					</div>
				</div>
			</CardContent>
		</Card>
	);
}
