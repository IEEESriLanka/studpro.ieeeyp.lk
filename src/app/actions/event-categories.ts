"use server";

import { revalidatePath } from "next/cache";
import { getCurrentAdmin } from "@/app/actions/auth";
import { createAdminClient } from "@/lib/supabase/server";
import { logAuditEvent } from "@/lib/logger";

export type CategoryActionResponse = {
	success?: boolean;
	error?: string | null;
};

function slugifyCategory(input: string): string {
	return input
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

/**
 * Creates a new event category in Supabase.
 */
export async function createEventCategory(
	formData: FormData,
): Promise<CategoryActionResponse> {
	const adminSession = await getCurrentAdmin();
	if (!adminSession) {
		return { error: "Unauthorized. Please log in as an admin." };
	}

	const label = (formData.get("label") as string)?.trim();
	const rawSlug = (formData.get("id") as string)?.trim();
	const displayOrder = Number(formData.get("display_order") ?? 0) || 0;

	if (!label) {
		return { error: "Category name is required." };
	}

	const id = slugifyCategory(rawSlug || label);
	if (!id) {
		return { error: "Category slug must contain letters or numbers." };
	}

	const adminClient = createAdminClient();
	const { error } = await (adminClient as any).from("event_categories").insert({
		id,
		label,
		display_order: displayOrder,
	});

	if (error) {
		return { error: error.message };
	}

	await logAuditEvent({
		action: "event_category.created",
		category: "DATA_MUTATION",
		severity: "INFO",
		actorId: adminSession.user.id,
		actorEmail: adminSession.user.email,
		actorRole: adminSession.profile.role,
		details: { categoryId: id, label, displayOrder },
	});

	revalidatePath("/admin");
	revalidatePath("/admin/events");
	revalidatePath("/events");
	return { success: true };
}

/**
 * Updates an event category (label, slug id, and display_order).
 * Because events.category uses ON UPDATE CASCADE, renaming the slug
 * automatically updates all existing events in that category.
 */
export async function updateEventCategory(
	currentId: string,
	formData: FormData,
): Promise<CategoryActionResponse> {
	const adminSession = await getCurrentAdmin();
	if (!adminSession) {
		return { error: "Unauthorized. Please log in as an admin." };
	}

	const label = (formData.get("label") as string)?.trim();
	const rawSlug = (formData.get("id") as string)?.trim();
	const displayOrder = Number(formData.get("display_order") ?? 0) || 0;

	if (!label) {
		return { error: "Category name is required." };
	}

	const nextId = slugifyCategory(rawSlug || currentId);
	if (!nextId) {
		return { error: "Category slug must contain letters or numbers." };
	}

	const adminClient = createAdminClient();
	const { error } = await (adminClient as any)
		.from("event_categories")
		.update({
			id: nextId,
			label,
			display_order: displayOrder,
		})
		.eq("id", currentId);

	if (error) {
		return { error: error.message };
	}

	await logAuditEvent({
		action: "event_category.updated",
		category: "DATA_MUTATION",
		severity: "INFO",
		actorId: adminSession.user.id,
		actorEmail: adminSession.user.email,
		actorRole: adminSession.profile.role,
		details: { previousId: currentId, categoryId: nextId, label, displayOrder },
	});

	revalidatePath("/admin");
	revalidatePath("/admin/events");
	revalidatePath("/events");
	revalidatePath(`/events/${currentId}`);
	revalidatePath(`/events/${nextId}`);
	return { success: true };
}

/**
 * Deletes an event category if no events are currently assigned to it.
 */
export async function deleteEventCategory(
	categoryId: string,
): Promise<CategoryActionResponse> {
	const adminSession = await getCurrentAdmin();
	if (!adminSession) {
		return { error: "Unauthorized. Please log in as an admin." };
	}

	const adminClient = createAdminClient();

	const { count, error: countError } = await (adminClient as any)
		.from("events")
		.select("id", { count: "exact", head: true })
		.eq("category", categoryId);

	if (countError) {
		return { error: countError.message };
	}

	if ((count ?? 0) > 0) {
		return {
			error: `Cannot delete "${categoryId}" because ${count} event(s) are still assigned to it. Reassign or update those events first.`,
		};
	}

	const { error } = await (adminClient as any)
		.from("event_categories")
		.delete()
		.eq("id", categoryId);

	if (error) {
		return { error: error.message };
	}

	await logAuditEvent({
		action: "event_category.deleted",
		category: "DATA_MUTATION",
		severity: "WARN",
		actorId: adminSession.user.id,
		actorEmail: adminSession.user.email,
		actorRole: adminSession.profile.role,
		details: { categoryId },
	});

	revalidatePath("/admin");
	revalidatePath("/admin/events");
	revalidatePath("/events");
	return { success: true };
}
