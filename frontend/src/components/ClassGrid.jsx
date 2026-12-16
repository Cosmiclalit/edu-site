import { ArrowRight, CheckCircle2, Layers } from "lucide-react";

/**
 * Displays the 4 sections: Class 9, Class 10, Class 11, and Class 12
 * styled as interactive Periodic Element cards.
 */
export default function ClassGrid({
  classes,
  chaptersByClass,
  completedIds,
  onSelectClass,
}) {
  return (
    <section className="page-section">
      <div className="section-header">
        <div className="section-eyebrow">
          <Layers size={15} />
          <span>Select Your Class</span>
        </div>
        <h2 className="section-title">Choose a Class to Begin Learning</h2>
        <p className="section-subtitle">
          Every class contains complete NCERT chapters with YouTube video
          lectures, downloadable PDF notes, key formulas, and practice quizzes.
        </p>
      </div>

      <div className="classes-grid">
        {classes.map((cls) => {
          const classChapters = chaptersByClass[cls.id] || [];
          const doneCount = classChapters.filter((ch) =>
            completedIds.includes(ch.id)
          ).length;
          const totalCount = cls.chapterCount || classChapters.length;
          const progressPct =
            totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

          return (
            <button
              key={cls.id}
              type="button"
              className="class-element-card glass-panel"
              style={{ "--card-accent": cls.accent }}
              onClick={() => onSelectClass(cls.id)}
            >
              <div className="element-top-row">
                <span className="atomic-num">{cls.atomicNumber}</span>
                <span className="element-tag">{cls.elementName}</span>
              </div>

              <div className="element-symbol-row">
                <div className="element-symbol-box">{cls.roman}</div>
                <div className="element-title-wrap">
                  <h3 className="class-card-title">{cls.name}</h3>
                  <p className="class-card-tagline">{cls.tagline}</p>
                </div>
              </div>

              <p className="class-card-desc">{cls.description}</p>

              <div className="class-card-footer">
                <div className="progress-meta">
                  <span className="chapter-count-pill">
                    {totalCount} Chapters
                  </span>
                  {doneCount > 0 && (
                    <span className="done-pill">
                      <CheckCircle2 size={14} />
                      {doneCount}/{totalCount} Done
                    </span>
                  )}
                </div>

                <span className="enter-class-cta">
                  <span>Open Chapters</span>
                  <ArrowRight size={16} />
                </span>
              </div>

              <div className="class-progress-track" aria-hidden="true">
                <div
                  className="class-progress-fill"
                  style={{ width: `${progressPct}%` }}
                />
              </div>
            </button>
          );
        })}
      </div>
    </section>
  );
}
