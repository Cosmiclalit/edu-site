import { useState, useEffect } from "react";
import {
  X,
  Save,
  CheckCircle2,
  AlertCircle,
  ShieldCheck,
  Lock,
  LogOut,
  Eye,
  EyeOff,
} from "lucide-react";
import {
  adminLogin,
  verifyAdminSession,
  updateChapterResources,
  updatePracticalResources,
} from "../api";

const ADMIN_TOKEN_KEY = "chem_nks_admin_token_v1";
const ADMIN_EMAIL_KEY = "chem_nks_admin_email_v1";

/**
 * Protected Admin Portal modal: requires Nand Kishore Shivhare Sir's
 * email & password before allowing edits to video links and PDF notes.
 */
export default function TeacherEditorModal({
  isOpen,
  chapter,
  allChapters,
  allPracticals = [],
  onClose,
  onSaved,
  onPracticalSaved,
}) {
  const [token, setToken] = useState(() => sessionStorage.getItem(ADMIN_TOKEN_KEY) || "");
  const [adminEmail, setAdminEmail] = useState(
    () => sessionStorage.getItem(ADMIN_EMAIL_KEY) || ""
  );

  // Login form state
  const [emailInput, setEmailInput] = useState("");
  const [passwordInput, setPasswordInput] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState("");

  // Editor state
  const [editKind, setEditKind] = useState("chapter"); // "chapter" | "practical"
  const [selectedId, setSelectedId] = useState(chapter?.id || "");
  const [youtubeUrl, setYoutubeUrl] = useState("");
  const [videoTitle, setVideoTitle] = useState("");
  const [videoDuration, setVideoDuration] = useState("");
  const [notesTitle, setNotesTitle] = useState("");
  const [pdfFile, setPdfFile] = useState("");
  const [saving, setSaving] = useState(false);
  const [status, setStatus] = useState(null);

  // Verify saved token when modal opens
  useEffect(() => {
    if (!isOpen || !token) return;
    verifyAdminSession(token)
      .then((res) => {
        if (!res?.valid) {
          sessionStorage.removeItem(ADMIN_TOKEN_KEY);
          sessionStorage.removeItem(ADMIN_EMAIL_KEY);
          setToken("");
          setAdminEmail("");
        }
      })
      .catch(() => {});
  }, [isOpen, token]);

  const populateFields = (item) => {
    if (!item) return;
    setSelectedId(item.id);
    setYoutubeUrl(item.video?.youtubeUrl || "");
    setVideoTitle(item.video?.title || "");
    setVideoDuration(item.video?.duration || "");
    setNotesTitle(item.notes?.title || "");
    setPdfFile(item.notes?.pdfFile || "");
    setStatus(null);
  };

  useEffect(() => {
    if (!isOpen) return;
    const list = editKind === "practical" ? allPracticals : allChapters;
    const target =
      (editKind === "chapter" && chapter) ||
      list.find((c) => c.id === selectedId) ||
      list[0];
    populateFields(target);
  }, [isOpen, editKind, chapter, allChapters, allPracticals]);

  if (!isOpen) return null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setAuthLoading(true);
    setAuthError("");
    try {
      const data = await adminLogin(emailInput, passwordInput);
      sessionStorage.setItem(ADMIN_TOKEN_KEY, data.token);
      sessionStorage.setItem(ADMIN_EMAIL_KEY, data.email);
      setToken(data.token);
      setAdminEmail(data.email);
      setPasswordInput("");
    } catch (err) {
      setAuthError(err.message || "Invalid email or password");
    } finally {
      setAuthLoading(false);
    }
  };

  const handleLogout = () => {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
    sessionStorage.removeItem(ADMIN_EMAIL_KEY);
    setToken("");
    setAdminEmail("");
    setStatus(null);
  };

  const handleSwitchKind = (kind) => {
    setEditKind(kind);
    const list = kind === "practical" ? allPracticals : allChapters;
    populateFields(list[0]);
  };

  const handleItemSwitch = (id) => {
    const list = editKind === "practical" ? allPracticals : allChapters;
    const found = list.find((c) => c.id === id);
    populateFields(found);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatus(null);
    const payload = {
      youtubeUrl,
      videoTitle,
      videoDuration,
      notesTitle,
      pdfFile,
    };
    try {
      if (editKind === "practical") {
        const { practical: updated } = await updatePracticalResources(
          selectedId,
          payload,
          token
        );
        setStatus({ type: "success", message: "Practical updated successfully!" });
        if (onPracticalSaved) onPracticalSaved(updated);
      } else {
        const { chapter: updated } = await updateChapterResources(
          selectedId,
          payload,
          token
        );
        setStatus({ type: "success", message: "Chapter updated successfully!" });
        if (onSaved) onSaved(updated);
      }
    } catch (err) {
      if (err.message?.toLowerCase().includes("login")) {
        handleLogout();
      }
      setStatus({
        type: "error",
        message: err.message || "Failed to save changes.",
      });
    } finally {
      setSaving(false);
    }
  };

  const activeList = editKind === "practical" ? allPracticals : allChapters;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card admin-modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <ShieldCheck size={20} className="accent-icon" />
            <h3>Admin Portal · Nand Kishore Shivhare Sir</h3>
          </div>
          <button
            type="button"
            className="icon-close-btn"
            onClick={onClose}
            aria-label="Close"
          >
            <X size={20} />
          </button>
        </div>

        {!token ? (
          <form className="editor-form" onSubmit={handleLogin}>
            <div className="admin-login-banner">
              <Lock size={18} />
              <span>
                Sign in with your teacher email and password to update YouTube
                links or PDF notes.
              </span>
            </div>

            <label className="form-field">
              <span>Teacher Email</span>
              <input
                type="email"
                required
                autoComplete="email"
                value={emailInput}
                onChange={(e) => setEmailInput(e.target.value)}
                placeholder="Enter your admin email"
              />
            </label>

            <label className="form-field">
              <span>Password</span>
              <div className="password-input-wrap">
                <input
                  type={showPassword ? "text" : "password"}
                  required
                  autoComplete="current-password"
                  value={passwordInput}
                  onChange={(e) => setPasswordInput(e.target.value)}
                  placeholder="Enter password"
                />
                <button
                  type="button"
                  className="password-eye-btn"
                  onClick={() => setShowPassword((prev) => !prev)}
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </label>

            {authError && (
              <div className="form-status error">
                <AlertCircle size={16} />
                <span>{authError}</span>
              </div>
            )}

            <div className="editor-actions">
              <button type="button" className="btn-ghost" onClick={onClose}>
                Cancel
              </button>
              <button
                type="submit"
                className="btn-primary"
                disabled={authLoading}
              >
                <Lock size={15} />
                <span>{authLoading ? "Signing in..." : "Sign In"}</span>
              </button>
            </div>
          </form>
        ) : (
          <form className="editor-form" onSubmit={handleSubmit}>
            <div className="admin-session-bar">
              <span>
                Signed in as <strong>{adminEmail}</strong>
              </span>
              <button
                type="button"
                className="btn-logout-sm"
                onClick={handleLogout}
              >
                <LogOut size={14} />
                <span>Sign Out</span>
              </button>
            </div>

            <div className="admin-kind-tabs">
              <button
                type="button"
                className={`admin-kind-btn ${editKind === "chapter" ? "active" : ""}`}
                onClick={() => handleSwitchKind("chapter")}
              >
                Chapters ({allChapters.length})
              </button>
              <button
                type="button"
                className={`admin-kind-btn ${editKind === "practical" ? "active" : ""}`}
                onClick={() => handleSwitchKind("practical")}
              >
                Practicals ({allPracticals.length})
              </button>
            </div>

            <label className="form-field">
              <span>
                {editKind === "practical" ? "Select Practical" : "Select Chapter"}
              </span>
              <select
                value={selectedId}
                onChange={(e) => handleItemSwitch(e.target.value)}
              >
                {activeList.map((item) => (
                  <option key={item.id} value={item.id}>
                    {editKind === "practical"
                      ? `Class ${item.classId} · ${item.label}: ${item.title}`
                      : `Class ${item.classId} · Ch ${item.chapterNumber}: ${item.title}`}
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
                placeholder="https://youtu.be/..."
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
                Close
              </button>
              <button type="submit" className="btn-primary" disabled={saving}>
                <Save size={16} />
                <span>{saving ? "Saving..." : "Save Changes"}</span>
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
