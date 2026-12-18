import { useState, useEffect } from "react";
import {
  PlayCircle,
  FileText,
  ExternalLink,
  Eye,
  Download,
  ChevronDown,
  ChevronUp,
  FlaskConical,
  X,
} from "lucide-react";
import { resolveApiUrl } from "../api";

/**
 * Single-page expanded content panel for the selected class.
 * Shows Chapters (each with YouTube Video + PDF Notes), plus the
 * Practical (1-10) section for Class 11 and Class 12 only.
 */
export default function ClassSectionPanel({
  classInfo,
  chapters,
  practicals,
  activeTab,
  onTabChange,
  onClose,
  onOpenPdfPreview,
}) {
  const [expandedChapterId, setExpandedChapterId] = useState(null);
  const [expandedPracticalId, setExpandedPracticalId] = useState(null);

  useEffect(() => {
    setExpandedChapterId(chapters?.[0]?.id || null);
    setExpandedPracticalId(practicals?.[0]?.id || null);
  }, [classInfo?.id]);

  if (!classInfo) return null;

  const hasPractical = classInfo.id === "11" || classInfo.id === "12";

  return (
    <section
      id="selected-class-panel"
      className="class-detail-panel"
      style={{
        "--card-accent": classInfo.accent,
        "--card-pastel": classInfo.pastel,
      }}
    >
      <div className="panel-header-bar">
        <div className="panel-title-group">
          <span className="panel-color-dot" />
          <div>
            <h2>{classInfo.name} — Chemistry</h2>
            <p>
              {chapters.length} Chapters
              {hasPractical ? ` · ${practicals.length} Practicals` : ""}
            </p>
          </div>
        </div>

        <button type="button" className="panel-close-btn" onClick={onClose}>
          <X size={16} />
          <span>Close</span>
        </button>
      </div>

      {/* Tabs: Courses + Practical (for Class 11 & 12 only) */}
      <div className="panel-tabs-row">
        <button
          type="button"
          className={`panel-tab-btn ${activeTab === "courses" ? "active" : ""}`}
          onClick={() => onTabChange("courses")}
        >
          <span>Courses (Chapters)</span>
          <span className="tab-count">{chapters.length}</span>
        </button>

        {hasPractical && (
          <button
            type="button"
            className={`panel-tab-btn ${activeTab === "practical" ? "active" : ""}`}
            onClick={() => onTabChange("practical")}
          >
            <FlaskConical size={15} />
            <span>Practical (1 – 10)</span>
            <span className="tab-count">{practicals.length}</span>
          </button>
        )}
      </div>

      {/* Courses / Chapters List */}
      {activeTab === "courses" && (
        <div className="accordion-list">
          {chapters.map((ch) => {
            const isOpen = expandedChapterId === ch.id;
            const pdfHref = resolveApiUrl(ch.notes.pdfUrl);

            return (
              <div
                key={ch.id}
                className={`accordion-item ${isOpen ? "open" : ""}`}
              >
                <button
                  type="button"
                  className="accordion-trigger"
                  onClick={() =>
                    setExpandedChapterId(isOpen ? null : ch.id)
                  }
                >
                  <span className="item-num-badge">
                    Ch {ch.chapterNumber}
                  </span>
                  <span className="item-title-text">{ch.title}</span>
                  <span className="item-chevron">
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </span>
                </button>

                {isOpen && (
                  <div className="accordion-body">
                    <div className="two-actions-grid">
                      {/* 1. YouTube Video */}
                      <div className="action-box action-box-video">
                        <div className="action-box-info">
                          <PlayCircle size={22} className="icon-yt" />
                          <div>
                            <span className="action-label">YouTube Video</span>
                            <p className="action-sub">{ch.video.title}</p>
                          </div>
                        </div>
                        <a
                          href={ch.video.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-action-yt"
                        >
                          <span>Watch Video</span>
                          <ExternalLink size={15} />
                        </a>
                      </div>

                      {/* 2. Notes (PDF) */}
                      <div className="action-box action-box-notes">
                        <div className="action-box-info">
                          <FileText size={22} className="icon-pdf" />
                          <div>
                            <span className="action-label">Notes (PDF)</span>
                            <p className="action-sub">{ch.notes.title}</p>
                          </div>
                        </div>
                        <div className="notes-btn-group">
                          <a
                            href={pdfHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-action-pdf"
                          >
                            <span>Open PDF</span>
                            <ExternalLink size={15} />
                          </a>
                          <button
                            type="button"
                            className="btn-action-secondary"
                            onClick={() => onOpenPdfPreview(ch)}
                            title="Preview PDF inside page"
                          >
                            <Eye size={15} />
                          </button>
                          <a
                            href={pdfHref}
                            download={ch.notes.pdfFile}
                            className="btn-action-secondary"
                            title="Download PDF"
                          >
                            <Download size={15} />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Practical Section (Class 11 & 12 only): Practical 1 to 10 */}
      {hasPractical && activeTab === "practical" && (
        <div className="accordion-list">
          {practicals.map((pr) => {
            const isOpen = expandedPracticalId === pr.id;
            const pdfHref = resolveApiUrl(pr.notes.pdfUrl);

            return (
              <div
                key={pr.id}
                className={`accordion-item ${isOpen ? "open" : ""}`}
              >
                <button
                  type="button"
                  className="accordion-trigger"
                  onClick={() =>
                    setExpandedPracticalId(isOpen ? null : pr.id)
                  }
                >
                  <span className="item-num-badge">{pr.label}</span>
                  <span className="item-title-text">{pr.title}</span>
                  <span className="item-chevron">
                    {isOpen ? <ChevronUp size={18} /> : <ChevronDown size={18} />}
                  </span>
                </button>

                {isOpen && (
                  <div className="accordion-body">
                    <div className="two-actions-grid">
                      <div className="action-box action-box-video">
                        <div className="action-box-info">
                          <PlayCircle size={22} className="icon-yt" />
                          <div>
                            <span className="action-label">Practical Video</span>
                            <p className="action-sub">{pr.video.title}</p>
                          </div>
                        </div>
                        <a
                          href={pr.video.youtubeUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn-action-yt"
                        >
                          <span>Watch Video</span>
                          <ExternalLink size={15} />
                        </a>
                      </div>

                      <div className="action-box action-box-notes">
                        <div className="action-box-info">
                          <FileText size={22} className="icon-pdf" />
                          <div>
                            <span className="action-label">Practical Notes (PDF)</span>
                            <p className="action-sub">{pr.notes.title}</p>
                          </div>
                        </div>
                        <div className="notes-btn-group">
                          <a
                            href={pdfHref}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="btn-action-pdf"
                          >
                            <span>Open PDF</span>
                            <ExternalLink size={15} />
                          </a>
                          <button
                            type="button"
                            className="btn-action-secondary"
                            onClick={() => onOpenPdfPreview(pr)}
                            title="Preview PDF inside page"
                          >
                            <Eye size={15} />
                          </button>
                          <a
                            href={pdfHref}
                            download={pr.notes.pdfFile}
                            className="btn-action-secondary"
                            title="Download PDF"
                          >
                            <Download size={15} />
                          </a>
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
