import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { EventWithContext } from "@/data/events";
import type { Partner } from "@/data/partners";

let supabaseClient: SupabaseClient | null = null;

/**
 * Returns a lazily-initialized browser/server Supabase client using the
 * public anon key. Returns null if env vars are missing.
 */
export function getSupabaseClient(): SupabaseClient | null {
	if (supabaseClient) return supabaseClient;

	const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
	const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

	if (!url || !anonKey) {
		return null;
	}

	supabaseClient = createClient(url, anonKey);
	return supabaseClient;
}

interface SupabaseSpeakerRow {
	name: string | null;
	title: string | null;
	company: string | null;
}

interface SupabaseCycleRow {
	version: string | null;
	year: number | null;
}

interface SupabaseSeriesRow {
	title: string | null;
}

interface SupabaseEventRow {
	id: string;
	category: string;
	title: string;
	topic: string | null;
	event_date: string | null;
	time: string | null;
	venue: string | null;
	description: string | null;
	images: string[] | null;
	speakers: SupabaseSpeakerRow[] | null;
	studpro_cycles: SupabaseCycleRow | SupabaseCycleRow[] | null;
	event_series: SupabaseSeriesRow | SupabaseSeriesRow[] | null;
}

const EVENT_SELECT =
	"id, category, title, topic, event_date, time, venue, description, images, speakers(name, title, company), studpro_cycles(version, year), event_series(title)";

/**
 * Formats a YYYY-MM-DD or ISO date string into a readable date like "November 23, 2026".
 */
function formatEventDate(rawDate: string | null): string {
	if (!rawDate) return "";

	// Parse YYYY-MM-DD as local calendar date to avoid UTC off-by-one shifts
	const dateOnlyMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(rawDate);
	const parsed = dateOnlyMatch
		? new Date(
				Number(dateOnlyMatch[1]),
				Number(dateOnlyMatch[2]) - 1,
				Number(dateOnlyMatch[3]),
			)
		: new Date(rawDate);

	if (Number.isNaN(parsed.getTime())) {
		return rawDate;
	}

	return parsed.toLocaleDateString("en-US", {
		month: "long",
		day: "2-digit",
		year: "numeric",
	});
}

/**
 * Formats a Date into local YYYY-MM-DD for Postgres `date` column comparisons.
 */
