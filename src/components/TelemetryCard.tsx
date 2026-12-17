import type {ActivePositionTelemetry} from '../data/agents';

interface TelemetryCardProps {
  position: ActivePositionTelemetry;
}

export function TelemetryCard({position}: TelemetryCardProps) {
  const hasDirection = position.direction !== null;

  return (
    <section
      aria-label="Telemetri Posisi Berjalan"
      className="lg:col-span-5 flex flex-col gap-gutter-lg"
    >
      <article className="w-full rounded-md bg-light-surface-container-low dark:bg-dark-surface-container-low border border-light-outline-variant dark:border-dark-outline-variant p-gutter-xl flex flex-col gap-gutter-lg">
        <header className="flex items-center justify-between gap-gutter-sm">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <span
              role="status"
              aria-label="Telemetri siap"
              className="inline-block w-2 h-2 rounded-full bg-mint-glow shrink-0"
            />
            <h2 className="font-mono text-mono-sm text-light-on-surface-variant dark:text-dark-on-surface-variant uppercase tracking-wider truncate">
              POSISI BERJALAN · {position.symbol}
            </h2>
          </div>
          <span
            id="live-price"
            className="font-mono text-mono-md tabular-nums text-light-on-surface dark:text-dark-on-surface shrink-0"
          >
            {position.livePrice ?? '--.--'}
          </span>
        </header>

        <div className="flex items-center gap-gutter-lg">
          <span
            role="status"
            className={`inline-flex items-center justify-center px-gutter-xl py-gutter-md rounded-DEFAULT shrink-0 ${
              hasDirection
                ? position.direction === 'SELL'
                  ? 'bg-sell-coral text-on-sell-coral'
                  : 'bg-mint-glow text-on-mint-glow'
                : 'bg-light-surface-container-high dark:bg-dark-surface-container-high text-light-on-surface-variant dark:text-dark-on-surface-variant border border-light-outline-variant dark:border-dark-outline-variant'
            }`}
          >
            <span className="font-headline text-headline-sm uppercase tracking-wider">
              {position.direction ?? '--'}
            </span>
          </span>

          <div className="flex flex-col gap-gutter-xs min-w-0">
            <p
              id="live-pips"
              className="font-mono text-mono-lg text-light-primary dark:text-dark-primary tabular-nums leading-tight"
            >
              {position.pips ?? '-- pips'}
            </p>
            <p className="font-body text-body-md text-light-on-surface-variant dark:text-dark-on-surface-variant text-pretty">
              {position.statusSummary ?? 'Belum ada posisi aktif · Menunggu data feed'}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-x-gutter-xl gap-y-gutter-lg pt-gutter-lg border-t border-light-outline-variant dark:border-dark-outline-variant">
          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
              ENTRY
            </span>
            <span className="font-mono text-mono-md tabular-nums text-light-on-surface dark:text-dark-on-surface">
              {position.entry ?? '—'}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {position.stopLossLabel}
            </span>
            <span className="font-mono text-mono-md tabular-nums text-light-primary dark:text-dark-primary">
              {position.stopLossValue ?? '—'}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {position.tp1Label}
            </span>
            <span className="font-mono text-mono-md tabular-nums text-light-primary dark:text-dark-primary">
              {position.tp1Value ?? '—'}
            </span>
          </div>

          <div className="flex flex-col gap-gutter-xs">
            <span className="font-mono text-label-sm uppercase text-light-on-surface-variant dark:text-dark-on-surface-variant">
              {position.tp2Label}
            </span>
            <span className="font-mono text-mono-md tabular-nums text-light-primary dark:text-dark-primary">
              {position.tp2Value ?? '—'}
            </span>
          </div>
        </div>
      </article>
    </section>
  );
}
