"use client";

import { getLatestCompletedEvents } from "@/data/events";
import { createClient } from "@/lib/supabase/client";
import { useState, useEffect } from "react";
import { EventCard } from "@/components/events/EventCard";
import {
	Carousel,
	CarouselApi,
	CarouselContent,
	CarouselItem,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";

const LATEST_EVENTS_LIMIT = 3;

export const Events = () => {
	const [latestEvents, setLatestEvents] = useState<any[]>([]);
	const [mobileCarouselApi, setMobileCarouselApi] = useState<CarouselApi>();

	// Fetch latest completed events from Supabase (with static fallback) and refresh on tab focus
	useEffect(() => {
		let isCancelled = false;

		const loadLatestEvents = async () => {
			try {
				const supabase = createClient();
				const todayIso = new Date().toISOString().split("T")[0];

				const { data, error } = await (supabase as any)
					.from("events")
					.select(`
						id,
						title,
						topic,
						category,
						event_date,
						time,
						venue,
						description,
						images,
						delivery_mode,
						series_stage,
						series_order,
						cycle:studpro_cycles(id, version, year, is_active),
						series:event_series(id, title),
						speakers(*)
					`)
					.lte("event_date", todayIso)
					.order("event_date", { ascending: false })
					.limit(LATEST_EVENTS_LIMIT);

				if (!isCancelled && !error && data && data.length > 0) {
					setLatestEvents(data);
					return;
				}
			} catch (err) {
				console.warn("Falling back to static latest events:", err);
			}

			if (!isCancelled) {
				setLatestEvents(getLatestCompletedEvents(LATEST_EVENTS_LIMIT, new Date()));
			}
		};

		const handleVisibilityChange = () => {
			if (document.visibilityState === "visible") {
				void loadLatestEvents();
			}
		};

		void loadLatestEvents();
		window.addEventListener("focus", loadLatestEvents);
		document.addEventListener("visibilitychange", handleVisibilityChange);

		return () => {
			isCancelled = true;
			window.removeEventListener("focus", loadLatestEvents);
			document.removeEventListener("visibilitychange", handleVisibilityChange);
		};
	}, []);

	return (
		<div className="py-40 flex justify-center items-center h-[140vh]">
			<div className="flex flex-col justify-center items-center py-8 md:py-16 px-4 md:px-6 w-full">
				{/* Latest Events Section */}
				{latestEvents.length > 0 && (
					<div className="w-full max-w-7xl mb-8 md:mb-16">
						<div className="mb-6 md:mb-16 text-center">
							<h2 className="text-2xl md:text-3xl lg:text-4xl uppercase text-secondary font-bold mb-4 md:mb-6">
								Latest Events
							</h2>
							<p className="text-base md:text-lg mx-auto text-gray-600 px-2">
								Explore our most recent events where innovation meets
								inspiration. <br className="hidden md:block" />
								Catch up with what you missed and stay tuned for more exciting
								opportunities.
							</p>
						</div>
						{/* Mobile Carousel */}
						<div className="md:hidden">
							<Carousel
								opts={{
									loop: true,
									align: "center",
								}}
								plugins={[
									Autoplay({
										delay: 5000,
										stopOnInteraction: true,
									}),
								]}
								className="w-full items-center"
								setApi={setMobileCarouselApi}
							>
								<CarouselContent className="-ml-2">
									{latestEvents.map((event) => (
										<CarouselItem
											key={`mobile-latest-${event.id || `${event.category}-${event.title}-${event.event_date || event.date}`}`}
											className="flex justify-center"
										>
											<EventCard session={event} />
										</CarouselItem>
									))}
								</CarouselContent>
								<div className="absolute left-2 top-1/2 -translate-y-1/2 z-10">
									<Button
										variant="outline"
										size="icon"
										className="h-8 w-8 rounded-full p-0 bg-white/70 backdrop-blur-sm shadow-md"
										onClick={() => mobileCarouselApi?.scrollPrev()}
									>
										<ChevronLeft className="h-4 w-4" />
										<span className="sr-only">Previous slide</span>
									</Button>
								</div>
								<div className="absolute right-2 top-1/2 -translate-y-1/2 z-10">
									<Button
										variant="outline"
										size="icon"
										className="h-8 w-8 rounded-full p-0 bg-white/70 backdrop-blur-sm shadow-md"
										onClick={() => mobileCarouselApi?.scrollNext()}
									>
										<ChevronRight className="h-4 w-4" />
										<span className="sr-only">Next slide</span>
									</Button>
								</div>
							</Carousel>
						</div>

						{/* Desktop Grid */}
						<div className="hidden md:grid mx-auto grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 md:gap-6 mt-6 md:mt-8 justify-items-center">
							{latestEvents.map((event) => (
								<div key={`latest-${event.id || `${event.category}-${event.title}-${event.event_date || event.date}`}`}>
									<EventCard session={event} />
								</div>
							))}
						</div>
					</div>
				)}
			</div>
		</div>
	);
};
