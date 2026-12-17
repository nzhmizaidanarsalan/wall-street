import {useEffect, useState} from 'react';

function getWibClockAndDate(now: Date): {time: string; dateLabel: string} {
  const timeParts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Jakarta',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).formatToParts(now);

  const hour = timeParts.find((p) => p.type === 'hour')?.value ?? '00';
  const minute = timeParts.find((p) => p.type === 'minute')?.value ?? '00';
  const second = timeParts.find((p) => p.type === 'second')?.value ?? '00';

  const dateParts = new Intl.DateTimeFormat('id-ID', {
    timeZone: 'Asia/Jakarta',
    weekday: 'long',
    day: '2-digit',
    month: 'short',
  }).formatToParts(now);

  const weekday = (dateParts.find((p) => p.type === 'weekday')?.value ?? '').toUpperCase();
  const day = dateParts.find((p) => p.type === 'day')?.value ?? '';
  const month = (dateParts.find((p) => p.type === 'month')?.value ?? '')
    .replace('.', '')
    .toUpperCase();

  return {
    time: `${hour}:${minute}:${second}`,
    dateLabel: `${weekday} · ${day} ${month} · WIB`,
  };
}

export function TopTelemetryHeader() {
  const [now, setNow] = useState<Date>(() => new Date());

  useEffect(() => {
    const intervalId = window.setInterval(() => {
      setNow(new Date());
    }, 1000);

    return () => window.clearInterval(intervalId);
  }, []);

  const {time, dateLabel} = getWibClockAndDate(now);

  return (
    <header className="flex items-center justify-between gap-gutter-lg pb-gutter-lg border-b border-light-outline-variant dark:border-dark-outline-variant">
      <div className="flex flex-col gap-gutter-xs min-w-0">
        <div className="flex items-center gap-gutter-md">
          <h1 className="font-headline text-headline-lg uppercase tracking-wide text-light-on-surface dark:text-dark-on-surface leading-none whitespace-nowrap">
            NOXXY <span className="text-light-primary dark:text-dark-primary">LABS</span>
          </h1>
          <span
            role="status"
            aria-label="Status siaran langsung"
            className="inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded-sm bg-light-secondary-container/20 dark:bg-dark-secondary-container/40 border border-live-red text-light-secondary dark:text-dark-secondary shrink-0"
          >
            <span className="w-1.5 h-1.5 rounded-full bg-live-red" aria-hidden="true" />
            <span className="font-mono text-label-sm uppercase">LIVE</span>
          </span>
        </div>
        <span className="font-mono text-label-sm uppercase tracking-widest text-light-on-surface-variant dark:text-dark-on-surface-variant">
          KANTOR AI AGENT
        </span>
      </div>

      <div className="flex flex-col items-end gap-gutter-xs shrink-0">
        <time
          id="live-clock"
          dateTime={now.toISOString()}
          className="font-mono text-mono-lg tabular-nums text-light-on-surface dark:text-dark-on-surface leading-none"
        >
          {time}
        </time>
        <span className="font-mono text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
          {dateLabel}
        </span>
      </div>
    </header>
  );
}
