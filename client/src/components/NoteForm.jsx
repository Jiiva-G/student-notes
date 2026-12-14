// components/NoteForm.jsx: one form for both "add" and "edit"
import { useState } from "react";

export default function NoteForm({ subjects, initial, onSave, onCancel }) {
  // controlled inputs: the boxes show state, and every keystroke updates state
  const [title, setTitle] = useState(initial?.title || "");
  const [content, setContent] = useState(initial?.content || "");
  const [subject, setSubject] = useState(initial?.subject || "Other");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault(); // stop the page from reloading
    if (!title.trim()) return setError("Title is required"); // frontend check for speed
    setError("");
    setSaving(true);
    try {
      await onSave({ title, content, subject });
      if (!initial) {
        setTitle(""); // clear the form after adding
        setContent("");
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <form className="card note-form" onSubmit={handleSubmit}>
      <h3>{initial ? "Edit note" : "Add a note"}</h3>
      <input placeholder="Title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={120} />
      <textarea
        placeholder="Write your note..."
        rows={4}
        value={content}
        onChange={(e) => setContent(e.target.value)}
        maxLength={5000}
      />
      <select value={subject} onChange={(e) => setSubject(e.target.value)}>
        {subjects.map((s) => (
          <option key={s} value={s}>
            {s}
          </option>
        ))}
      </select>
      {error && <p className="error">{error}</p>}
      <div className="row">
        <button className="btn btn-primary" disabled={saving}>
          {saving ? "Saving..." : initial ? "Save changes" : "Add note"}
        </button>
        {initial && (
          <button type="button" className="btn" onClick={onCancel}>
            Cancel
          </button>
        )}
      </div>
    </form>
  );
}
