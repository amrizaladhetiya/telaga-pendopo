import { RotateCcw } from 'lucide-react';
import { weddingConfig } from '../config/wedding';
import { AudioControl } from './AudioControl';

interface SceneNavProps {
  activeSection: string;
  onReplayGate: () => void;
}

const NAV_ITEMS = [
  { id: 'intro', label: 'Pendopo' },
  { id: 'couple', label: 'Mempelai' },
  { id: 'story', label: 'Kisah' },
  { id: 'events', label: 'Acara' },
  { id: 'gallery', label: 'Galeri' },
  { id: 'rsvp', label: 'Kehadiran' },
];

export function SceneNav({ activeSection, onReplayGate }: SceneNavProps) {
  const scrollToSection = (id: string) => {
    const target = document.getElementById(`section-${id}`);
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <nav className="scene-nav" aria-label="Navigasi bagian undangan">
      <div className="scene-nav__brand">
        <span className="scene-nav__monogram">{weddingConfig.monogram}</span>
        <span className="scene-nav__series">{weddingConfig.series.brand}</span>
      </div>

      <ul className="scene-nav__links">
        {NAV_ITEMS.map((item) => (
          <li key={item.id}>
            <button
              type="button"
              className={`scene-nav__link ${
                activeSection === item.id ? 'is-active' : ''
              }`}
              onClick={() => scrollToSection(item.id)}
              aria-current={activeSection === item.id ? 'location' : undefined}
            >
              {item.label}
            </button>
          </li>
        ))}
      </ul>

      <div className="scene-nav__actions">
        <AudioControl />
        <button
          type="button"
          className="scene-utility-btn"
          onClick={onReplayGate}
          title={weddingConfig.opening.replayLabel}
          aria-label={weddingConfig.opening.replayLabel}
        >
          <RotateCcw size={14} strokeWidth={1.6} aria-hidden="true" />
          <span className="scene-utility-btn__label">Gerbang</span>
        </button>
      </div>
    </nav>
  );
}
