import { useEffect, useState } from 'react';
import { Check, Copy, ExternalLink } from 'lucide-react';
import { weddingConfig } from '../config/wedding';
import {
  buildWhatsAppUrl,
  formatWhatsAppRsvpDraft,
  validateRsvp,
  type AttendanceStatus,
} from '../utils/whatsapp';

interface RsvpSectionProps {
  initialGuestName: string;
  isPersonalizedGuest: boolean;
}

export function RsvpSection({ initialGuestName, isPersonalizedGuest }: RsvpSectionProps) {
  const { rsvp, opening, features } = weddingConfig;

  const [guestName, setGuestName] = useState(isPersonalizedGuest ? initialGuestName : '');
  const [attendance, setAttendance] = useState<AttendanceStatus>('hadir');
  const [guestCount, setGuestCount] = useState<number>(1);
  const [message, setMessage] = useState('');
  const [errors, setErrors] = useState<Partial<Record<'guestName' | 'guestCount' | 'message', string>>>({});
  const [preparedDraft, setPreparedDraft] = useState<string | null>(null);
  const [copiedDraft, setCopiedDraft] = useState(false);

  useEffect(() => {
    if (isPersonalizedGuest && initialGuestName && !guestName) {
      setGuestName(initialGuestName);
    }
  }, [initialGuestName, isPersonalizedGuest, guestName]);

  const handlePrepareDraft = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const validation = validateRsvp(
      { guestName, attendance, guestCount, message },
      rsvp.maxGuests,
    );

    if (!validation.isValid) {
      setErrors(validation.errors);
      setPreparedDraft(null);
      return;
    }

    setErrors({});
    setCopiedDraft(false);
    const draft = formatWhatsAppRsvpDraft(
      { guestName, attendance, guestCount, message },
      opening.coupleTitle,
      opening.dateDisplay,
    );
    setPreparedDraft(draft);
  };

  const handleCopyDraft = async () => {
    if (!preparedDraft) return;
    try {
      await navigator.clipboard.writeText(preparedDraft);
      setCopiedDraft(true);
      window.setTimeout(() => setCopiedDraft(false), 2600);
    } catch {
      setCopiedDraft(false);
    }
  };

  const whatsappUrl = preparedDraft
    ? buildWhatsAppUrl(rsvp.whatsappNumber, preparedDraft)
    : '#';

  return (
    <section
      id="section-rsvp"
      data-scene-section="rsvp"
      className="editorial-section editorial-section--teak"
      aria-labelledby="heading-rsvp"
    >
      <div className="editorial-container editorial-container--narrow">
        <header className="section-header section-header--left" data-reveal="editorial">
          <p className="eyebrow eyebrow--champagne" data-reveal-item>
            {rsvp.eyebrow}
          </p>
          <h2 id="heading-rsvp" className="section-heading section-heading--light" data-reveal-item>
            {rsvp.heading}
          </h2>
          <p className="section-lead section-lead--light" data-reveal-item>
            {rsvp.lead}
          </p>
        </header>

        {features.demoMode && (
          <p className="rsvp-demo-note" role="note">
            {rsvp.demoNotice}
          </p>
        )}

        <form className="rsvp-form" onSubmit={handlePrepareDraft} noValidate>
          <div className="form-field">
            <label htmlFor="rsvp-name" className="form-label">
              Nama Tamu
            </label>
            <input
              id="rsvp-name"
              name="guestName"
              type="text"
              autoComplete="name"
              maxLength={80}
              value={guestName}
              onChange={(e) => {
                setGuestName(e.target.value);
                if (errors.guestName) setErrors((prev) => ({ ...prev, guestName: undefined }));
              }}
              placeholder="Tuliskan nama lengkap Anda"
              className="form-input"
              aria-invalid={Boolean(errors.guestName)}
              aria-describedby={errors.guestName ? 'rsvp-name-error' : undefined}
              required
            />
            {errors.guestName && (
              <p id="rsvp-name-error" className="form-error" role="alert">
                {errors.guestName}
              </p>
            )}
          </div>

          <fieldset className="form-field form-fieldset">
            <legend className="form-label">Konfirmasi Kehadiran</legend>
            <div className="attendance-options" role="radiogroup">
              <label
                className={`attendance-option ${attendance === 'hadir' ? 'is-selected' : ''}`}
              >
                <input
                  type="radio"
                  name="attendance"
                  value="hadir"
                  checked={attendance === 'hadir'}
                  onChange={() => {
                    setAttendance('hadir');
                    setPreparedDraft(null);
                  }}
                />
                <span>Insya Allah Hadir</span>
              </label>

              <label
                className={`attendance-option ${attendance === 'berhalangan' ? 'is-selected' : ''}`}
              >
                <input
                  type="radio"
                  name="attendance"
                  value="berhalangan"
                  checked={attendance === 'berhalangan'}
                  onChange={() => {
                    setAttendance('berhalangan');
                    setPreparedDraft(null);
                  }}
                />
                <span>Mohon Maaf Berhalangan</span>
              </label>
            </div>
          </fieldset>

          {attendance === 'hadir' && (
            <div className="form-field">
              <label htmlFor="rsvp-count" className="form-label">
                Jumlah Tamu yang Hadir
              </label>
              <select
                id="rsvp-count"
                name="guestCount"
                value={guestCount}
                onChange={(e) => setGuestCount(Number(e.target.value))}
                className="form-select"
                aria-invalid={Boolean(errors.guestCount)}
              >
                {Array.from({ length: rsvp.maxGuests }, (_, i) => i + 1).map((n) => (
                  <option key={n} value={n}>
                    {n} orang
                  </option>
                ))}
              </select>
              {errors.guestCount && (
                <p className="form-error" role="alert">
                  {errors.guestCount}
                </p>
              )}
            </div>
          )}

          <div className="form-field">
            <label htmlFor="rsvp-message" className="form-label">
              Ucapan &amp; Doa <span className="form-label__optional">(opsional)</span>
            </label>
            <textarea
              id="rsvp-message"
              name="message"
              rows={4}
              maxLength={500}
              value={message}
              onChange={(e) => {
                setMessage(e.target.value);
                if (errors.message) setErrors((prev) => ({ ...prev, message: undefined }));
              }}
              placeholder="Tuliskan doa restu atau pesan singkat untuk Laras dan Damar"
              className="form-textarea"
              aria-invalid={Boolean(errors.message)}
              aria-describedby={errors.message ? 'rsvp-message-error' : 'rsvp-message-hint'}
            />
            <span id="rsvp-message-hint" className="form-hint">
              {message.length}/500 karakter
            </span>
            {errors.message && (
              <p id="rsvp-message-error" className="form-error" role="alert">
                {errors.message}
              </p>
            )}
          </div>

          <div className="form-submit-row">
            <button type="submit" className="btn-editorial btn-editorial--champagne">
              Siapkan Draf Konfirmasi WhatsApp
            </button>
          </div>
        </form>

        {/* Explicit Pre-Send Confirmation Panel — never sends silently or fakes storage */}
        {preparedDraft && (
          <div className="rsvp-preview" role="region" aria-live="polite" aria-label="Pratinjau pesan WhatsApp">
            <p className="rsvp-preview__title">Pratinjau Pesan WhatsApp</p>
            <p className="rsvp-preview__sub">
              Periksa isi pesan di bawah ini sebelum Anda memutuskan mengirim melalui WhatsApp.
              {features.demoMode && ' Pada mode demo, tombol WhatsApp hanya membuka jendela draf tanpa nomor tujuan klien.'}
            </p>
            <pre className="rsvp-preview__text">{preparedDraft}</pre>

            <div className="rsvp-preview__actions">
              <button
                type="button"
                className="btn-editorial btn-editorial--outline-light"
                onClick={handleCopyDraft}
              >
                {copiedDraft ? (
                  <>
                    <Check size={15} strokeWidth={1.7} aria-hidden="true" />
                    <span>Teks Tersalin</span>
                  </>
                ) : (
                  <>
                    <Copy size={15} strokeWidth={1.6} aria-hidden="true" />
                    <span>Salin Pesan</span>
                  </>
                )}
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-editorial btn-editorial--champagne"
              >
                <span>{features.demoMode ? 'Pratinjau di WhatsApp (Demo)' : 'Lanjutkan ke WhatsApp'}</span>
                <ExternalLink size={14} strokeWidth={1.6} aria-hidden="true" />
              </a>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
