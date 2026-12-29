import { useState, type FormEvent } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import type { QuickReply } from "../../types/messaging";
import {
  createQuickReply,
  deleteQuickReply,
  QUICK_REPLY_CATEGORIES,
  updateQuickReply,
} from "../../services/messaging";
import { AlertBanner } from "../ui/AlertBanner";
import { IconButton } from "../ui/IconButton";

interface QuickRepliesModalProps {
  quickReplies: QuickReply[];
  onClose: () => void;
  onNotice: (message: string) => void;
  onError: (message: string) => void;
}

const EMPTY_FORM = {
  title: "",
  category: QUICK_REPLY_CATEGORIES[0],
  content: "",
  enabled: true,
};

export function QuickRepliesModal({
  quickReplies,
  onClose,
  onNotice,
  onError,
}: QuickRepliesModalProps) {
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [localError, setLocalError] = useState("");
  const [localNotice, setLocalNotice] = useState("");

  function resetForm() {
    setForm({ ...EMPTY_FORM });
    setEditingId(null);
  }

  function clearFeedback() {
    setLocalError("");
    setLocalNotice("");
    onError("");
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    clearFeedback();
    const title = form.title.trim();
    const category = form.category.trim();
    const content = form.content.trim();
    if (!title || !category || !content) {
      setLocalError("Title, category, and content are required.");
      return;
    }
    setSaving(true);
    try {
      if (editingId) {
        await updateQuickReply(editingId, { title, category, content, enabled: form.enabled });
        const message = `Quick reply "${title}" updated.`;
        setLocalNotice(message);
        onNotice(message);
      } else {
        await createQuickReply({ title, category, content, enabled: form.enabled });
        const message = `Quick reply "${title}" created.`;
        setLocalNotice(message);
        onNotice(message);
      }
      resetForm();
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Could not save the quick reply.";
      setLocalError(message);
      onError(message);
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(reply: QuickReply) {
    if (!window.confirm(`Delete quick reply "${reply.title}"?`)) return;
    clearFeedback();
    try {
      await deleteQuickReply(reply.id);
      if (editingId === reply.id) resetForm();
      const message = `Quick reply "${reply.title}" deleted.`;
      setLocalNotice(message);
      onNotice(message);
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Could not delete the quick reply.";
      setLocalError(message);
      onError(message);
    }
  }

  async function handleToggle(reply: QuickReply) {
    clearFeedback();
    try {
      await updateQuickReply(reply.id, { enabled: !reply.enabled });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Could not update the quick reply.";
      setLocalError(message);
      onError(message);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-xl bg-white p-6">
        <div className="mb-5 flex items-center justify-between">
          <div>
            <h3 className="text-lg font-bold text-slate-800">Quick Replies</h3>
            <p className="text-xs text-slate-500">
              Create your own reusable answers for common VPN questions.
            </p>
          </div>
          <IconButton
            variant="tertiary"
            icon={<X />}
            aria-label="Close quick replies"
            onClick={onClose}
          />
        </div>

        <div className="mb-4 space-y-2">
          {localNotice && <AlertBanner type="success" message={localNotice} onDismiss={() => setLocalNotice("")} />}
          {localError && <AlertBanner type="error" message={localError} onDismiss={() => setLocalError("")} />}
        </div>

        <div className="grid gap-5 md:grid-cols-2">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-700">Saved replies</h4>
              <span className="text-xs text-slate-400">{quickReplies.length} total</span>
            </div>
            {quickReplies.length === 0 ? (
              <div className="rounded-lg border bg-gray-50 p-4 text-xs text-slate-500">
                No quick replies yet. Suggested categories are{" "}
                {QUICK_REPLY_CATEGORIES.join(", ")}. No prices or business policies are pre-filled; add your
                verified details yourself.
              </div>
            ) : (
              <div className="max-h-96 space-y-2 overflow-y-auto pr-1">
                {quickReplies.map((reply) => (
                  <div key={reply.id} className="rounded-lg border p-3">
                    <div className="flex items-start justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-slate-800">{reply.title}</p>
                        <p className="text-[11px] text-slate-400">{reply.category}</p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1">
                        <button
                          onClick={() => void handleToggle(reply)}
                          className={`rounded px-2 py-1 text-[11px] font-medium ${
                            reply.enabled
                              ? "bg-green-100 text-green-700"
                              : "bg-gray-100 text-gray-500"
                          }`}
                        >
                          {reply.enabled ? "Enabled" : "Disabled"}
                        </button>
                        <IconButton
                          variant="tertiary"
                          size="sm"
                          icon={<Pencil />}
                          onClick={() => {
                            clearFeedback();
                            setEditingId(reply.id);
                            setForm({
                              title: reply.title,
                              category: reply.category,
                              content: reply.content,
                              enabled: reply.enabled !== false,
                            });
                          }}
                          title="Edit quick reply"
                          aria-label={`Edit ${reply.title}`}
                        />
                        <IconButton
                          variant="tertiary"
                          size="sm"
                          icon={<Trash2 />}
                          onClick={() => void handleDelete(reply)}
                          title="Delete quick reply"
                          aria-label={`Delete ${reply.title}`}
                        />
                      </div>
                    </div>
                    <p className="mt-2 line-clamp-3 whitespace-pre-wrap text-xs text-slate-500">
                      {reply.content}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-3 rounded-lg border p-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-700">
                {editingId ? "Edit quick reply" : "New quick reply"}
              </h4>
              {editingId && (
                <button type="button" onClick={resetForm} className="text-xs text-slate-500 hover:underline">
                  Cancel edit
                </button>
              )}
            </div>
            <div>
              <label htmlFor="qr-title" className="mb-1 block text-xs font-medium text-slate-600">
                Title
              </label>
              <input
                id="qr-title"
                value={form.title}
                onChange={(event) => setForm({ ...form, title: event.target.value })}
                required
                className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
              />
            </div>
            <div>
              <label htmlFor="qr-category" className="mb-1 block text-xs font-medium text-slate-600">
                Category
              </label>
              <input
                id="qr-category"
                list="quick-reply-category-options"
                value={form.category}
                onChange={(event) => setForm({ ...form, category: event.target.value })}
                required
                className="w-full rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
              />
              <datalist id="quick-reply-category-options">
                {QUICK_REPLY_CATEGORIES.map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </div>
            <div>
              <label htmlFor="qr-content" className="mb-1 block text-xs font-medium text-slate-600">
                Content
              </label>
              <textarea
                id="qr-content"
                value={form.content}
                onChange={(event) => setForm({ ...form, content: event.target.value })}
                required
                rows={5}
                className="w-full resize-y rounded-lg border px-3 py-2 text-sm outline-none focus:ring-2 focus:ring-[var(--color-focus-ring)]"
              />
            </div>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={form.enabled}
                onChange={(event) => setForm({ ...form, enabled: event.target.checked })}
              />
              Enabled
            </label>
            <button
              type="submit"
              disabled={saving}
              className="flex items-center gap-2 rounded-lg bg-[var(--color-action-primary-default)] px-4 py-2 text-sm font-medium text-white hover:bg-[var(--color-action-primary-hover)] disabled:opacity-50"
            >
              <Plus size={16} />
              {saving ? "Saving..." : editingId ? "Update Quick Reply" : "Save Quick Reply"}
            </button>
          </form>
        </div>

        <div className="mt-5 flex justify-end">
          <button onClick={onClose} className="rounded-lg border px-4 py-2 text-sm">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
