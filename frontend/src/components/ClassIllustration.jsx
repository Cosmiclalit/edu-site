/**
 * Four distinct flat Chemistry SVG illustrations for Class 9 (Purple),
 * Class 10 (Green), Class 11 (Blue), and Class 12 (Red).
 */
export default function ClassIllustration({ classId }) {
  if (classId === "9") {
    // Purple: Atom & Molecule illustration
    return (
      <svg viewBox="0 0 110 110" className="card-illustration" aria-hidden="true">
        <ellipse cx="55" cy="55" rx="40" ry="16" fill="none" stroke="#8b5cf6" strokeWidth="2.8" transform="rotate(30 55 55)" />
        <ellipse cx="55" cy="55" rx="40" ry="16" fill="none" stroke="#a78bfa" strokeWidth="2.8" transform="rotate(-30 55 55)" />
        <ellipse cx="55" cy="55" rx="40" ry="16" fill="none" stroke="#7c3aed" strokeWidth="2.8" transform="rotate(90 55 55)" />
        <circle cx="55" cy="55" r="11" fill="#7c3aed" />
        <circle cx="51" cy="52" r="3.5" fill="#ddd6fe" />
        <circle cx="24" cy="36" r="4.5" fill="#f59e0b" />
        <circle cx="86" cy="36" r="4.5" fill="#10b981" />
        <circle cx="55" cy="95" r="4.5" fill="#ec4899" />
      </svg>
    );
  }

  if (classId === "10") {
    // Green: Conical Flask & Chemical Reaction illustration
    return (
      <svg viewBox="0 0 110 110" className="card-illustration" aria-hidden="true">
        <rect x="44" y="16" width="22" height="7" rx="3" fill="#15803d" />
        <path d="M47 23 L47 45 L25 84 Q22 90 29 92 L81 92 Q88 90 85 84 L63 45 L63 23 Z" fill="#ffffff" stroke="#16a34a" strokeWidth="3.2" strokeLinejoin="round" />
        <path d="M33 70 L77 70 L83 84 Q85 88 80 89 L30 89 Q25 88 27 84 Z" fill="#4ade80" />
        <circle cx="48" cy="79" r="3.5" fill="#ffffff" opacity="0.85" />
        <circle cx="62" cy="76" r="2.6" fill="#ffffff" opacity="0.85" />
        <circle cx="55" cy="59" r="3.2" fill="#22c55e" />
        <circle cx="59" cy="48" r="2.4" fill="#86efac" />
        <circle cx="52" cy="36" r="2.2" fill="#16a34a" />
      </svg>
    );
  }

  if (classId === "11") {
    // Blue: Laboratory Beaker & Benzene Ring Structure illustration
    return (
      <svg viewBox="0 0 110 110" className="card-illustration" aria-hidden="true">
        <polygon points="38,20 55,10 72,20 72,40 55,50 38,40" fill="#eff6ff" stroke="#2563eb" strokeWidth="3" />
        <circle cx="55" cy="30" r="8" fill="none" stroke="#60a5fa" strokeWidth="2.4" strokeDasharray="4 2" />
        <rect x="28" y="54" width="54" height="40" rx="7" fill="#ffffff" stroke="#2563eb" strokeWidth="3.2" />
        <path d="M31 73 L79 73 L79 88 Q79 92 74 92 L36 92 Q31 92 31 88 Z" fill="#60a5fa" />
        <line x1="36" y1="63" x2="45" y2="63" stroke="#1d4ed8" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="36" y1="71" x2="43" y2="71" stroke="#1d4ed8" strokeWidth="2.4" strokeLinecap="round" />
        <line x1="36" y1="79" x2="46" y2="79" stroke="#ffffff" strokeWidth="2.4" strokeLinecap="round" />
      </svg>
    );
  }

  // Red (Class 12): Test Tube Rack & Reaction Flask illustration
  return (
    <svg viewBox="0 0 110 110" className="card-illustration" aria-hidden="true">
      <rect x="22" y="79" width="66" height="8" rx="4" fill="#b91c1c" />
      <rect x="28" y="34" width="54" height="5" rx="2.5" fill="#dc2626" />
      <rect x="33" y="20" width="13" height="57" rx="6.5" fill="#ffffff" stroke="#dc2626" strokeWidth="2.8" />
      <path d="M34.5 52 L44.5 52 L44.5 70 Q44.5 75 39.5 75 Q34.5 75 34.5 70 Z" fill="#f87171" />
      <rect x="52" y="16" width="13" height="61" rx="6.5" fill="#ffffff" stroke="#dc2626" strokeWidth="2.8" />
      <path d="M53.5 45 L63.5 45 L63.5 70 Q63.5 75 58.5 75 Q53.5 75 53.5 70 Z" fill="#fb923c" />
      <rect x="71" y="24" width="13" height="53" rx="6.5" fill="#ffffff" stroke="#dc2626" strokeWidth="2.8" />
      <path d="M72.5 56 L82.5 56 L82.5 70 Q82.5 75 77.5 75 Q72.5 75 72.5 70 Z" fill="#ef4444" />
    </svg>
  );
}
