import { useState, useEffect } from "react";
import { X, Save, CheckCircle2, AlertCircle, Settings2 } from "lucide-react";
import { updateChapterResources } from "../api";

/**
 * Teacher Editor modal allowing Nand Kishore Shivhare to update
 * YouTube video links and PDF notes paths via the Node.js backend.
 */
export default function TeacherEditorModal({
  isOpen,
  chapter,
  allChapters,
  onClose,
  onSaved,
}) {
  const [selectedId, setSelectedId] = useState(chapter?.id || "");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoDuration, setVideoDuration] = useState("");
  const [notesTitle, setNotesTitle] = useState("");
  const [pdfFile, setPdfFile] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (!isOpen) return;
    const target =
      chapter || allChapters.find((c) => c.id === selectedId) || allChapters[0];
    if (target) {
      setSelectedId(target.id);
      setYoutubeUrl(target.video?.youtubeUrl || "");
      setVideoTitle(target.video?.title || "");
      setVideoDuration(target.video?.duration || "");
      setNotesTitle(target.notes?.title || "");
      setPdfFile(target.notes?.pdfFile || "");
      setStatus(null);
    }
  }, [isOpen, chapter, allChapters]);

  const handleChapterSwitch = (id) => {
    setSelectedId(id);
    const found = allChapters.find((c) => c.id === id);
    if (found) {
      setYoutubeUrl(found.video?.youtubeUrl || "");
      setVideoTitle(found.video?.title || "");
      setVideoDuration(found.video?.duration || "");
      setNotesTitle(found.notes?.title || "");
      setPdfFile(found.notes?.pdfFile || "");
      setStatus(null);
    }
  };

  if (!isOpen) return null;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    try {
      const { chapter: updated } = await updateChapterResources(selectedId, {
        youtubeUrl,
        videoTitle,
        videoDuration,
        notesTitle,
        pdfFile,
      });
      setStatus({ type: "success", message: "Chapter links saved to Node.js backend!" });
      onSaved(updated);
    } catch (err) {
      setStatus({
        type: "error",
        message: err.message || "Failed to save. Make sure Node.js server is running.",
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card glass-panel" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <Settings2 size={20} className="accent-icon" />
            <h3>Teacher Content Editor (Nand Kishore Shivhare)</h3>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <form className="editor-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Select Chapter</span>
            <select
              value={selectedId}
              onChange={(e) => handleChapterSwitch(e.target.value)}
            >
              {allChapters.map((c) => (
                <option key={c.id} value={c.id}>
                  Class {c.classId} · Ch {c.chapterNumber}: {c.title}
                </option>
              ))}
            </select>
          </label>

          <label className="form-field">
            <span>YouTube Video URL</span>
            <input
              type="url"
              required
              value={youtubeUrl}
              onChange={(e) => setYoutubeUrl(e.target.value)}
              placeholder="https://www.youtube.com/watch?v=..."
            />
          </label>

          <div className="form-two-col">
            <label className="form-field">
              <span>Video Lecture Title</span>
              <input
                type="text"
                value={videoTitle}
                onChange={(e) => setVideoTitle(e.target.value)}
              />
            </label>
            <label className="form-field">
              <span>Duration</span>
              <input
                type="text"
                value={videoDuration}
                onChange={(e) => setVideoDuration(e.target.value)}
                placeholder="45 mins"
              />
            </label>
          </div>

          <div className="form-two-col">
            <label className="form-field">
              <span>Notes Display Title</span>
              <input
                type="text"
                value={notesTitle}
                onChange={(e) => setNotesTitle(e.target.value)}
              />
            </label>
            <label className="form-field">
              <span>PDF Filename (in backend/notes/)</span>
              <input
                type="text"
                value={pdfFile}
                onChange={(e) => setPdfFile(e.target.value)}
                placeholder="class-10-ch1.pdf"
              />
            </label>
          </div>

          {status && (
            <div className={`form-status ${status.type}`}>
              {status.type === "success" ? (
                <CheckCircle2 size={16} />
              ) : (
                <AlertCircle size={16} />
              )}
              <span>{status.message}</span>
            </div>
          )}

          <div className="editor-actions">
            <button type="button" className="btn-ghost" onClick={onClose}>
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={saving}>
              <Save size={16} />
              <span>{saving ? "Saving..." : "Save Changes"}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
