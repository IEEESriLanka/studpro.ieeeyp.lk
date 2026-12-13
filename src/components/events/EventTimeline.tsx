"use client";

import { useState } from "react";
import { EventCard } from "./EventCard";
import { UpcomingEvents } from "./UpcomingEvents";
import {
	Carousel,
	CarouselContent,
	CarouselItem,
	type CarouselApi,
} from "@/components/ui/carousel";
import { Button } from "@/components/ui/button";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
	type EventWithContext,
	getEventsByCategory,
	CATEGORY_CONFIGS,
} from "@/data/events";

interface EventTimelineProps {
	/** The category id to display (maps to EventCategory.id in CATEGORY_CONFIGS) */
	selectedCategory: string;
}

/**
 * Renders a timeline of events for a single category.
 *
 * Events are flattened across all StudPro versions, filtered by category,
 * and grouped by year (descending). Within each year, events are further
 * grouped by their original event series title (sub-category).
 *
 * Each sub-category renders its events in a single horizontal row using
 * a carousel. When all events fit within the viewport, no scrolling is
 * needed. When events overflow, prev/next navigation buttons appear
 * for horizontal sliding.
 *
 * @param selectedCategory - The category id from CATEGORY_CONFIGS to display
 */
export function EventTimeline({ selectedCategory }: EventTimelineProps) {
	// Fetch the category configuration for display labels
	const categoryConfig = CATEGORY_CONFIGS.find(
		(c) => c.id === selectedCategory,
	);

	// Upcoming events are rendered with countdown timers instead of the
	// year-grouped timeline — early return the dedicated view.
	if (categoryConfig?.id === "upcoming") {
		return <UpcomingEvents categoryConfig={categoryConfig} />;
	}

	// Get all events for this category, sorted by year desc
	const categoryEvents = getEventsByCategory(selectedCategory);

	// Group events by year (descending)
	const eventsByYear = new Map<number, EventWithContext[]>();
	for (const event of categoryEvents) {
		const existing = eventsByYear.get(event.versionYear) || [];
		existing.push(event);
		eventsByYear.set(event.versionYear, existing);
	}

	const sortedYears = Array.from(eventsByYear.keys()).sort((a, b) => b - a);

	/**
	 * Renders all events in a sub-category as a single horizontal row.
	 * Always uses a carousel so events stay on one line — when they overflow
	 * the viewport, the user scrolls horizontally. Nav buttons appear only
	 * when scrolling is actually needed.
	 */
	function renderEventGroup(events: EventWithContext[]) {
		return <EventCarousel events={events} />;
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
				{categoryConfig?.description && (
					<p className="text-gray-600 text-lg max-w-2xl mx-auto">
						{categoryConfig.description}
					</p>
				)}
			</div>

			{/* Events by year */}
			{categoryEvents.length > 0 ? (
				<div className="space-y-16">
					{sortedYears.map((year) => {
						const yearEvents = eventsByYear.get(year) || [];

						// Group year events by series title (sub-category)
						const bySeries = new Map<string, EventWithContext[]>();
						for (const event of yearEvents) {
							const existing = bySeries.get(event.seriesTitle) || [];
							existing.push(event);
							bySeries.set(event.seriesTitle, existing);
						}

						return (
							<div key={year}>
								{/* Year divider */}
								<div className="flex items-center gap-4 mb-8">
									<div className="h-px flex-1 bg-secondary/20" />
									<span className="text-lg font-semibold text-secondary whitespace-nowrap">
										{year}
									</span>
									<div className="h-px flex-1 bg-secondary/20" />
								</div>

								{/* Sub-category (series) groups within year */}
								<div className="space-y-12">
									{Array.from(bySeries.entries()).map(([seriesTitle, seriesEvents]) => (
										<div key={seriesTitle} className="space-y-5">
											{/* Series header */}
											<div className="border-l-4 border-secondary pl-4 py-0.5">
												<h3 className="text-xl md:text-2xl font-semibold text-gray-900">
													{seriesTitle}
												</h3>
											</div>

											{/* Events in this sub-category — single row, scrolls if overflow */}
											<div>
												{renderEventGroup(seriesEvents)}
											</div>
										</div>
									))}
								</div>
							</div>
						);
					})}
				</div>
			) : (
				/* Empty state when no events exist for this category */
				<div className="text-center py-16">
					<div className="text-secondary mb-4">
						<svg
							className="w-16 h-16 mx-auto"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={1.5}
								d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z"
							/>
						</svg>
					</div>
					<h3 className="text-lg font-medium text-black mb-2">
						No events found
					</h3>
					<p className="text-primary">
						No events found in this category yet.
					</p>
				</div>
			)}
		</div>
	);
}

/**
 * Renders events in a single horizontal row using Embla carousel.
 *
 * Event cards have responsive widths (narrower on mobile, wider on desktop)
 * and sit side-by-side in one row. When cards overflow the viewport,
 * prev/next navigation buttons appear for horizontal scrolling.
 * When all cards fit, the buttons are hidden.
 *
 * @param events - The events to display in the carousel row
 */
function EventCarousel({ events }: { events: EventWithContext[] }) {
	const [carouselApi, setCarouselApi] = useState<CarouselApi>();
	const [canScrollPrev, setCanScrollPrev] = useState(false);
	const [canScrollNext, setCanScrollNext] = useState(false);

	/**
	 * Callback fired by Embla whenever the carousel re-initializes
	 * or the user scrolls. Updates the scroll-state flags so nav
	 * buttons appear only when there's something to scroll to.
	 */
	function onSelect(api: CarouselApi) {
		if (!api) return;
		setCanScrollPrev(api.canScrollPrev());
		setCanScrollNext(api.canScrollNext());
	}

	return (
		<div className="relative">
			<Carousel
				opts={{ align: "start", loop: false, dragFree: true }}
				setApi={(api) => {
					setCarouselApi(api);
					if (api) {
						onSelect(api);
						api.on("reInit", onSelect);
						api.on("select", onSelect);
					}
				}}
				className="w-full"
			>
				<CarouselContent>
					{events.map((event, idx) => (
						/*
						 * Responsive carousel items:
						 * - mobile: ~260px wide card
						 * - sm: ~300px wide card
						 * - md+: ~340px wide card
						 *
						 * Cards sit side-by-side in a single row.
						 * When they overflow, the user drags/clicks to scroll.
						 */
						<CarouselItem
							key={idx}
							className="basis-[260px] sm:basis-[300px] md:basis-[340px] pl-4"
						>
							<EventCard session={event} />
						</CarouselItem>
					))}
				</CarouselContent>
			</Carousel>

			{/* Navigation buttons — only visible when scrolling is possible */}
			{(canScrollPrev || canScrollNext) && (
				<div className="flex justify-center gap-2 mt-6">
					<Button
						variant="outline"
						size="icon"
						className="h-9 w-9 rounded-full shadow-md"
						onClick={() => carouselApi?.scrollPrev()}
						disabled={!canScrollPrev}
						aria-label="Previous events"
					>
						<ChevronLeft className="h-4 w-4" />
					</Button>
					<Button
						variant="outline"
						size="icon"
						className="h-9 w-9 rounded-full shadow-md"
						onClick={() => carouselApi?.scrollNext()}
						disabled={!canScrollNext}
						aria-label="Next events"
					>
						<ChevronRight className="h-4 w-4" />
					</Button>
				</div>
			)}
		</div>
	);
}
