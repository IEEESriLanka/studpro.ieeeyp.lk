import LenisWrapper from "@/components/layout/LenisWrapper";
import { PartnerTabsSwitcher } from "@/components/partners/PartnerTabsSwitcher";
import { fetchPartnersByYear } from "@/lib/supabase";

export const dynamic = "force-dynamic";

export default async function PartnersPage() {
	const partnersByYear = await fetchPartnersByYear();

	return (
		<div className="min-h-screen bg-background">
			<LenisWrapper>
				<div className="max-w-6xl mx-auto px-4 py-32">
					<PartnerTabsSwitcher partnersByYear={partnersByYear} />
				</div>
			</LenisWrapper>
		</div>
	);
}
