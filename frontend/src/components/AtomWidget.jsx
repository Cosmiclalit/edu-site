/**
 * Interactive Atom widget with rotating nucleus, orbiting electrons,
 * and luminous purple glow on cursor hover.
 */
export default function AtomWidget() {
  return (
    <div
      className="left-atom-badge"
      title="Interactive Chemistry Atom"
      aria-label="Rotating Chemistry Atom"
    >
      <div className="atom-halo" aria-hidden="true" />

      <span className="atom-ring ring-a">
        <span className="atom-electron el-a" />
      </span>
      <span className="atom-ring ring-b">
        <span className="atom-electron el-b" />
      </span>
      <span className="atom-ring ring-c">
        <span className="atom-electron el-c" />
      </span>

      <div className="atom-nucleus" aria-hidden="true">
        <span className="nuc-dot n1" />
        <span className="nuc-dot n2" />
        <span className="nuc-dot n3" />
        <span className="nuc-dot n4" />
      </div>
    </div>
  );
}
