import { X, ExternalLink, Download, FileText } from "lucide-react";
import { resolveApiUrl } from "../api";

/**
 * Embedded PDF viewer modal so students can view notes directly on the page
 * or open/download in a separate tab.
 */
export default function PdfViewerModal({ chapter, onClose }) {
  if (!chapter) return null;

  const pdfHref = resolveApiUrl(chapter.notes.pdfUrl);

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card glass-panel modal-pdf" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <FileText size={20} className="accent-icon" />
            <h3>{chapter.notes.title}</h3>
          </div>
          <div className="modal-header-actions">
            <a
              href={pdfHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-secondary btn-sm"
            >
              <ExternalLink size={15} />
              <span>Open Tab</span>
            </a>
            <a
              href={pdfHref}
              download={chapter.notes.pdfFile}
              className="btn-secondary btn-sm"
            >
              <Download size={15} />
              <span>Download</span>
            </a>
            <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close">
              <X size={20} />
            </button>
          </div>
        </div>

        <div className="pdf-frame-wrap">
          <iframe
            title={chapter.notes.title}
            src={pdfHref}
            className="pdf-iframe"
          />
        </div>
      </div>
    </div>
  );
}
