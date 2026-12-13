"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EventTimeline } from "@/components/events/EventTimeline";
import { CATEGORY_CONFIGS } from "@/data/events";

/**
 * Renders the main events page with category-based tabs.
 * Each tab corresponds to an entry in CATEGORY_CONFIGS (Career Fairs,
 * CV Clinics, Industry Visits, etc.) and displays events grouped
 * under that category using EventTimeline.
 *
 * Tabs are rendered as tile buttons in a flex-wrap layout so they
 * naturally wrap to the next line when there are too many to fit on one row.
 * The active tab is highlighted with the primary accent color.
 *
 * To add a new category tab, add a new EventCategory to CATEGORY_CONFIGS
 * in src/data/events.ts — no changes needed here.
 */
export function TabsSwitcher() {
	return (
		<div className="w-full">
			<Tabs
				defaultValue={CATEGORY_CONFIGS[0]?.id}
				className="w-full"
			>
				{/*
				 * Flex-wrap tile container for category tabs.
				 * gap-3 provides spacing between tiles; justify-center centers them.
				 * On narrow screens tiles stack neatly; on wide screens they spread out.
				 */}
				<TabsList
					className="flex flex-wrap justify-center gap-1 sm:gap-2 w-full mb-8 bg-transparent h-auto p-0 rounded-none border-b border-gray-200"
				>
					{CATEGORY_CONFIGS.map((config) => (
						<TabsTrigger
							key={config.id}
							value={config.id}
							className="flex-none px-4 py-2.5 rounded-none border-0 border-b-2 border-transparent -mb-px text-sm font-medium whitespace-nowrap
								bg-transparent text-gray-600
								hover:text-gray-900 hover:border-gray-300
								data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-primary data-[state=active]:shadow-none
								transition-colors duration-150"
						>
							{config.label}
						</TabsTrigger>
					))}
				</TabsList>

				{CATEGORY_CONFIGS.map((config) => (
					<TabsContent key={config.id} value={config.id} className="mt-0">
						<EventTimeline selectedCategory={config.id} />
					</TabsContent>
				))}
			</Tabs>
		</div>
	);
}
