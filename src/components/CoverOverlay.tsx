import { weddingConfig } from '../config/wedding';
import { MonogramSeal } from './Ornaments';

interface CoverOverlayProps {
  stage: 'sealed' | 'opening' | 'entered';
  guestName: string;
  isLongGuestName: boolean;
  coverTextRef: React.RefObject<HTMLDivElement | null>;
  onOpenInvitation: () => void;
  onSkipAnimation: () => void;
}

export function CoverOverlay({
  stage,
  guestName,
  isLongGuestName,
  coverTextRef,
  onOpenInvitation,
  onSkipAnimation,
}: CoverOverlayProps) {
  if (stage === 'entered') return null;

  return (
    <div
      className={`cover-overlay ${stage === 'opening' ? 'cover-overlay--opening' : ''}`}
      role="region"
      aria-label="Sampul Undangan Pernikahan Laras dan Damar"
    >
      {/* Subtle architectural vignette preserving central gebyok woodcraft visibility */}
      <div className="cover-overlay__scrim" aria-hidden="true" />

      <div ref={coverTextRef} className="cover-overlay__content">
        <header className="cover-overlay__top">
          <MonogramSeal monogram={weddingConfig.monogram} size="md" />
          <p className="cover-overlay__eyebrow">{weddingConfig.opening.eyebrow}</p>
          <h1 className="cover-overlay__names">{weddingConfig.opening.coupleTitle}</h1>
          <p className="cover-overlay__date">
            <span>{weddingConfig.opening.dateDisplay}</span>
            <span className="cover-overlay__dot" aria-hidden="true">·</span>
            <span>{weddingConfig.opening.locationShort}</span>
          </p>
        </header>

        <footer className="cover-overlay__bottom">
          <div className="cover-overlay__guest">
            <span className="cover-overlay__guest-prefix">
              {weddingConfig.opening.guestPrefix}
            </span>
            <p
              className={`cover-overlay__guest-name ${
                isLongGuestName ? 'cover-overlay__guest-name--long' : ''
              }`}
            >
              {guestName}
            </p>
          </div>

          <button
            type="button"
            className="btn-ceremony"
            onClick={onOpenInvitation}
            disabled={stage === 'opening'}
          >
            <span>{weddingConfig.opening.ctaLabel}</span>
          </button>
        </footer>
      </div>

      {/* Unobtrusive Skip Animation control shown immediately during gate choreography */}
      {stage === 'opening' && (
        <button
          type="button"
          className="skip-animation-btn"
          onClick={onSkipAnimation}
        >
          {weddingConfig.opening.skipLabel}
        </button>
      )}
    </div>
  );
}