function toLocalIsoDate(date: Date): string {
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${year}-${month}-${day}`;
}

function mapSupabaseRowToEvent(row: SupabaseEventRow): EventWithContext {
	const primarySpeaker = row.speakers?.[0];
	const cycle = Array.isArray(row.studpro_cycles)
		? row.studpro_cycles[0]
		: row.studpro_cycles;
	const series = Array.isArray(row.event_series)
		? row.event_series[0]
		: row.event_series;

	return {
		category: row.category,
		title: row.title,
		topic: row.topic ?? "",
		date: formatEventDate(row.event_date),
		eventDate: row.event_date ?? undefined,
		time: row.time ?? "",
		venue: row.venue ?? "",
		description: row.description ?? "",
		images: Array.isArray(row.images) ? row.images : [],
		speaker: {
			name: primarySpeaker?.name ?? "",
			title: primarySpeaker?.title ?? "",
			company: primarySpeaker?.company ?? "",
		},
		versionName: cycle?.version ?? "",
		versionYear: cycle?.year ?? new Date().getFullYear(),
		seriesTitle: series?.title ?? "",
	};
}

/**
 * Fetches the latest completed events (`event_date <= today`) from Supabase,
 * ordered most recent first.
 */
export async function fetchLatestCompletedEvents(
	limit = 3,
	now: Date = new Date(),
): Promise<EventWithContext[]> {
	const supabase = getSupabaseClient();
	if (!supabase) return [];

	const todayIso = toLocalIsoDate(now);

	const { data, error } = await supabase
		.from("events")
		.select(EVENT_SELECT)
		.not("event_date", "is", null)
		.lte("event_date", todayIso)
		.order("event_date", { ascending: false })
		.order("created_at", { ascending: false })
		.limit(limit);

	if (error || !data) {
		console.error("Failed to fetch latest events from Supabase:", error);
		return [];
	}

	return (data as unknown as SupabaseEventRow[]).map(mapSupabaseRowToEvent);
}

/**
 * Fetches a single event from Supabase by category and title for the detail page.
 */
export async function fetchEventByCategoryAndTitle(
	category: string,
	title: string,
): Promise<EventWithContext | null> {
	const supabase = getSupabaseClient();
	if (!supabase) return null;

	const { data, error } = await supabase
		.from("events")
		.select(EVENT_SELECT)
		.eq("category", category)
		.eq("title", title)
		.limit(1)
		.maybeSingle();

	if (error || !data) {
		return null;
	}

	return mapSupabaseRowToEvent(data as unknown as SupabaseEventRow);
}

/**
 * Fetches all events from Supabase across every cycle and series,
 * ordered by event_date descending.
 */
export async function fetchAllEvents(): Promise<EventWithContext[]> {
	const supabase = getSupabaseClient();
	if (!supabase) return [];

	const { data, error } = await supabase
		.from("events")
		.select(EVENT_SELECT)
		.order("event_date", { ascending: false, nullsFirst: false })
		.order("created_at", { ascending: false });

	if (error || !data) {
		console.error("Failed to fetch events from Supabase:", error);
		return [];
	}

	return (data as unknown as SupabaseEventRow[]).map(mapSupabaseRowToEvent);
}

export interface SupabasePartnerEntry {
	partner: Partner;
	years: number;
	displayOrder: number;
}

export interface SupabasePartnersByYear {
	year: number;
	version: string;
	partners: SupabasePartnerEntry[];
}

interface SupabaseCompanyRow {
	id: string;
	name: string;
	logo_url: string | null;
	web_link: string | null;
}

interface SupabaseCyclePartnerRow {
	id: string;
	tier: string | null;
	display_order: number | null;
	studpro_cycles: SupabaseCycleRow | SupabaseCycleRow[] | null;
	companies: SupabaseCompanyRow | SupabaseCompanyRow[] | null;
}

/**
 * Fetches all partners from Supabase grouped by StudPro cycle year,
 * computing each company's total years partnered across cycles.
 */
export async function fetchPartnersByYear(): Promise<SupabasePartnersByYear[]> {
	const supabase = getSupabaseClient();
	if (!supabase) return [];

	const { data, error } = await supabase
		.from("cycle_partners")
		.select(
			"id, tier, display_order, studpro_cycles(version, year), companies(id, name, logo_url, web_link)",
		)
		.order("display_order", { ascending: true });

	if (error || !data) {
		console.error("Failed to fetch partners from Supabase:", error);
		return [];
	}

	const rows = data as unknown as SupabaseCyclePartnerRow[];

	// Count distinct years per company across all cycles
	const companyYearsMap = new Map<string, Set<number>>();
	for (const row of rows) {
		const cycle = Array.isArray(row.studpro_cycles)
			? row.studpro_cycles[0]
			: row.studpro_cycles;
		const company = Array.isArray(row.companies)
			? row.companies[0]
			: row.companies;
		if (!cycle?.year || !company?.id) continue;

		const yearSet = companyYearsMap.get(company.id) ?? new Set<number>();
		yearSet.add(cycle.year);
		companyYearsMap.set(company.id, yearSet);
	}

	// Group by year
	const yearMap = new Map<number, SupabasePartnersByYear>();
	for (const row of rows) {
		const cycle = Array.isArray(row.studpro_cycles)
			? row.studpro_cycles[0]
			: row.studpro_cycles;
		const company = Array.isArray(row.companies)
			? row.companies[0]
			: row.companies;
		if (!cycle?.year || !company?.id) continue;

		let group = yearMap.get(cycle.year);
		if (!group) {
			group = {
				year: cycle.year,
				version: cycle.version || `StudPro ${cycle.year}`,
				partners: [],
			};
			yearMap.set(cycle.year, group);
		}

		// Map generic "Partner" tier to undefined so PartnerCard renders "Partner" instead of "Partner Partner"
		const normalizedTier =
			row.tier && row.tier.trim().toLowerCase() !== "partner"
				? row.tier.trim()
				: undefined;

		group.partners.push({
			partner: {
				id: company.id,
				name: company.name,
				logo: company.logo_url || "",
				website: company.web_link || "",
				partnerLevel: normalizedTier,
			},
			years: companyYearsMap.get(company.id)?.size ?? 1,
			displayOrder: row.display_order ?? 999,
		});
	}

	return Array.from(yearMap.values()).sort((a, b) => a.year - b.year);
}
