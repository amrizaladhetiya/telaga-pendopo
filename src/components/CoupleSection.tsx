import { weddingConfig, type PersonProfile } from '../config/wedding';
import { HeritageDivider } from './Ornaments';

function renderProfileMeta(person: PersonProfile) {
  return (
    <div className="couple-spread__meta" data-reveal="editorial">
      <p className="couple-spread__role" data-reveal-item>
        {person.roleLabel}
      </p>
      <h3 className="couple-spread__name" data-reveal-item>
        {person.fullName}
      </h3>
      {weddingConfig.features.showParentNames && (
        <p className="couple-spread__parents" data-reveal-item>
          <span className="couple-spread__order">{person.childOrder}</span>
          <span>
            {person.fatherName} &amp; {person.motherName}
          </span>
        </p>
      )}
      <p className="couple-spread__bio" data-reveal-item>
        {person.bio}
      </p>
      {weddingConfig.features.showSocialLinks && person.instagramHandle && (
        <a
          href={`https://instagram.com/${person.instagramHandle}`}
          target="_blank"
          rel="noopener noreferrer"
          className="editorial-inline-link"
          data-reveal-item
        >
          @{person.instagramHandle}
        </a>
      )}
    </div>
  );
}

export function CoupleSection() {
  const { bride, groom } = weddingConfig;

  return (
    <section
      id="section-couple"
      data-scene-section="couple"
      className="editorial-section editorial-section--ivory"
      aria-labelledby="heading-couple"
    >
      <div className="editorial-container">
        <header className="section-header section-header--left" data-reveal="editorial">
          <p className="eyebrow" data-reveal-item>
            MEMPELAI
          </p>
          <h2 id="heading-couple" className="section-heading" data-reveal-item>
            Dua Keluarga yang Bersatu dalam Restu
          </h2>
        </header>

        {/* Spread 01 — Bride: Large Left Portrait + Offset Right Editorial Column */}
        <article className="couple-spread couple-spread--bride">
          <figure className="couple-spread__figure couple-spread__figure--bride" data-reveal="mask">
            <img
              src={bride.photo}
              alt={bride.photoAlt}
              width={825}
              height={1100}
              loading="lazy"
              decoding="async"
            />
            <figcaption className="editorial-caption">{bride.originCity}</figcaption>
          </figure>

          <div className="couple-spread__aside couple-spread__aside--bride">
            {renderProfileMeta(bride)}
          </div>
        </article>

        <div className="couple-conjunction" aria-hidden="true">
          <HeritageDivider tone="wood" align="center" />
        </div>

        {/* Spread 02 — Groom: Inverted Asymmetric Editorial Rhythm */}
        <article className="couple-spread couple-spread--groom">
          <div className="couple-spread__aside couple-spread__aside--groom">
            {renderProfileMeta(groom)}
          </div>

          <figure className="couple-spread__figure couple-spread__figure--groom" data-reveal="mask">
            <img
              src={groom.photo}
              alt={groom.photoAlt}
              width={825}
              height={1100}
              loading="lazy"
              decoding="async"
            />
            <figcaption className="editorial-caption">{groom.originCity}</figcaption>
          </figure>
        </article>
      </div>
    </section>
  );
}
