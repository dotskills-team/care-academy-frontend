"use client";

import { useState } from "react";
import { Check, Earth, LoaderCircle, Pencil, Plus, Trash2, TriangleAlert, X } from "lucide-react";
import { toast } from "sonner";
import Modal from "@/components/admin/ui/Modal";
import { inputClass } from "@/components/admin/ui/FormControls";
import {
  useAdminContinents,
  useCreateContinent,
  useDeleteContinent,
  useUpdateContinent,
} from "@/lib/admin/continents";
import type { AdminContinent } from "@/lib/api/adminContinents";

const errorText = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

interface Draft {
  name: string;
  emoji: string;
  order: string;
}

const iconButton =
  "rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-40 disabled:hover:bg-transparent dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100";

/**
 * Add, rename, reorder and delete continents. Countries store a continent's slug, which
 * never changes, so renaming is safe. A continent still used by countries cannot be deleted.
 */
export default function ContinentsModal({ can, onClose }: { can: (p: string) => boolean; onClose: () => void }) {
  const continents = useAdminContinents();
  const create = useCreateContinent();
  const update = useUpdateContinent();
  const remove = useDeleteContinent();

  const [draft, setDraft] = useState<Draft>({ name: "", emoji: "", order: "" });
  const [editingId, setEditingId] = useState<string | null>(null);
  const [edit, setEdit] = useState<Draft>({ name: "", emoji: "", order: "" });

  const rows = continents.data ?? [];

  async function add(e: React.FormEvent) {
    e.preventDefault();
    const name = draft.name.trim();
    if (name.length < 2) return;
    try {
      await create.mutateAsync({
        name,
        emoji: draft.emoji.trim(),
        ...(draft.order.trim() ? { order: Number(draft.order) || 0 } : {}),
      });
      toast.success(`${name} added`);
      setDraft({ name: "", emoji: "", order: "" });
    } catch (error) {
      toast.error(errorText(error, "Could not add the continent."));
    }
  }

  function startEdit(c: AdminContinent) {
    setEditingId(c._id);
    setEdit({ name: c.name, emoji: c.emoji, order: String(c.order) });
  }

  async function saveEdit(c: AdminContinent) {
    const name = edit.name.trim();
    if (name.length < 2) return;
    try {
      await update.mutateAsync({
        id: c._id,
        payload: { name, emoji: edit.emoji.trim(), order: Number(edit.order) || 0 },
      });
      toast.success(`${name} updated`);
      setEditingId(null);
    } catch (error) {
      toast.error(errorText(error, "Could not update the continent."));
    }
  }

  async function del(c: AdminContinent) {
    if (!window.confirm(`Delete ${c.name}?`)) return;
    try {
      await remove.mutateAsync(c._id);
      toast.success(`${c.name} deleted`);
    } catch (error) {
      toast.error(errorText(error, "Could not delete the continent."));
    }
  }

  return (
    <Modal
      title="Continents"
      subtitle="Group destinations for the website's Destinations menu and filter"
      icon={<Earth className="h-5 w-5" />}
      size="max-w-2xl"
      onClose={onClose}
    >
      <div className="space-y-4">
        {can("country:create") && (
          <form
            onSubmit={add}
            className="grid gap-2 rounded-xl border border-slate-200 bg-slate-50 p-3 sm:grid-cols-[1fr_90px_90px_auto] dark:border-slate-800 dark:bg-slate-800/40"
          >
            <input
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              maxLength={60}
              placeholder="New continent, e.g. Europe"
              aria-label="Continent name"
              className={inputClass}
            />
            <input
              value={draft.emoji}
              onChange={(e) => setDraft({ ...draft, emoji: e.target.value })}
              maxLength={16}
              placeholder="🌍"
              aria-label="Emoji (optional)"
              className={`${inputClass} text-center`}
            />
            <input
              type="number"
              min={0}
              max={10000}
              value={draft.order}
              onChange={(e) => setDraft({ ...draft, order: e.target.value })}
              placeholder="Order"
              aria-label="Display order (optional)"
              className={inputClass}
            />
            <button
              type="submit"
              disabled={create.isPending || draft.name.trim().length < 2}
              className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-50"
            >
              {create.isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />} Add
            </button>
            <p className="text-xs text-slate-500 sm:col-span-4 dark:text-slate-400">
              Emoji and order are optional. Without an order the continent goes to the end. Only continents with
              published countries show on the website.
            </p>
          </form>
        )}

        {continents.isPending ? (
          <div className="grid place-items-center py-10" role="status" aria-label="Loading continents">
            <LoaderCircle className="h-6 w-6 animate-spin text-brand-600 dark:text-brand-400" />
          </div>
        ) : continents.isError ? (
          <p className="flex items-center justify-center gap-2 py-10 text-sm text-slate-600 dark:text-slate-300">
            <TriangleAlert className="h-4 w-4 text-amber-500" /> {continents.error.message}
          </p>
        ) : rows.length === 0 ? (
          <p className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">No continents yet. Add the first one above.</p>
        ) : (
          <ul className="divide-y divide-slate-100 rounded-xl border border-slate-200 dark:divide-slate-800 dark:border-slate-800">
            {rows.map((c) =>
              editingId === c._id ? (
                <li key={c._id} className="grid gap-2 p-3 sm:grid-cols-[1fr_90px_90px_auto]">
                  <input
                    value={edit.name}
                    onChange={(e) => setEdit({ ...edit, name: e.target.value })}
                    maxLength={60}
                    aria-label="Continent name"
                    className={inputClass}
                    autoFocus
                  />
                  <input
                    value={edit.emoji}
                    onChange={(e) => setEdit({ ...edit, emoji: e.target.value })}
                    maxLength={16}
                    aria-label="Emoji"
                    className={`${inputClass} text-center`}
                  />
                  <input
                    type="number"
                    min={0}
                    max={10000}
                    value={edit.order}
                    onChange={(e) => setEdit({ ...edit, order: e.target.value })}
                    aria-label="Display order"
                    className={inputClass}
                  />
                  <span className="flex items-center justify-end gap-1">
                    <button
                      type="button"
                      onClick={() => saveEdit(c)}
                      disabled={update.isPending || edit.name.trim().length < 2}
                      aria-label="Save"
                      className={`${iconButton} !text-emerald-600`}
                    >
                      {update.isPending ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Check className="h-4 w-4" />}
                    </button>
                    <button type="button" onClick={() => setEditingId(null)} aria-label="Cancel" className={iconButton}>
                      <X className="h-4 w-4" />
                    </button>
                  </span>
                </li>
              ) : (
                <li key={c._id} className="flex items-center gap-3 px-4 py-3">
                  <span aria-hidden className="grid h-9 w-9 shrink-0 place-items-center rounded-lg bg-slate-100 text-lg dark:bg-slate-800">
                    {c.emoji || "🌐"}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate font-semibold text-slate-900 dark:text-slate-100">{c.name}</span>
                    <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
                      Order {c.order} · {c.countryCount} {c.countryCount === 1 ? "country" : "countries"} · ?continent={c.slug}
                    </span>
                  </span>
                  {can("country:update") && (
                    <button type="button" onClick={() => startEdit(c)} aria-label={`Edit ${c.name}`} className={iconButton}>
                      <Pencil className="h-4 w-4" />
                    </button>
                  )}
                  {can("country:delete") && (
                    <button
                      type="button"
                      onClick={() => del(c)}
                      disabled={remove.isPending || c.countryCount > 0}
                      aria-label={`Delete ${c.name}`}
                      title={c.countryCount > 0 ? "Move its countries to another continent first" : undefined}
                      className={`${iconButton} hover:!text-rose-600`}
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </li>
              ),
            )}
          </ul>
        )}
      </div>
    </Modal>
  );
}
