import { useCallback, useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';
import { weddingConfig } from '../config/wedding';

export function GallerySection() {
  const { gallery } = weddingConfig;
  const photos = gallery.photos;
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const touchStartX = useRef<number | null>(null);
  const lastTriggerRef = useRef<HTMLButtonElement | null>(null);
  const closeBtnRef = useRef<HTMLButtonElement | null>(null);

  const openLightbox = (index: number, triggerEl: HTMLButtonElement) => {
    lastTriggerRef.current = triggerEl;
    setActiveIndex(index);
  };

  const closeLightbox = useCallback(() => {
    setActiveIndex(null);
    window.requestAnimationFrame(() => {
      lastTriggerRef.current?.focus();
    });
  }, []);

  const showPrev = useCallback(() => {
    setActiveIndex((cur) => {
      if (cur === null) return null;
      return (cur - 1 + photos.length) % photos.length;
    });
  }, [photos.length]);

  const showNext = useCallback(() => {
    setActiveIndex((cur) => {
      if (cur === null) return null;
      return (cur + 1) % photos.length;
    });
  }, [photos.length]);

  useEffect(() => {
    if (activeIndex === null) return;
    closeBtnRef.current?.focus();

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault();
        closeLightbox();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        showPrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        showNext();
      }
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [activeIndex, closeLightbox, showPrev, showNext]);

  const activePhoto = activeIndex !== null ? photos[activeIndex] : null;

  return (
    <section
      id="section-gallery"
      data-scene-section="gallery"
      className="editorial-section editorial-section--ivory"
      aria-labelledby="heading-gallery"
    >
      <div className="editorial-container">
        <header className="section-header section-header--split" data-reveal="editorial">
          <div>
            <p className="eyebrow" data-reveal-item>
              {gallery.eyebrow}
            </p>
            <h2 id="heading-gallery" className="section-heading" data-reveal-item>
              {gallery.heading}
            </h2>
          </div>
          <p className="section-lead" data-reveal-item>
            {gallery.lead}
          </p>
        </header>

        <div className="gallery-editorial-grid">
          {photos.map((photo, index) => (
            <figure
              key={photo.id}
              className={`gallery-item gallery-item--${photo.orientation} gallery-item--slot-${index}`}
            >
              <button
                type="button"
                className="gallery-item__trigger"
                onClick={(e) => openLightbox(index, e.currentTarget)}
                aria-label={`Perbesar foto ${index + 1} dari ${photos.length}: ${photo.caption}`}
              >
                <img
                  src={photo.src}
                  alt={photo.alt}
                  loading="lazy"
                  decoding="async"
                />
              </button>
              <figcaption className="gallery-item__caption">{photo.caption}</figcaption>
            </figure>
          ))}
        </div>
      </div>

      {/* Accessible Fullscreen Lightbox rendered via portal above all fixed layers */}
      {activePhoto !== null &&
        activeIndex !== null &&
        createPortal(
          <div
            className="lightbox"
            role="dialog"
            aria-modal="true"
            aria-label={`Galeri foto ${activeIndex + 1} dari ${photos.length}`}
            onClick={(e) => {
              if (e.target === e.currentTarget) closeLightbox();
            }}
            onTouchStart={(e) => {
              touchStartX.current = e.touches[0]?.clientX ?? null;
            }}
            onTouchEnd={(e) => {
              if (touchStartX.current === null) return;
              const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
              const delta = endX - touchStartX.current;
              touchStartX.current = null;
              if (Math.abs(delta) > 42) {
                if (delta > 0) showPrev();
                else showNext();
              }
            }}
          >
            <div className="lightbox__topbar">
              <span className="lightbox__counter">
                {activeIndex + 1} / {photos.length}
              </span>
              <button
                ref={closeBtnRef}
                type="button"
                className="lightbox__icon-btn"
                onClick={closeLightbox}
                aria-label="Tutup pratinjau foto"
              >
                <X size={20} strokeWidth={1.6} aria-hidden="true" />
              </button>
            </div>

            <div className="lightbox__stage">
              <button
                type="button"
                className="lightbox__nav lightbox__nav--prev"
                onClick={showPrev}
                aria-label="Foto sebelumnya"
              >
                <ChevronLeft size={24} strokeWidth={1.5} aria-hidden="true" />
              </button>

              <figure className="lightbox__figure">
                <img
                  key={activePhoto.id}
                  src={activePhoto.src}
                  alt={activePhoto.alt}
                  className="lightbox__image"
                />
                <figcaption className="lightbox__caption">{activePhoto.caption}</figcaption>
              </figure>

              <button
                type="button"
                className="lightbox__nav lightbox__nav--next"
                onClick={showNext}
                aria-label="Foto berikutnya"
              >
                <ChevronRight size={24} strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>
          </div>,
          document.body,
        )}
    </section>
  );
}
