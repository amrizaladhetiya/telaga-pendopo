import { RotateCcw } from 'lucide-react';
import { weddingConfig } from '../config/wedding';
import { HeritageDivider, MonogramSeal } from './Ornaments';

interface ClosingSectionProps {
  onReplayGate: () => void;
}

export function ClosingSection({ onReplayGate }: ClosingSectionProps) {
  const { closing, series, opening } = weddingConfig;

  return (
    <section
      id="section-closing"
      data-scene-section="closing"
      className="section-closing"
      aria-labelledby="heading-closing"
    >
      <div className="section-closing__scrim" aria-hidden="true" />

      <div className="section-closing__inner" data-reveal="editorial">
        <MonogramSeal monogram={weddingConfig.monogram} size="sm" className="section-closing__seal" />

        <p className="eyebrow eyebrow--champagne" data-reveal-item>
          {closing.eyebrow}
        </p>

        <blockquote id="heading-closing" className="section-closing__message" data-reveal-item>
          {closing.message}
        </blockquote>

        <p className="section-closing__gratitude" data-reveal-item>
          {closing.gratitude}
        </p>

        <HeritageDivider tone="light" align="center" />

        <p className="section-closing__signature" data-reveal-item>
          {closing.coupleSignature}
        </p>
        <p className="section-closing__date" data-reveal-item>
          {closing.dateFooter}
        </p>

        <div className="section-closing__actions" data-reveal-item>
          <button
            type="button"
            className="btn-editorial btn-editorial--outline-light"
            onClick={onReplayGate}
          >
            <RotateCcw size={14} strokeWidth={1.6} aria-hidden="true" />
            <span>{opening.replayLabel}</span>
          </button>
        </div>

        <footer className="section-closing__colophon">
          <span>
            {series.brand} · Javanese Heritage Series — {series.templateName} v{series.version}
          </span>
        </footer>
      </div>
    </section>
  );
}
