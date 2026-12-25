import { CalendarPlus, MapPin } from 'lucide-react';
import { weddingConfig } from '../config/wedding';
import { useCountdown } from '../hooks/useCountdown';
import { padTwo } from '../utils/countdown';
import { buildGoogleCalendarUrl } from '../utils/calendar';
import { GununganCrest, HeritageDivider } from './Ornaments';

export function WeddingDaySection() {
  const { events } = weddingConfig;
  const countdown = useCountdown(events.targetIso);
  const googleCalendarUrl = buildGoogleCalendarUrl(weddingConfig);

  return (
    <section
      id="section-events"
      data-scene-section="events"
      className="editorial-section editorial-section--sand"
      aria-labelledby="heading-events"
    >
      <div className="editorial-container">
        {/* Letterpress Printed Invitation Stationery Sheet */}
        <div className="stationery-sheet" data-reveal="editorial">
          <div className="stationery-sheet__inner">
            <div className="stationery-sheet__header" data-reveal-item>
              <GununganCrest className="stationery-sheet__crest" />
              <p className="eyebrow">{events.eyebrow}</p>
              <h2 id="heading-events" className="stationery-sheet__date">
                {events.heading}
              </h2>
              <p className="stationery-sheet__venue-line">
                {events.venueName} — {events.cityProvince}
              </p>
            </div>

            {/* Quiet Typographic Countdown integrated like printed ephemera (never 4 dashboard cards) */}
            <div
              className="stationery-countdown"
              aria-live="polite"
              data-reveal-item
            >
              {countdown.isComplete ? (
                <p className="stationery-countdown__status">
                  {countdown.isSameJakartaDay
                    ? 'Hari bahagia telah tiba — selamat datang di Pendopo.'
                    : 'Rangkaian acara pernikahan telah dilangsungkan dengan penuh syukur.'}
                </p>
              ) : (
                <>
                  <p className="stationery-countdown__label">
                    Menuju Akad Nikah ({events.timezoneLabel})
                  </p>
                  <dl className="stationery-countdown__grid">
                    <div className="stationery-countdown__unit">
                      <dt>Hari</dt>
                      <dd>{countdown.days}</dd>
                    </div>
                    <div className="stationery-countdown__unit">
                      <dt>Jam</dt>
                      <dd>{padTwo(countdown.hours)}</dd>
                    </div>
                    <div className="stationery-countdown__unit">
                      <dt>Menit</dt>
                      <dd>{padTwo(countdown.minutes)}</dd>
                    </div>
                    <div className="stationery-countdown__unit">
                      <dt>Detik</dt>
                      <dd>{padTwo(countdown.seconds)}</dd>
                    </div>
                  </dl>
                </>
              )}
            </div>

            <HeritageDivider tone="gold" align="center" />

            {/* Two Formal Schedule Columns Separated by a Fine Hairline */}
            <div className="stationery-schedule" data-reveal-item>
              {events.items.map((item) => (
                <article key={item.id} className="stationery-schedule__item">
                  <p className="stationery-schedule__kind">{item.title}</p>
                  <p className="stationery-schedule__date">{item.dateLabel}</p>
                  <p className="stationery-schedule__time">{item.timeLabel}</p>
                  <p className="stationery-schedule__sub">{item.subtitle}</p>
                  <p className="stationery-schedule__room">{item.venueRoom}</p>
                  {item.dressCode && (
                    <p className="stationery-schedule__note">Busana: {item.dressCode}</p>
                  )}
                </article>
              ))}
            </div>

            {/* Shared Venue Address & Action Links */}
            <footer className="stationery-footer" data-reveal-item>
              <address className="stationery-address">
                <strong>{events.venueName}</strong>
                <span>{events.venueAddress}</span>
                <span>{events.cityProvince}</span>
              </address>

              <div className="stationery-actions">
                <a
                  href={events.mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-editorial btn-editorial--primary"
                >
                  <MapPin size={15} strokeWidth={1.6} aria-hidden="true" />
                  <span>Buka Google Maps</span>
                </a>
                <a
                  href={googleCalendarUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn-editorial btn-editorial--outline"
                >
                  <CalendarPlus size={15} strokeWidth={1.6} aria-hidden="true" />
                  <span>Simpan ke Kalender</span>
                </a>
              </div>
            </footer>
          </div>
        </div>
      </div>
    </section>
  );
}
