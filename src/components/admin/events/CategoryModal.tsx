"use client";

import { useState, useTransition } from "react";
import {
	X,
	Loader2,
	Tag,
	Plus,
	Trash2,
	Edit,
	Check,
	AlertCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
	createEventCategory,
	updateEventCategory,
	deleteEventCategory,
} from "@/app/actions/event-categories";
import type { PublicEventCategory } from "@/lib/data/events";

interface CategoryModalProps {
	isOpen: boolean;
	onClose: () => void;
	categories: PublicEventCategory[];
	eventCounts: Record<string, number>;
	onSuccess: () => void;
}

function slugify(value: string): string {
	return value
		.trim()
		.toLowerCase()
		.replace(/[^a-z0-9]+/g, "-")
		.replace(/^-+|-+$/g, "");
}

export function CategoryModal({
	isOpen,
	onClose,
	categories,
	eventCounts,
	onSuccess,
}: CategoryModalProps) {
	const [isPending, startTransition] = useTransition();
	const [error, setError] = useState<string | null>(null);

	// Create form state
	const [newLabel, setNewLabel] = useState("");
	const [newSlug, setNewSlug] = useState("");
	const [slugEditedManually, setSlugEditedManually] = useState(false);
	const [newOrder, setNewOrder] = useState<number>(categories.length + 1);

	// Inline edit state
	const [editingId, setEditingId] = useState<string | null>(null);
	const [editLabel, setEditLabel] = useState("");
	const [editSlug, setEditSlug] = useState("");
	const [editOrder, setEditOrder] = useState<number>(0);

	if (!isOpen) return null;

	function startEdit(cat: PublicEventCategory) {
		setError(null);
		setEditingId(cat.id);
		setEditLabel(cat.label);
		setEditSlug(cat.id);
		setEditOrder(cat.display_order);
	}

	function cancelEdit() {
		setEditingId(null);
		setError(null);
	}

	function handleCreate(e: React.FormEvent<HTMLFormElement>) {
		e.preventDefault();
		setError(null);

		if (!newLabel.trim()) {
			setError("Category name is required.");
			return;
		}

		const formData = new FormData();
		formData.set("label", newLabel.trim());
		formData.set("id", slugify(newSlug || newLabel));
		formData.set("display_order", String(newOrder));

		startTransition(async () => {
			const res = await createEventCategory(formData);
			if (res.error) {
				setError(res.error);
			} else {
				setNewLabel("");
				setNewSlug("");
				setSlugEditedManually(false);
				setNewOrder(categories.length + 2);
				onSuccess();
			}
		});
	}

	function handleSaveEdit(currentId: string) {
		setError(null);
		if (!editLabel.trim()) {
			setError("Category name cannot be empty.");
			return;
		}

		const formData = new FormData();
		formData.set("label", editLabel.trim());
		formData.set("id", slugify(editSlug || currentId));
		formData.set("display_order", String(editOrder));

		startTransition(async () => {
			const res = await updateEventCategory(currentId, formData);
			if (res.error) {
				setError(res.error);
			} else {
				setEditingId(null);
				onSuccess();
			}
		});
	}

	function handleDelete(categoryId: string) {
		setError(null);
		startTransition(async () => {
			const res = await deleteEventCategory(categoryId);
			if (res.error) {
				setError(res.error);
			} else {
				onSuccess();
			}
		});
	}

	return (
		<div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
			<div className="w-full max-w-2xl rounded-2xl bg-slate-900 border border-slate-800 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
				{/* Header */}
				<div className="flex items-center justify-between px-6 py-4 border-b border-slate-800">
					<div className="flex items-center gap-2.5">
						<div className="p-2 rounded-lg bg-[#EE7929]/15 text-[#EE7929]">
							<Tag className="w-5 h-5" />
						</div>
						<div>
							<h2 className="text-lg font-bold text-white">
								Manage Event Categories
							</h2>
							<p className="text-xs text-slate-400">
								Rename or update categories—existing events stay linked automatically.
							</p>
						</div>
					</div>
					<button
						type="button"
						onClick={onClose}
						className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
					>
						<X className="w-5 h-5" />
					</button>
				</div>

				{/* Body */}
				<div className="p-6 overflow-y-auto space-y-6">
					{error && (
						<div className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm">
							<AlertCircle className="w-4 h-4 mt-0.5 shrink-0" />
							<span>{error}</span>
						</div>
					)}

					{/* Existing Categories */}
					<div className="space-y-2.5">
						<h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
							Existing Categories ({categories.length})
						</h3>

						<div className="space-y-2">
							{categories.map((cat) => {
								const count = eventCounts[cat.id] || 0;
								const isEditing = editingId === cat.id;

								if (isEditing) {
									return (
										<div
											key={cat.id}
											className="p-3.5 rounded-xl bg-slate-950 border border-[#EE7929]/50 space-y-3"
										>
											<div className="grid grid-cols-1 sm:grid-cols-6 gap-2.5">
												<div className="sm:col-span-3 space-y-1">
													<label className="text-[11px] font-medium text-slate-400">
														Display Name
													</label>
													<input
														type="text"
														value={editLabel}
														onChange={(e) => setEditLabel(e.target.value)}
														className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm focus:ring-2 focus:ring-[#EE7929]/50 outline-none"
													/>
												</div>
												<div className="sm:col-span-2 space-y-1">
													<label className="text-[11px] font-medium text-slate-400">
														Slug ID
													</label>
													<input
														type="text"
														value={editSlug}
														onChange={(e) => setEditSlug(e.target.value)}
														className="w-full px-3 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-slate-200 text-sm font-mono focus:ring-2 focus:ring-[#EE7929]/50 outline-none"
													/>
												</div>
												<div className="sm:col-span-1 space-y-1">
													<label className="text-[11px] font-medium text-slate-400">
														Order
													</label>
													<input
														type="number"
														value={editOrder}
														onChange={(e) => setEditOrder(Number(e.target.value))}
														className="w-full px-2.5 py-1.5 rounded-lg bg-slate-900 border border-slate-700 text-white text-sm focus:ring-2 focus:ring-[#EE7929]/50 outline-none"
													/>
												</div>
											</div>
											<div className="flex items-center justify-between pt-1">
												<span className="text-xs text-slate-400">
													{count} existing event(s) will stay linked to this category.
												</span>
												<div className="flex items-center gap-2">
													<Button
														type="button"
														variant="ghost"
														size="sm"
														onClick={cancelEdit}
														disabled={isPending}
														className="text-slate-400 hover:text-white"
													>
														Cancel
													</Button>
													<Button
														type="button"
														size="sm"
														onClick={() => handleSaveEdit(cat.id)}
														disabled={isPending}
														className="bg-[#EE7929] hover:bg-[#d6661c] text-white"
													>
														{isPending ? (
															<Loader2 className="w-3.5 h-3.5 animate-spin mr-1.5" />
														) : (
															<Check className="w-3.5 h-3.5 mr-1.5" />
														)}
														Save
													</Button>
												</div>
											</div>
										</div>
									);
								}

								return (
									<div
										key={cat.id}
										className="flex items-center justify-between px-4 py-3 rounded-xl bg-slate-950/80 border border-slate-800"
									>
										<div className="min-w-0">
											<div className="flex items-center gap-2">
												<span className="font-medium text-white text-sm truncate">
													{cat.label}
												</span>
												<span className="text-[11px] font-mono px-2 py-0.5 rounded bg-slate-800 text-slate-400">
													{cat.id}
												</span>
											</div>
											<p className="text-xs text-slate-500 mt-0.5">
												Order: {cat.display_order} · {count} event{count === 1 ? "" : "s"}
											</p>
										</div>

										<div className="flex items-center gap-1.5 shrink-0">
											<button
												type="button"
												onClick={() => startEdit(cat)}
												disabled={isPending}
												title="Edit category"
												className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
											>
												<Edit className="w-4 h-4" />
											</button>
											<button
												type="button"
												onClick={() => handleDelete(cat.id)}
												disabled={isPending || count > 0}
												title={
													count > 0
														? `Cannot delete: ${count} event(s) assigned`
														: "Delete category"
												}
												className="p-2 rounded-lg text-slate-400 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-35 disabled:cursor-not-allowed transition-colors"
											>
												<Trash2 className="w-4 h-4" />
											</button>
										</div>
									</div>
								);
							})}
						</div>
					</div>

					{/* Add New Category */}
					<form
						onSubmit={handleCreate}
						className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3"
					>
						<h3 className="text-xs font-semibold uppercase tracking-wider text-slate-400">
							Add New Category
						</h3>
						<div className="grid grid-cols-1 sm:grid-cols-6 gap-3">
							<div className="sm:col-span-3 space-y-1">
								<label className="text-xs text-slate-300 font-medium">
									Category Name *
								</label>
								<input
									type="text"
									value={newLabel}
									onChange={(e) => {
										const val = e.target.value;
										setNewLabel(val);
										if (!slugEditedManually) {
											setNewSlug(slugify(val));
										}
									}}
									placeholder="e.g. Career Fair"
									className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white text-sm placeholder-slate-500 focus:ring-2 focus:ring-[#EE7929]/50 outline-none"
								/>
							</div>
							<div className="sm:col-span-2 space-y-1">
								<label className="text-xs text-slate-300 font-medium">
									Slug ID
								</label>
								<input
									type="text"
									value={newSlug}
									onChange={(e) => {
										setSlugEditedManually(true);
										setNewSlug(e.target.value);
									}}
									placeholder="career-fair"
									className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-800 text-slate-200 text-sm font-mono placeholder-slate-500 focus:ring-2 focus:ring-[#EE7929]/50 outline-none"
								/>
							</div>
							<div className="sm:col-span-1 space-y-1">
								<label className="text-xs text-slate-300 font-medium">
									Order
								</label>
								<input
									type="number"
									value={newOrder}
									onChange={(e) => setNewOrder(Number(e.target.value))}
									className="w-full px-2.5 py-2 rounded-lg bg-slate-900 border border-slate-800 text-white text-sm focus:ring-2 focus:ring-[#EE7929]/50 outline-none"
								/>
							</div>
						</div>
						<div className="flex justify-end">
							<Button
								type="submit"
								disabled={isPending || !newLabel.trim()}
								className="bg-[#EE7929] hover:bg-[#d6661c] text-white"
							>
								{isPending ? (
									<Loader2 className="w-4 h-4 animate-spin mr-2" />
								) : (
									<Plus className="w-4 h-4 mr-2" />
								)}
								Add Category
							</Button>
						</div>
					</form>
				</div>
			</div>
		</div>
	);
}
