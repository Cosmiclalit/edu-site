import { useState, useEffect } from "react";
import {
  ArrowLeft,
  PlayCircle,
  ExternalLink,
  FileText,
  Download,
  Eye,
  FlaskConical,
  CheckCircle2,
  XCircle,
  RotateCcw,
  Sparkles,
  Award,
} from "lucide-react";
import { resolveApiUrl } from "../api";

/**
 * Chapter detail view presenting the three core resources:
 * 1. Video Lecture (redirects to YouTube)
 * 2. Chapter Notes (opens PDF)
 * 3. Interactive Formula Lab & Self-Check Quiz
 */
export default function ChapterDetail({
  chapter,
  classInfo,
  isCompleted,
  onToggleComplete,
  onBackToChapters,
  onOpenPdfPreview,
  onOpenTeacherEdit,
}) {
  const [selectedAnswers, setSelectedAnswers] = useState({});
  const [submittedQuiz, setSubmittedQuiz] = useState(false);

  useEffect(() => {
    setSelectedAnswers({});
    setSubmittedQuiz(false);
  }, [chapter?.id]);

  if (!chapter) return null;

  const pdfHref = resolveApiUrl(chapter.notes.pdfUrl);
  const quiz = chapter.quiz || [];
  const answeredCount = Object.keys(selectedAnswers).length;
  const correctCount = quiz.reduce(
    (acc, q, idx) => (selectedAnswers[idx] === q.correctIndex ? acc + 1 : acc),
    0
  );

  const handleSelectOption = (qIdx, optIdx) => {
    if (submittedQuiz) return;
    setSelectedAnswers((prev) => ({ ...prev, [qIdx]: optIdx }));
  };

  const handleResetQuiz = () => {
    setSelectedAnswers({});
    setSubmittedQuiz(false);
  };

  return (
    <section className="page-section">
      <div className="top-nav-row">
        <button type="button" className="btn-ghost" onClick={onBackToChapters}>
          <ArrowLeft size={16} />
          <span>Back to {classInfo?.name} Chapters</span>
        </button>

        <div className="top-nav-actions">
          <button
            type="button"
            className="btn-ghost"
            onClick={() => onOpenTeacherEdit(chapter)}
          >
            Edit Links
          </button>
          <button
            type="button"
            className={`btn-complete-toggle ${isCompleted ? "done" : ""}`}
            onClick={() => onToggleComplete(chapter.id)}
          >
            <CheckCircle2 size={16} />
            <span>{isCompleted ? "Chapter Completed" : "Mark as Completed"}</span>
          </button>
        </div>
      </div>

      {/* Chapter Header */}
      <div
        className="chapter-hero glass-panel"
        style={{ "--card-accent": classInfo?.accent || "#22d3ee" }}
      >
        <div className="chapter-hero-badges">
          <span className="pill-class">{classInfo?.name}</span>
          <span className="pill-ch">Chapter {chapter.chapterNumber}</span>
          <span className={`branch-badge branch-${chapter.branch.toLowerCase()}`}>
            {chapter.branch} Chemistry
          </span>
        </div>

        <h2 className="chapter-hero-title">{chapter.title}</h2>
        <p className="chapter-hero-summary">{chapter.summary}</p>

        <div className="topics-chip-list">
          {chapter.topics.map((topic, idx) => (
            <span key={idx} className="topic-chip">
              {topic}
            </span>
          ))}
        </div>
      </div>

      {/* THE THREE RESOURCES */}
      <div className="three-resources-heading">
        <h3>Chapter Study Modules (3 Resources)</h3>
        <p>Watch the lecture on YouTube, open the PDF notes, and test yourself below.</p>
      </div>

      <div className="resources-grid">
        {/* 1. VIDEO -> Redirects to YouTube */}
        <article className="resource-card resource-video glass-panel">
          <div className="resource-card-header">
            <span className="resource-step">01</span>
            <div className="resource-icon-box video-icon">
              <PlayCircle size={26} />
            </div>
            <div>
              <span className="resource-type-label">Video Lecture</span>
              <h4>YouTube Class Session</h4>
            </div>
          </div>

          <div className="resource-card-body">
            <p className="resource-item-title">{chapter.video.title}</p>
            <p className="resource-meta-line">
              Taught by <strong>Nand Kishore Shivhare</strong> · Duration:{" "}
              <strong>{chapter.video.duration}</strong>
            </p>
            <div className="youtube-preview-box">
              <PlayCircle size={34} />
              <span>Redirects directly to YouTube</span>
            </div>
          </div>

          <div className="resource-card-actions">
            <a
              href={chapter.video.youtubeUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-youtube"
            >
              <span>Watch Video on YouTube</span>
              <ExternalLink size={16} />
            </a>
          </div>
        </article>

        {/* 2. NOTES -> Opens PDF */}
        <article className="resource-card resource-notes glass-panel">
          <div className="resource-card-header">
            <span className="resource-step">02</span>
            <div className="resource-icon-box notes-icon">
              <FileText size={26} />
            </div>
            <div>
              <span className="resource-type-label">Chapter Notes</span>
              <h4>Structured PDF Notes</h4>
            </div>
          </div>

          <div className="resource-card-body">
            <p className="resource-item-title">{chapter.notes.title}</p>
            <p className="resource-meta-line">
              Format: <strong>PDF Document</strong> · Includes overview, formulas & answer key
            </p>
            <div className="pdf-preview-box">
              <FileText size={32} />
              <span>{chapter.notes.pdfFile}</span>
            </div>
          </div>

          <div className="resource-card-actions notes-actions-stack">
            <a
              href={pdfHref}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-pdf-open"
            >
              <FileText size={16} />
              <span>Open Notes (PDF)</span>
              <ExternalLink size={15} />
            </a>

            <div className="notes-secondary-row">
              <button
                type="button"
                className="btn-secondary btn-sm"
                onClick={() => onOpenPdfPreview(chapter)}
              >
                <Eye size={15} />
                <span>Preview Here</span>
              </button>
              <a
                href={pdfHref}
                download={chapter.notes.pdfFile}
                className="btn-secondary btn-sm"
              >
                <Download size={15} />
                <span>Download</span>
              </a>
            </div>
          </div>
        </article>

        {/* 3. INTERACTIVE LAB: FORMULAS + QUIZ */}
        <article className="resource-card resource-lab glass-panel">
          <div className="resource-card-header">
            <span className="resource-step">03</span>
            <div className="resource-icon-box lab-icon">
              <FlaskConical size={26} />
            </div>
            <div>
              <span className="resource-type-label">Quick Revision Lab</span>
              <h4>Formulas & Practice Quiz</h4>
            </div>
          </div>

          <div className="resource-card-body">
            <p className="resource-item-title">Key Equations & Laws</p>
            <ul className="formula-list">
              {chapter.formulas.map((formula, idx) => (
                <li key={idx} className="formula-pill">
                  <code>{formula}</code>
                </li>
              ))}
            </ul>
          </div>

          <div className="resource-card-actions">
            <a href="#chapter-quiz-panel" className="btn-lab-scroll">
              <Sparkles size={16} />
              <span>Attempt {quiz.length}-Question Quiz</span>
            </a>
          </div>
        </article>
      </div>

      {/* Interactive Quiz Section */}
      <div id="chapter-quiz-panel" className="quiz-panel glass-panel">
        <div className="quiz-header">
          <div>
            <h3>
              <Award size={20} />
              <span>Interactive Concept Check — {chapter.title}</span>
            </h3>
            <p>Test your grasp of this chapter with instant explanations.</p>
          </div>
          {submittedQuiz && (
            <div className="quiz-score-pill">
              Score: {correctCount} / {quiz.length}
            </div>
          )}
        </div>

        <div className="quiz-questions-list">
          {quiz.map((q, qIdx) => {
            const chosen = selectedAnswers[qIdx];
            return (
              <div key={qIdx} className="quiz-question-card">
                <p className="quiz-q-text">
                  <span className="q-num">Q{qIdx + 1}.</span> {q.question}
                </p>

                <div className="quiz-options-grid">
                  {q.options.map((opt, optIdx) => {
                    const isSelected = chosen === optIdx;
                    const isCorrect = q.correctIndex === optIdx;
                    let stateClass = "";
                    if (submittedQuiz) {
                      if (isCorrect) stateClass = "opt-correct";
                      else if (isSelected) stateClass = "opt-wrong";
                    } else if (isSelected) {
                      stateClass = "opt-selected";
                    }

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        className={`quiz-option-btn ${stateClass}`}
                        onClick={() => handleSelectOption(qIdx, optIdx)}
                      >
                        <span className="opt-letter">
                          {String.fromCharCode(65 + optIdx)}
                        </span>
                        <span className="opt-label">{opt}</span>
                        {submittedQuiz && isCorrect && (
                          <CheckCircle2 size={16} className="opt-status-icon" />
                        )}
                        {submittedQuiz && isSelected && !isCorrect && (
                          <XCircle size={16} className="opt-status-icon" />
                        )}
                      </button>
                    );
                  })}
                </div>

                {submittedQuiz && (
                  <p className="quiz-explanation">
                    <strong>Explanation:</strong> {q.explanation}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <div className="quiz-footer">
          {!submittedQuiz ? (
            <button
              type="button"
              className="btn-primary"
              disabled={answeredCount < quiz.length}
              onClick={() => setSubmittedQuiz(true)}
            >
              <span>
                Check Answers ({answeredCount}/{quiz.length} answered)
              </span>
            </button>
          ) : (
            <button type="button" className="btn-secondary" onClick={handleResetQuiz}>
              <RotateCcw size={16} />
              <span>Retry Quiz</span>
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
