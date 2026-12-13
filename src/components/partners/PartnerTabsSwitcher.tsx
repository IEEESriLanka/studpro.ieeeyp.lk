"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PartnerTimeline } from "@/components/partners/PartnerTimeline";
import { partnersByYear } from "@/data/partners";

export function PartnerTabsSwitcher() {
	// Group partners by year and get unique versions
	const partners = partnersByYear;
	const yearVersionMap: { [key: number]: string } = {};
	partners.forEach((yearGroup) => {
		yearVersionMap[yearGroup.year] = yearGroup.version;
	});

	// Get unique years from partners and sort them
	const uniqueYears = [
		...new Set(partners.map((yearGroup) => yearGroup.year)),
	].sort((a, b) => a - b);

	return (
		<div className="w-full">
			<Tabs defaultValue={uniqueYears[0]?.toString()} className="w-full">
				<TabsList className="flex flex-wrap justify-center gap-1 sm:gap-2 w-full mb-8 bg-transparent h-auto p-0 rounded-none border-b border-gray-200">
					{uniqueYears.map((year) => (
						<TabsTrigger
							key={year}
							value={year.toString()}
							className="flex-none px-4 py-2.5 rounded-none border-0 border-b-2 border-transparent -mb-px text-sm font-medium whitespace-nowrap
								bg-transparent text-gray-600
								hover:text-gray-900 hover:border-gray-300
								data-[state=active]:bg-transparent data-[state=active]:text-primary data-[state=active]:border-primary data-[state=active]:shadow-none
								transition-colors duration-150"
						>
							{yearVersionMap[year]}
						</TabsTrigger>
					))}
				</TabsList>

				{uniqueYears.map((year) => (
					<TabsContent key={year} value={year.toString()} className="mt-0">
						<PartnerTimeline partnersByYear={partners} selectedYear={year} />
					</TabsContent>
				))}
			</Tabs>
		</div>
	);
}
