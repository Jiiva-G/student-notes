// components/FileUpload.jsx: upload a PDF or image to one note, with progress
import { useState } from "react";
import api, { errorMessage } from "../api/api";

const MAX_SIZE = 2 * 1024 * 1024; // 2 MB, same limit as the server

export default function FileUpload({ noteId, onUploaded }) {
  const [file, setFile] = useState(null);
  const [progress, setProgress] = useState(0);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [inputKey, setInputKey] = useState(0); // changing the key clears the file input

  const handleUpload = async () => {
    if (!file) return setError("Choose a file first");
    if (file.size > MAX_SIZE) return setError("File is too large (max 2 MB)");
    setError("");
    setUploading(true);

    const formData = new FormData();
    formData.append("file", file); // "file" = same name as upload.single("file") on the server

    try {
      // Don't set Content-Type yourself: Axios adds multipart/form-data with the boundary
      const res = await api.post(`/notes/${noteId}/upload`, formData, {
        onUploadProgress: (e) => e.total && setProgress(Math.round((e.loaded * 100) / e.total)),
      });
      onUploaded(res.data);
      setFile(null);
      setInputKey((k) => k + 1);
    } catch (err) {
      setError(errorMessage(err, "Upload failed"));
    } finally {
      setUploading(false);
      setProgress(0);
    }
  };

  return (
    <div className="upload">
      <input key={inputKey} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={(e) => setFile(e.target.files[0] || null)} />
      <button className="btn" onClick={handleUpload} disabled={uploading || !file}>
        {uploading ? `Uploading ${progress}%` : "Upload"}
      </button>
      {error && <p className="error">{error}</p>}
    </div>
  );
}
