import { useState } from "react";
import { Atom, ArrowRight, FlaskConical, Sparkles, BookOpen, PlayCircle } from "lucide-react";

const CHEM_FACTS = [
  "Did you know? Carbon can form over 10 million known compounds thanks to catenation!",
  "Water expands when it freezes because hydrogen bonds form an open hexagonal lattice.",
  "A single drop of water contains roughly 1.67 x 10^21 H2O molecules.",
  "Gold's yellow colour comes from relativistic effects on its 5d and 6s electrons!",
];

/**
 * First landing page: displays "Chemistry by Nand Kishore Shivhare"
 * and a prominent "View Content" button with interactive atom visuals.
 */
export default function LandingPage({ onViewContent, totalChapters }) {
  const [factIndex, setFactIndex] = useState(0);
  const [pulseAtom, setPulseAtom] = useState(false);

  const handleAtomClick = () => {
    setPulseAtom(true);
    setFactIndex((prev) => (prev + 1) % CHEM_FACTS.length);
    setTimeout(() => setPulseAtom(false), 500);
  };

  return (
    <main className="landing-container">
      <div className="landing-card glass-panel">
        <button
          type="button"
          className={`bohr-atom-widget ${pulseAtom ? "atom-pulse" : ""}`}
          onClick={handleAtomClick}
          title="Click the atom to cycle a Chemistry fact!"
        >
          <span className="orbit orbit-1">
            <span className="electron e1" />
          </span>
          <span className="orbit orbit-2">
            <span className="electron e2" />
          </span>
          <span className="orbit orbit-3">
            <span className="electron e3" />
          </span>
          <span className="nucleus">
            <Atom size={28} />
          </span>
        </button>

        <div className="teacher-pill">
          <FlaskConical size={15} />
          <span>Interactive Chemistry Portal · Classes 9, 10, 11 & 12</span>
        </div>

        <h1 className="hero-title">
          Chemistry by <span className="gradient-text">Nand Kishore Shivhare</span>
        </h1>

        <p className="hero-subtitle">
          Clear concepts, structured NCERT chapter notes, curated YouTube video
          lectures, and interactive self-check quizzes designed for school and
          board success.
        </p>

        <div className="hero-cta-row">
          <button
            type="button"
            className="btn-primary btn-view-content"
            onClick={onViewContent}
          >
            <span>View Content</span>
            <ArrowRight size={20} />
          </button>
        </div>

        <div className="hero-highlights">
          <div className="highlight-chip">
            <PlayCircle size={16} />
            <span>YouTube Video Lectures</span>
          </div>
          <div className="highlight-chip">
            <BookOpen size={16} />
            <span>PDF Chapter Notes</span>
          </div>
          <div className="highlight-chip">
            <Sparkles size={16} />
            <span>{totalChapters} Chapters & Quizzes</span>
          </div>
        </div>

        <button
          type="button"
          className="chem-fact-banner"
          onClick={handleAtomClick}
        >
          <Sparkles size={15} className="fact-icon" />
          <span>{CHEM_FACTS[factIndex]}</span>
          <span className="fact-tap">Click for next fact</span>
        </button>
      </div>
    </main>
  );
}
