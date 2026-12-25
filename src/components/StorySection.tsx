import { weddingConfig } from '../config/wedding';

export function StorySection() {
  const { story } = weddingConfig;

  return (
    <section
      id="section-story"
      data-scene-section="story"
      className="editorial-section editorial-section--forest"
      aria-labelledby="heading-story"
    >
      <div className="editorial-container">
        <header className="section-header section-header--split" data-reveal="editorial">
          <div>
            <p className="eyebrow eyebrow--champagne" data-reveal-item>
              {story.eyebrow}
            </p>
            <h2 id="heading-story" className="section-heading section-heading--light" data-reveal-item>
              {story.heading}
            </h2>
          </div>
          <p className="section-lead section-lead--light" data-reveal-item>
            {story.lead}
          </p>
        </header>

        <div className="story-chapters">
          {story.milestones.map((item, idx) => {
            const variant =
              idx === 0
                ? 'story-chapter--wide'
                : idx === 1
                  ? 'story-chapter--asymmetric'
                  : 'story-chapter--closing';

            return (
              <article key={item.year} className={`story-chapter ${variant}`}>
                <figure className="story-chapter__media" data-reveal="mask">
                  <img
                    src={item.photo}
                    alt={item.photoAlt}
                    width={item.aspect === 'landscape' ? 1152 : 825}
                    height={item.aspect === 'landscape' ? 864 : 1100}
                    loading="lazy"
                    decoding="async"
                  />
                </figure>

                <div className="story-chapter__copy" data-reveal="editorial">
                  <div className="story-chapter__year-row" data-reveal-item>
                    <span className="story-chapter__year">{item.year}</span>
                    <span className="story-chapter__loc">{item.location}</span>
                  </div>
                  <h3 className="story-chapter__title" data-reveal-item>
                    {item.title}
                  </h3>
                  <p className="story-chapter__body" data-reveal-item>
                    {item.body}
                  </p>
                </div>
              </article>
            );
          })}
        </div>
      </div>
    </section>
  );
}
