"use client";

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { PartnerTimeline } from "@/components/partners/PartnerTimeline";
import {
	PartnersByYear,
	partnersByYear as staticPartnersByYear,
} from "@/data/partners";

interface PartnerTabsSwitcherProps {
	partnersByYear?: PartnersByYear[];
}

export function PartnerTabsSwitcher({
	partnersByYear = staticPartnersByYear,
}: PartnerTabsSwitcherProps) {
	const partners = partnersByYear;
	const yearVersionMap: { [key: number]: string } = {};
	partners.forEach((yearGroup) => {
		yearVersionMap[yearGroup.year] = yearGroup.version;
	});

	// Get unique years from partners and sort them descending (latest edition first)
	const uniqueYears = [
		...new Set(partners.map((yearGroup) => yearGroup.year)),
	].sort((a, b) => b - a);

	if (uniqueYears.length === 0) {
		return (
			<div className="py-12 text-center text-slate-500">
				No corporate partners published yet.
			</div>
		);
	}

	return (
		<div className="w-full">
			<Tabs defaultValue={uniqueYears[0]?.toString()} className="w-full">
				<TabsList className="flex flex-wrap justify-center gap-3 w-full mb-8 bg-transparent h-auto p-0">
					{uniqueYears.map((year) => (
						<TabsTrigger
							key={year}
							value={year.toString()}
							className="px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap
								bg-white border-2 border-primary/20 text-secondary
								hover:border-primary/50 hover:bg-primary/5 hover:text-primary
								data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:border-primary
								transition-all duration-200 shadow-sm data-[state=active]:shadow-md"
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
