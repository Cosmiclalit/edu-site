import { ArrowRight } from "lucide-react";
import ClassIllustration from "./ClassIllustration";

/**
 * PW-style 2x2 category boxes for Class 9 (Purple), Class 10 (Green),
 * Class 11 (Blue), and Class 12 (Red) with subtle 3D flip on hover.
 */
export default function ClassGrid({
  classes,
  selectedClassId,
  onSelectClass,
}) {
  return (
    <section className="classes-section" aria-label="Chemistry Classes">
      <div className="pw-grid">
        {classes.map((cls) => {
          const isActive = selectedClassId === cls.id;
          const hasPractical = cls.id === "11" || cls.id === "12";

          return (
            <div
              key={cls.id}
              className={`pw-card theme-${cls.colorName || "purple"} ${
                isActive ? "pw-card-active" : ""
              }`}
              style={{
                "--card-accent": cls.accent,
                "--card-pastel": cls.pastel,
              }}
              onClick={() => onSelectClass(cls.id, "courses")}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectClass(cls.id, "courses");
                }
              }}
            >
              <div className="pw-card-left">
                <h2 className="pw-card-title">{cls.name}</h2>

                <div className="pw-pills-wrap">
                  <button
                    type="button"
                    className="pw-pill"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectClass(cls.id, "courses");
                    }}
                  >
                    View Courses
                  </button>
                  <button
                    type="button"
                    className="pw-pill"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectClass(cls.id, "courses");
                    }}
                  >
                    YouTube Video
                  </button>
                  <button
                    type="button"
                    className="pw-pill"
                    onClick={(e) => {
                      e.stopPropagation();
                      onSelectClass(cls.id, "courses");
                    }}
                  >
                    Notes
                  </button>

                  {hasPractical && (
                    <button
                      type="button"
                      className="pw-pill pw-pill-practical"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectClass(cls.id, "practical");
                      }}
                    >
                      Practical (1–10)
                    </button>
                  )}
                </div>

                <div className="pw-card-cta">
                  <span>View Courses</span>
                  <span className="pw-arrow-circle">
                    <ArrowRight size={16} />
                  </span>
                </div>
              </div>

              <div className="pw-card-right" aria-hidden="true">
                <div className="pw-pastel-arc" />
                <div className="pw-illustration-wrap">
                  <ClassIllustration classId={cls.id} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
