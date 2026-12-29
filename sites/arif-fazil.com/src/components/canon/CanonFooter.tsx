/**
 * CanonFooter — THE one footer for ATLAS shells. Creed + canon/map/evidence
 * pointers + provenance line. Aligned to ORTHOGONAL ZEN tokens.
 */
import { brand } from '@/data/navCanon';

export function CanonFooter() {
  return (
    <footer className="atlas-footer">
      <span>
        {brand.label} · <em>{brand.creed}</em>
      </span>
      <span className="atlas-footer-links">
        <a href="/words/">canon · /words</a>
        <a href="/map/">map</a>
        <a href="/999/">999</a>
      </span>
      <span>arifOS Federation · F1–F13 · forged, not given</span>
    </footer>
  );
}
