// components/NoteItem.jsx: one note card
import { FILE_BASE } from "../api/api";
import FileUpload from "./FileUpload";

export default function NoteItem({ note, onEdit, onDelete, onUploaded }) {
  return (
    <li className="card note">
      <div className="note-head">
        <h3>{note.title}</h3>
        <span className="badge">{note.subject}</span>
      </div>
      {note.content && <p className="note-content">{note.content}</p>}
      {note.file && (
        <p>
          Attachment:{" "}
          <a href={FILE_BASE + note.file} target="_blank" rel="noreferrer">
            {note.fileName || "Open file"}
          </a>
        </p>
      )}
      <p className="muted">Updated {new Date(note.updatedAt).toLocaleString()}</p>
      <div className="row">
        <button className="btn" onClick={() => onEdit(note)}>
          Edit
        </button>
        <button className="btn btn-danger" onClick={() => onDelete(note._id)}>
          Delete
        </button>
      </div>
      <FileUpload noteId={note._id} onUploaded={onUploaded} />
    </li>
  );
}
