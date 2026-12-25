import { weddingConfig } from '../config/wedding';

interface StaticFallbackSceneProps {
  stage: 'sealed' | 'opening' | 'entered';
  twilightProgress: number;
  reason?: string;
}

/**
 * Lightweight 2D architectural fallback & instant cover poster.
 * Guarantees full invitation legibility and atmosphere when WebGL is unavailable,
 * disabled, or while the 3D scene warms up on slow mobile connections.
 */
export function StaticFallbackScene({
  stage,
  twilightProgress,
  reason,
}: StaticFallbackSceneProps) {
  const isEntered = stage === 'entered';
  const isOpening = stage === 'opening';

  return (
    <div
      className="fallback-stage"
      data-stage={stage}
      data-fallback-reason={reason ?? 'poster'}
      aria-hidden="true"
    >
      {/* Closed Gebyok Cover Poster (telaga.webp) */}
      <img
        src={weddingConfig.opening.fallbackCoverImage}
        alt=""
        className={`fallback-layer fallback-layer--cover ${
          isOpening ? 'is-opening' : isEntered ? 'is-hidden' : ''
        }`}
        loading="eager"
        decoding="async"
      />

      {/* Entered Joglo Pendopo Courtyard View */}
      <img
        src={weddingConfig.opening.fallbackPendopoImage}
        alt=""
        className={`fallback-layer fallback-layer--pendopo ${
          isOpening || isEntered ? 'is-visible' : ''
        }`}
        style={{
          filter: `brightness(${1 - twilightProgress * 0.34}) saturate(${1 + twilightProgress * 0.14})`,
        }}
        loading="eager"
        decoding="async"
      />

      {/* Subtle warm golden / evening atmospheric glaze */}
      <div
        className="fallback-glaze"
        style={{
          opacity: 0.35 + twilightProgress * 0.45,
        }}
      />
    </div>
  );
}
