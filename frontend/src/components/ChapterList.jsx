import { ArrowLeft, ArrowRight, BookOpen, CheckCircle2, Search, PlayCircle } from "lucide-react";

const BRANCHES = ["All", "Physical", "Inorganic", "Organic", "General"];

/**
 * Displays all chapters for the selected class with live search & branch filtering.
 */
export default function ChapterList({
  classInfo,
  chapters,
  searchTerm,
  onSearchChange,
  activeBranch,
  onBranchChange,
  completedIds,
  onSelectChapter,
  onBackToClasses,
}) {
  const availableBranches = BRANCHES.filter(
    (b) =>
      b === "All" ||
      chapters.some((ch) => ch.branch.toLowerCase() === b.toLowerCase()) ||
      activeBranch === b
  );

  return (
    <section className="page-section">
      <div className="top-nav-row">
        <button type="button" className="btn-ghost" onClick={onBackToClasses}>
          <ArrowLeft size={16} />
          <span>All Classes</span>
        </button>
      </div>

      <div
        className="class-banner glass-panel"
        style={{ "--card-accent": classInfo?.accent || "#22d3ee" }}
      >
        <div className="class-banner-badge">
          <span className="banner-atomic">{classInfo?.atomicNumber}</span>
          <span className="banner-roman">{classInfo?.roman}</span>
        </div>
        <div className="class-banner-text">
          <h2>{classInfo?.name} Chemistry</h2>
          <p>{classInfo?.description}</p>
        </div>
      </div>

      <div className="chapters-toolbar">
        <div className="search-input-wrap">
          <Search size={17} className="search-icon" />
          <input
            type="text"
            className="search-input"
            placeholder="Search chapters, topics, or reactions..."
            value={searchTerm}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        <div className="branch-pills" role="tablist" aria-label="Chemistry branch filter">
          {availableBranches.map((branch) => (
            <button
              key={branch}
              type="button"
              role="tab"
              aria-selected={activeBranch === branch}
              className={`branch-pill ${activeBranch === branch ? "active" : ""}`}
              onClick={() => onBranchChange(branch)}
            >
              {branch}
            </button>
          ))}
        </div>
      </div>

      {chapters.length === 0 ? (
        <div className="empty-state glass-panel">
          <p>No chapters matched your search. Try clearing the filter.</p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              onSearchChange("");
              onBranchChange("All");
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="chapters-list">
          {chapters.map((ch) => {
            const isDone = completedIds.includes(ch.id);
            return (
              <button
                key={ch.id}
                type="button"
                className={`chapter-row-card glass-panel ${isDone ? "chapter-done" : ""}`}
                onClick={() => onSelectChapter(ch)}
              >
                <div className="chapter-num-badge">
                  <span>Ch {String(ch.chapterNumber).padStart(2, "0")}</span>
                </div>

                <div className="chapter-row-body">
                  <div className="chapter-row-top">
                    <h3 className="chapter-row-title">{ch.title}</h3>
                    <span className={`branch-badge branch-${ch.branch.toLowerCase()}`}>
                      {ch.branch}
                    </span>
                    {isDone && (
                      <span className="completed-badge">
                        <CheckCircle2 size={14} />
                        Completed
                      </span>
                    )}
                  </div>
                  <p className="chapter-row-summary">{ch.summary}</p>
                  <div className="chapter-row-meta">
                    <span>
                      <PlayCircle size={14} /> Video ({ch.video.duration})
                    </span>
                    <span>
                      <BookOpen size={14} /> Notes PDF ({ch.notes.pages} pages)
                    </span>
                  </div>
                </div>

                <div className="chapter-row-arrow">
                  <span>Open</span>
                  <ArrowRight size={17} />
                </div>
              </button>
            );
          })}
        </div>
      )}
    </section>
  );
}
