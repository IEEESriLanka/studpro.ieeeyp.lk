import LenisWrapper from "@/components/layout/LenisWrapper";
import { TabsSwitcher } from "@/components/events/TabsSwitcher";
import { fetchAllEvents } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function EventsPage() {
	const events = await fetchAllEvents();

	return (
		<div className="min-h-screen bg-background">
			<LenisWrapper>
				<div className="max-w-7xl mx-auto px-4 py-32">
					<TabsSwitcher events={events} />
				</div>
			</LenisWrapper>
		</div>
	);
}
