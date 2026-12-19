import { NextResponse } from "next/server";
import { getPublicEvents } from "@/lib/data/events";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
	const { searchParams } = new URL(request.url);
	const rawLimit = Number(searchParams.get("limit") ?? 3);
	const limit = Number.isFinite(rawLimit) && rawLimit > 0 ? Math.min(rawLimit, 12) : 3;

	try {
		const events = await getPublicEvents();
		const todayIso = new Date().toISOString().split("T")[0];

		const latest = events
			.filter((ev) => ev.event_date && ev.event_date <= todayIso)
			.sort((a, b) => b.event_date.localeCompare(a.event_date))
			.slice(0, limit);

		return NextResponse.json(
			{ events: latest },
			{ headers: { "Cache-Control": "no-store" } },
		);
	} catch (error) {
		console.error("Failed to load latest events:", error);
		return NextResponse.json(
			{ events: [], error: "Failed to load latest events" },
			{ status: 500 },
		);
	}
}
