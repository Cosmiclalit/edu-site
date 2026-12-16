import { useState } from "react";
import { X, Atom } from "lucide-react";
import { ESSENTIAL_ELEMENTS } from "../data/elementsData";

/**
 * Interactive Chemistry Periodic Reference modal for quick element lookup.
 */
export default function PeriodicModal({ isOpen, onClose }) {
  const [selected, setSelected] = useState(ESSENTIAL_ELEMENTS[5]); // Default Carbon

  if (!isOpen) return null;

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card glass-panel modal-wide" onClick={(e) => e.stopPropagation()}>
        <div className="modal-header">
          <div className="modal-title-wrap">
            <Atom size={20} className="accent-icon" />
            <h3>Interactive Chemistry Elements Quick-Reference</h3>
          </div>
          <button type="button" className="icon-close-btn" onClick={onClose} aria-label="Close">
            <X size={20} />
          </button>
        </div>

        <div className="periodic-layout">
          <div className="elements-mini-grid">
            {ESSENTIAL_ELEMENTS.map((el) => (
              <button
                key={el.z}
                type="button"
                className={`mini-element-tile ${selected?.z === el.z ? "active" : ""}`}
                onClick={() => setSelected(el)}
              >
                <span className="tile-z">{el.z}</span>
                <span className="tile-sym">{el.symbol}</span>
                <span className="tile-name">{el.name}</span>
              </button>
            ))}
          </div>

          {selected && (
            <div className="element-inspector">
              <div className="inspector-badge">
                <span className="insp-z">Atomic No. {selected.z}</span>
                <span className="insp-cat">{selected.category}</span>
              </div>
              <div className="inspector-symbol-row">
                <div className="inspector-symbol">{selected.symbol}</div>
                <div>
                  <h4>{selected.name}</h4>
                  <p>Atomic Mass: {selected.mass} u</p>
                </div>
              </div>
              <div className="inspector-specs">
                <div>
                  <span>Electronic Config</span>
                  <code>{selected.config}</code>
                </div>
                <div>
                  <span>Common Valency</span>
                  <code>{selected.valency}</code>
                </div>
                <div>
                  <span>Syllabus Relevance</span>
                  <p>{selected.use}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
