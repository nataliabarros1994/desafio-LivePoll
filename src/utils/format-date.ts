const ptBR = 'pt-BR';

const fullDateTimeFormatter = new Intl.DateTimeFormat(ptBR, {
  dateStyle: 'medium',
  timeStyle: 'short',
});

const shortDateFormatter = new Intl.DateTimeFormat(ptBR, {
  day: '2-digit',
  month: 'short',
});

const relativeFormatter = new Intl.RelativeTimeFormat(ptBR, { numeric: 'auto' });

export function formatDateTime(input: string | number | Date): string {
  return fullDateTimeFormatter.format(new Date(input));
}

export function formatShortDate(input: string | number | Date): string {
  return shortDateFormatter.format(new Date(input));
}

/**
 * Human-friendly delta ("agora", "em 3 horas", "há 2 dias"). Falls back to
 * the absolute date for anything older than a week.
 */
export function formatRelativeTime(input: string | number | Date, now: Date = new Date()): string {
  const then = new Date(input).getTime();
  const diffSeconds = Math.round((then - now.getTime()) / 1000);
  const absSeconds = Math.abs(diffSeconds);

  if (absSeconds < 60) return relativeFormatter.format(diffSeconds, 'second');
  if (absSeconds < 3600) return relativeFormatter.format(Math.round(diffSeconds / 60), 'minute');
  if (absSeconds < 86_400) return relativeFormatter.format(Math.round(diffSeconds / 3600), 'hour');
  if (absSeconds < 604_800)
    return relativeFormatter.format(Math.round(diffSeconds / 86_400), 'day');

  return formatDateTime(input);
}

/**
 * Formats an ISO date as the value an `<input type="datetime-local">` expects.
 * Useful for prefilling the create-poll form when editing or duplicating.
 */
export function toDatetimeLocalValue(input: string | number | Date): string {
  const d = new Date(input);
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}
