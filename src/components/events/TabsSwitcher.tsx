"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { EventTimeline } from "@/components/events/EventTimeline";
import { CATEGORY_CONFIGS } from "@/data/events";
import type { PublicEventCategory } from "@/lib/data/events";

interface TabsSwitcherProps {
	allEvents?: any[];
	categories?: PublicEventCategory[];
}

export function TabsSwitcher({ allEvents, categories }: TabsSwitcherProps) {
	const resolvedCategories =
		categories && categories.length > 0
			? categories
			: CATEGORY_CONFIGS.map((c, idx) => ({
					id: c.id,
					label: c.label,
					display_order: idx + 1,
				}));

	return (
		<div className="w-full">
			<Tabs defaultValue={resolvedCategories[0]?.id} className="w-full">
				<TabsList className="flex flex-wrap justify-center gap-3 w-full mb-8 bg-transparent h-auto p-0">
					{resolvedCategories.map((config) => (
						<TabsTrigger
							key={config.id}
							value={config.id}
							className="px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap
								bg-white border-2 border-primary/20 text-secondary
								hover:border-primary/50 hover:bg-primary/5 hover:text-primary
								data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:border-primary
								transition-all duration-200 shadow-sm data-[state=active]:shadow-md"
						>
							{config.label}
						</TabsTrigger>
					))}
				</TabsList>

				{resolvedCategories.map((config) => (
					<TabsContent key={config.id} value={config.id} className="mt-0">
						<EventTimeline
							selectedCategory={config.id}
							allEvents={allEvents}
							categories={resolvedCategories}
						/>
					</TabsContent>
				))}
			</Tabs>
		</div>
	);
}
