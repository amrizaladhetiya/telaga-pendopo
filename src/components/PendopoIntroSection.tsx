import { ArrowDown } from 'lucide-react';
import { weddingConfig } from '../config/wedding';
import { HeritageDivider } from './Ornaments';

interface PendopoIntroSectionProps {
  guestName: string;
  isPersonalizedGuest: boolean;
  revealed: boolean;
}

export function PendopoIntroSection({
  guestName,
  isPersonalizedGuest,
  revealed,
}: PendopoIntroSectionProps) {
  const scrollToCouple = () => {
    const el = document.getElementById('section-couple');
    el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <section
      id="section-intro"
      data-scene-section="intro"
      className={`section-intro ${revealed ? 'is-revealed' : ''}`}
      aria-label="Pembukaan Pendopo"
    >
      <div className="section-intro__scrim" aria-hidden="true" />
      <div className="section-intro__inner">
        <p className="eyebrow eyebrow--light">{weddingConfig.intro.eyebrow}</p>
        <h2 className="section-intro__title">{weddingConfig.opening.coupleTitle}</h2>
        <p className="section-intro__subtitle">
          {weddingConfig.opening.dateDisplay} · {weddingConfig.opening.locationShort}
        </p>

        <HeritageDivider tone="light" align="center" />

        {isPersonalizedGuest && (
          <p className="section-intro__guest-greeting">
            Yth. <strong>{guestName}</strong>
          </p>
        )}

        <p className="section-intro__message">{weddingConfig.intro.message}</p>

        <button
          type="button"
          className="scroll-cue"
          onClick={scrollToCouple}
        >
          <span>{weddingConfig.intro.scrollCue}</span>
          <ArrowDown size={15} strokeWidth={1.5} aria-hidden="true" />
        </button>
      </div>
    </section>
  );
}
