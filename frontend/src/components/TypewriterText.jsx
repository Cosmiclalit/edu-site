import { useState, useEffect } from "react";

const PHRASES = ["All Chapters", "Notes", "and Practicals"];

/**
 * Live typewriter animation that types each phrase character-by-character,
 * pauses, deletes it, and moves to the next phrase in a smooth loop.
 */
export default function TypewriterText() {
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [charCount, setCharCount] = useState(0);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    const current = PHRASES[phraseIndex];

    if (!isDeleting && charCount === current.length) {
      const pauseTimer = setTimeout(() => setIsDeleting(true), 1200);
      return () => clearTimeout(pauseTimer);
    }

    if (isDeleting && charCount === 0) {
      const nextTimer = setTimeout(() => {
        setIsDeleting(false);
        setPhraseIndex((prev) => (prev + 1) % PHRASES.length);
      }, 320);
      return () => clearTimeout(nextTimer);
    }

    const speed = isDeleting ? 48 : 85;
    const tick = setTimeout(() => {
      setCharCount((prev) => prev + (isDeleting ? -1 : 1));
    }, speed);

    return () => clearTimeout(tick);
  }, [charCount, isDeleting, phraseIndex]);

  const visibleText = PHRASES[phraseIndex].slice(0, charCount);

  return (
    <p className="typewriter-line" aria-live="polite">
      <span className="typewriter-text">{visibleText}</span>
      <span className="typewriter-cursor" aria-hidden="true">
        |
      </span>
    </p>
  );
}
