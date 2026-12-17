import type {MarketCandle} from '../data/agents';

interface WallStreetMonitorProps {
  candles: MarketCandle[];
  livePrice: string | null;
  pips: string | null;
  entryPrice?: string | null;
  tp2Price?: string | null;
}

export function WallStreetMonitor({
  candles,
  livePrice,
  pips,
  entryPrice = null,
  tp2Price = null,
}: WallStreetMonitorProps) {
  const hasCandles = candles.length > 0;
  const chartX = 12;
  const chartY = 28;
  const chartW = 236;
  const chartH = 74;

  const prices = candles.flatMap((c) => [c.high, c.low]);
  const minPrice = hasCandles ? Math.min(...prices) - 0.5 : 0;
  const maxPrice = hasCandles ? Math.max(...prices) + 0.5 : 1;
  const range = Math.max(0.01, maxPrice - minPrice);

  const priceToY = (price: number) => {
    const ratio = (maxPrice - price) / range;
    return chartY + ratio * chartH;
  };

  const stepX = hasCandles ? chartW / candles.length : 0;

  return (
    /* Embedded flush onto the right isometric back wall (slope dy/dx = 245/435 = 0.563218) */
    <g transform="matrix(1, 0.563218, 0, 1, 502, 32)">
      {/* Recessed Wall Bezel */}
      <rect
        x="-4"
        y="-4"
        width="336"
        height="132"
        rx="4"
        fill="#060B09"
        stroke="#3B4A41"
        strokeWidth="1.6"
      />
      <rect
        x="0"
        y="0"
        width="328"
        height="124"
        rx="2"
        fill="#09110E"
        stroke="#00E599"
        strokeOpacity="0.65"
        strokeWidth="1.2"
      />

      {/* Top Live Header Bar */}
      <rect x="6" y="5" width="316" height="16" rx="2" fill="#0F1B16" />
      <circle cx="15" cy="13" r="2.6" fill="#00E599" className="animate-chart-pulse" />
      <text
        x="23"
        y="16"
        fill="#DEE4DE"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="'Ubuntu Mono', monospace"
      >
        XAUUSD · REAL-TIME CHART
      </text>
      <text
        x="244"
        y="16"
        textAnchor="end"
        fill="#849589"
        fontSize="8"
        fontWeight="700"
        fontFamily="'Ubuntu Mono', monospace"
      >
        {pips ?? '-- pips'}
      </text>
      <text
        x="316"
        y="16"
        textAnchor="end"
        fill="#00E599"
        fontSize="8.5"
        fontWeight="700"
        fontFamily="'Ubuntu Mono', monospace"
      >
        {livePrice ?? '--.--'}
      </text>

      {/* Chart Area Frame & Grid */}
      <rect
        x={chartX}
        y={chartY}
        width={chartW}
        height={chartH}
        rx="2"
        fill="#070D0B"
        stroke="#1B2A23"
        strokeWidth="0.9"
      />
      <g stroke="#14221C" strokeWidth="0.7">
        <line x1={chartX} y1={chartY + 18} x2={chartX + chartW} y2={chartY + 18} />
        <line x1={chartX} y1={chartY + 37} x2={chartX + chartW} y2={chartY + 37} />
        <line x1={chartX} y1={chartY + 56} x2={chartX + chartW} y2={chartY + 56} />
        <line x1={chartX + 59} y1={chartY} x2={chartX + 59} y2={chartY + chartH} />
        <line x1={chartX + 118} y1={chartY} x2={chartX + 118} y2={chartY + chartH} />
        <line x1={chartX + 177} y1={chartY} x2={chartX + 177} y2={chartY + chartH} />
      </g>

      {hasCandles ? (
        <g>
          {entryPrice && !Number.isNaN(Number(entryPrice)) && (
            <line
              x1={chartX}
              y1={priceToY(Number(entryPrice))}
              x2={chartX + chartW}
              y2={priceToY(Number(entryPrice))}
              stroke="#FF7A7A"
              strokeWidth="0.9"
              strokeDasharray="3 3"
            />
          )}
          {tp2Price && !Number.isNaN(Number(tp2Price)) && (
            <line
              x1={chartX}
              y1={priceToY(Number(tp2Price))}
              x2={chartX + chartW}
              y2={priceToY(Number(tp2Price))}
              stroke="#00E599"
              strokeWidth="0.9"
              strokeDasharray="3 3"
            />
          )}
          {candles.map((c, idx) => {
            const cx = chartX + idx * stepX + stepX * 0.5;
            const isBull = c.close >= c.open;
            const color = isBull ? '#00E599' : '#FF7A7A';
            const highY = priceToY(c.high);
            const lowY = priceToY(c.low);
            const openY = priceToY(c.open);
            const closeY = priceToY(c.close);
            const bodyTop = Math.min(openY, closeY);
            const bodyH = Math.max(2, Math.abs(closeY - openY));
            return (
              <g key={idx}>
                <line x1={cx} y1={highY} x2={cx} y2={lowY} stroke={color} strokeWidth="1.2" />
                <rect x={cx - 3.5} y={bodyTop} width="7" height={bodyH} rx="0.8" fill={color} />
              </g>
            );
          })}
        </g>
      ) : (
        <g>
          {/* Standby Flat Baseline & Empty Chart State */}
          <line
            x1={chartX + 12}
            y1={chartY + chartH / 2}
            x2={chartX + chartW - 12}
            y2={chartY + chartH / 2}
            stroke="#00E599"
            strokeOpacity="0.28"
            strokeWidth="1"
            strokeDasharray="4 4"
          />
          <text
            x={chartX + chartW / 2}
            y={chartY + chartH / 2 - 4}
            textAnchor="middle"
            fill="#849589"
            fontSize="8.5"
            fontWeight="700"
            fontFamily="'Ubuntu Mono', monospace"
          >
            MENUNGGU DATA CHART XAUUSD
          </text>
          <text
            x={chartX + chartW / 2}
            y={chartY + chartH / 2 + 10}
            textAnchor="middle"
            fill="#3B4A41"
            fontSize="7"
            fontFamily="'Ubuntu Mono', monospace"
          >
            SIAP DISAMBUNGKAN KE FEED REAL-TIME
          </text>
        </g>
      )}

      {/* Right Orderflow Ladder Panel */}
      <g transform="translate(254, 28)">
        <rect
          x="0"
          y="0"
          width="68"
          height={chartH}
          rx="2"
          fill="#0B1410"
          stroke="#1E3028"
          strokeWidth="0.9"
        />
        <text
          x="34"
          y="12"
          textAnchor="middle"
          fill="#BACBBE"
          fontSize="7"
          fontWeight="700"
          fontFamily="'Ubuntu Mono', monospace"
        >
          ORDERFLOW
        </text>
        {[0, 1, 2, 3, 4].map((row) => (
          <g key={row} transform={`translate(6, ${19 + row * 10})`}>
            <rect x="0" y="0" width="32" height="5" rx="1" fill="#182721" />
            <text
              x="56"
              y="4.5"
              textAnchor="end"
              fill="#3B4A41"
              fontSize="6"
              fontFamily="'Ubuntu Mono', monospace"
            >
              --
            </text>
          </g>
        ))}
      </g>

      {/* Bottom Wall Monitor Footer */}
      <text
        x="12"
        y="115"
        fill="#6B7B70"
        fontSize="7"
        fontFamily="'Ubuntu Mono', monospace"
      >
        FEED: STANDBY · CHANNEL: XAUUSD · MENUNGGU KONEKSI DATA
      </text>
    </g>
  );
}
