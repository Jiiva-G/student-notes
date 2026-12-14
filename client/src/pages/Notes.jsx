// pages/Notes.jsx: Levels 2-4 of the lab: CRUD, search, subject filter, loading/error states, upload
import { useEffect, useState } from "react";
import api, { errorMessage } from "../api/api";
import NoteForm from "../components/NoteForm";
import NoteItem from "../components/NoteItem";

export default function Notes() {
  const [notes, setNotes] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [subject, setSubject] = useState("All");
  const [editing, setEditing] = useState(null); // the note being edited, or null

  // Load the subject list once
  useEffect(() => {
    api.get("/notes/subjects").then((res) => setSubjects(res.data)).catch(() => {});
  }, []);

  // READ with search + filter. Debounced: waits 400 ms after the user stops typing.
  useEffect(() => {
    setLoading(true);
    const timer = setTimeout(async () => {
      try {
        const params = {};
        if (search.trim()) params.search = search.trim();
        if (subject !== "All") params.subject = subject;
        const res = await api.get("/notes", { params }); // → /notes?search=..&subject=..
        setNotes(res.data);
        setError("");
      } catch (err) {
        setError(errorMessage(err, "Could not load notes"));
      } finally {
        setLoading(false);
      }
    }, 400);
    return () => clearTimeout(timer); // cleanup: cancel the old timer on every keystroke
  }, [search, subject]);

  // CREATE or UPDATE (NoteForm shows the error if this throws)
  const saveNote = async (data) => {
    try {
      if (editing) {
        const res = await api.put(`/notes/${editing._id}`, data);
        setNotes((prev) => prev.map((n) => (n._id === editing._id ? res.data : n))); // swap one
        setEditing(null);
      } else {
        const res = await api.post("/notes", data);
        setNotes((prev) => [res.data, ...prev]); // add to the top
      }
    } catch (err) {
      throw new Error(errorMessage(err, "Could not save the note"));
    }
  };

  // DELETE
  const deleteNote = async (id) => {
    if (!confirm("Delete this note? This cannot be undone.")) return;
    try {
      await api.delete(`/notes/${id}`);
      setNotes((prev) => prev.filter((n) => n._id !== id)); // remove one
      if (editing?._id === id) setEditing(null);
    } catch (err) {
      alert(errorMessage(err, "Could not delete the note"));
    }
  };

  // After an upload, put the updated note (with its file) into the list
  const replaceNote = (updated) => setNotes((prev) => prev.map((n) => (n._id === updated._id ? updated : n)));

  const startEdit = (note) => {
    setEditing(note);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <section>
      <h1>My notes</h1>

      <NoteForm
        key={editing?._id || "new"} // a new key resets the form when we switch notes
        subjects={subjects.length ? subjects : ["Other"]}
        initial={editing}
        onSave={saveNote}
        onCancel={() => setEditing(null)}
      />

      <div className="filters">
        <input placeholder="Search by title..." value={search} onChange={(e) => setSearch(e.target.value)} />
        <select value={subject} onChange={(e) => setSubject(e.target.value)}>
          <option value="All">All subjects</option>
          {subjects.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Always one of four states: loading, error, empty, or data */}
      {loading && notes.length > 0 && <p className="muted">Searching...</p>}
      {loading && notes.length === 0 ? (
        <p className="muted">Loading...</p>
      ) : error ? (
        <p className="error">{error}</p>
      ) : notes.length === 0 ? (
        <p className="empty">{search || subject !== "All" ? "No notes match your search." : "No notes yet. Add your first one!"}</p>
      ) : (
        <ul className="notes">
          {notes.map((note) => (
            <NoteItem key={note._id} note={note} onEdit={startEdit} onDelete={deleteNote} onUploaded={replaceNote} />
          ))}
        </ul>
      )}
    </section>
  );
}
