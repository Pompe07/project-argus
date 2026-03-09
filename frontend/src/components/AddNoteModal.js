import React, { useState } from "react";
import Modal from "./Modal";
import { addNote } from "../api";

const today = () => new Date().toISOString().slice(0, 10);

export default function AddNoteModal({ isOpen, onClose, companyId, onCreated }) {
  const [form, setForm] = useState({
    date: today(),
    source_type: "meeting",
    author: "",
    tags: "",
    content: "",
    action_items: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const update = (field, value) => setForm((prev) => ({ ...prev, [field]: value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.content.trim()) {
      setError("Note content is required.");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const payload = {
        ...form,
        tags: form.tags
          ? form.tags.split(",").map((t) => t.trim()).filter(Boolean)
          : [],
      };
      const created = await addNote(companyId, payload);
      onCreated(created);
      handleClose();
    } catch (err) {
      setError(err?.response?.data?.detail || "Failed to save note.");
    } finally {
      setLoading(false);
    }
  };

  const handleClose = () => {
    setForm({ date: today(), source_type: "meeting", author: "", tags: "", content: "", action_items: "" });
    setError("");
    onClose();
  };

  return (
    <Modal isOpen={isOpen} onClose={handleClose} title="Add Intelligence Note" size="md">
      <form onSubmit={handleSubmit} className="p-6 space-y-4">
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-md p-3 text-sm text-red-700">{error}</div>
        )}

        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="form-label">Date</label>
            <input type="date" className="form-input" value={form.date}
              onChange={(e) => update("date", e.target.value)} required />
          </div>
          <div>
            <label className="form-label">Source Type</label>
            <select className="form-select" value={form.source_type}
              onChange={(e) => update("source_type", e.target.value)}>
              <option value="meeting">Meeting</option>
              <option value="call">Call</option>
              <option value="report">Report</option>
              <option value="other">Other</option>
            </select>
          </div>
          <div>
            <label className="form-label">Author</label>
            <input className="form-input" value={form.author}
              onChange={(e) => update("author", e.target.value)}
              placeholder="Your name" />
          </div>
          <div>
            <label className="form-label">Tags (comma separated)</label>
            <input className="form-input" value={form.tags}
              onChange={(e) => update("tags", e.target.value)}
              placeholder="e.g. Q1, earnings, management" />
          </div>
        </div>

        <div>
          <label className="form-label">Commentary *</label>
          <textarea
            className="form-input min-h-[120px] resize-y"
            value={form.content}
            onChange={(e) => update("content", e.target.value)}
            placeholder="Key takeaways, observations, risks…"
            required
          />
        </div>

        <div>
          <label className="form-label">Action Items</label>
          <textarea
            className="form-input min-h-[60px] resize-y"
            value={form.action_items}
            onChange={(e) => update("action_items", e.target.value)}
            placeholder="Follow-up tasks and deadlines…"
          />
        </div>

        <div className="flex items-center justify-end gap-3 pt-2 border-t border-gray-200">
          <button type="button" onClick={handleClose} className="btn-secondary">Cancel</button>
          <button type="submit" disabled={loading} className="btn-primary min-w-[120px]">
            {loading ? "Saving…" : "Save Note"}
          </button>
        </div>
      </form>
    </Modal>
  );
}
