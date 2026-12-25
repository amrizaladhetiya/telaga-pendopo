export type AttendanceStatus = 'hadir' | 'berhalangan';

export interface RsvpSubmission {
  guestName: string;
  attendance: AttendanceStatus;
  guestCount: number;
  message: string;
}

export interface RsvpValidationResult {
  isValid: boolean;
  errors: Partial<Record<'guestName' | 'guestCount' | 'message', string>>;
}

export function validateRsvp(
  data: RsvpSubmission,
  maxGuests: number,
): RsvpValidationResult {
  const errors: Partial<Record<'guestName' | 'guestCount' | 'message', string>> = {};
  const trimmedName = data.guestName.trim();

  if (trimmedName.length < 2) {
    errors.guestName = 'Mohon tuliskan nama lengkap Anda (minimal 2 karakter).';
  } else if (trimmedName.length > 80) {
    errors.guestName = 'Nama maksimal 80 karakter.';
  }

  if (data.attendance === 'hadir') {
    if (!Number.isInteger(data.guestCount) || data.guestCount < 1 || data.guestCount > maxGuests) {
      errors.guestCount = `Jumlah tamu yang hadir antara 1 hingga ${maxGuests} orang.`;
    }
  }

  if (data.message.trim().length > 500) {
    errors.message = 'Ucapan maksimal 500 karakter.';
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function formatWhatsAppRsvpDraft(
  data: RsvpSubmission,
  coupleTitle: string,
  dateDisplay: string,
): string {
  const cleanName = data.guestName.trim();
  const cleanWish = data.message.trim();
  const attendanceLine =
    data.attendance === 'hadir'
      ? `Konfirmasi: Insya Allah Hadir (${data.guestCount} orang)`
      : 'Konfirmasi: Mohon maaf berhalangan hadir';

  const lines = [
    `Halo, saya ${cleanName}.`,
    `Konfirmasi kehadiran untuk pernikahan ${coupleTitle} (${dateDisplay}):`,
    attendanceLine,
  ];

  if (cleanWish) {
    lines.push('', `Ucapan & Doa:`, cleanWish);
  }

  return lines.join('\n');
}

export function buildWhatsAppUrl(phoneDigits: string, draftText: string): string {
  const sanitizedDigits = phoneDigits.replace(/[^0-9]/g, '');
  const encoded = encodeURIComponent(draftText);
  if (!sanitizedDigits || /^620+$/.test(sanitizedDigits) || sanitizedDigits === '6280000000000') {
    return `https://wa.me/?text=${encoded}`;
  }
  return `https://wa.me/${sanitizedDigits}?text=${encoded}`;
}
