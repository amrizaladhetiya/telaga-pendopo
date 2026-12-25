import type { WeddingConfig } from '../config/wedding';

function toUtcCalendarStamp(isoString: string): string {
  const date = new Date(isoString);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    `${date.getUTCFullYear()}` +
    `${pad(date.getUTCMonth() + 1)}` +
    `${pad(date.getUTCDate())}T` +
    `${pad(date.getUTCHours())}` +
    `${pad(date.getUTCMinutes())}` +
    `${pad(date.getUTCSeconds())}Z`
  );
}

export function buildGoogleCalendarUrl(config: WeddingConfig): string {
  const firstEvent = config.events.items[0];
  const lastEvent = config.events.items[config.events.items.length - 1] ?? firstEvent;

  const startStamp = toUtcCalendarStamp(firstEvent.startIso);
  const endStamp = toUtcCalendarStamp(lastEvent.endIso);
  const location = `${config.events.venueName}, ${config.events.venueAddress}, ${config.events.cityProvince}`;

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: config.events.calendarSummary,
    dates: `${startStamp}/${endStamp}`,
    details: config.events.calendarDescription,
    location,
    ctz: config.events.timezone,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

export function buildIcsContent(config: WeddingConfig): string {
  const firstEvent = config.events.items[0];
  const lastEvent = config.events.items[config.events.items.length - 1] ?? firstEvent;
  const location = `${config.events.venueName}, ${config.events.venueAddress}, ${config.events.cityProvince}`;
  const escapeIcs = (str: string) =>
    str.replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/,/g, '\\,').replace(/\n/g, '\\n');

  return [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TELAGA//Pendopo Wedding Invitation//ID',
    'CALSCALE:GREGORIAN',
    'BEGIN:VEVENT',
    `UID:telaga-pendopo-${firstEvent.startIso}@telaga.local`,
    `DTSTAMP:${toUtcCalendarStamp(new Date().toISOString())}`,
    `DTSTART:${toUtcCalendarStamp(firstEvent.startIso)}`,
    `DTEND:${toUtcCalendarStamp(lastEvent.endIso)}`,
    `SUMMARY:${escapeIcs(config.events.calendarSummary)}`,
    `DESCRIPTION:${escapeIcs(config.events.calendarDescription)}`,
    `LOCATION:${escapeIcs(location)}`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n');
}
