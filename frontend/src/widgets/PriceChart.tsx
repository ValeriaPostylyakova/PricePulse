import { useId, useState } from 'react';
import type { Item, Range } from '../shared/constants';
import { money } from '../shared/lib/formatСurrency';
import { drop } from '../shared/lib/hasPriceDrop';
import { smooth } from '../shared/lib/smoothPath';
import { Icon } from '../shared/ui/icon';

interface PriceChartProps {
    item: Item;
    range: Range;
    setRange: (range: Range) => void;
}

export const ranges = ['7D', '1M', '3M', 'ALL'] as const;

const history: Record<Range, number[]> = {
    '7D': [329, 327, 333, 317, 317, 304, 298],
    '1M': [349, 343, 349, 335, 330, 336, 320, 324, 316, 319, 306, 310, 298, 298],
    '3M': [349, 345, 369, 374, 345, 348, 325, 345, 335, 325, 333, 313, 304, 298],
    ALL: [368, 374, 384, 362, 355, 365, 367, 350, 339, 347, 319, 328, 312, 298],
};

const days: Record<Range, number> = { '7D': 6, '1M': 30, '3M': 90, ALL: 150 };
const dateLabel = (lookback: number) => {
    const date = new Date();
    date.setDate(date.getDate() - lookback);
    return new Intl.DateTimeFormat('ru-RU', {
        month: 'short',
        day: 'numeric',
    }).format(date);
};

export function PriceChart({ item, range, setRange }: PriceChartProps) {
    const uid = useId();
    const [hover, setHover] = useState<number | null>(null);

    const price = item.price ?? 0;
    const values = history[range].map((value) =>
        item.id === 1 ? value : +(price * (1 + (value - 298) / 400)).toFixed(2),
    );
    const step =
        item.id === 1 && item.target >= 260 && item.target <= 400
            ? 25
            : Math.max(
                  5,
                  Math.ceil(
                      (Math.max(...values, item.target) - Math.min(...values, item.target)) / 20,
                  ) * 5,
              );
    const low =
        item.id === 1 && step === 25
            ? Math.min(275, Math.floor(item.target / 25) * 25)
            : Math.max(0, Math.floor((Math.min(...values, item.target) - step / 3) / step) * step);
    const high =
        item.id === 1 && step === 25
            ? Math.max(range === 'ALL' ? 400 : 375, Math.ceil(item.target / 25) * 25)
            : Math.ceil((Math.max(...values, item.target) + step / 3) / step) * step;
    const ticks = Array.from(
        { length: Math.round((high - low) / step) + 1 },
        (_, i) => high - i * step,
    );
    const y = (v: number) => 9 + ((high - v) / (high - low)) * 129;
    const points = values.map((v, i) => [(i * 400) / (values.length - 1), y(v)]);
    const path = smooth(points);
    const selected = hover ?? values.length - 1;
    const xPct = points[selected][0] / 4;
    const yPct = points[selected][1] / 1.45;
    const targetY = Math.max(5, Math.min(133, y(item.target)));

    return (
        <section
            className={`rounded-[17px] border border-line bg-panel shadow-[0_2px_9px_#0004] min-w-0 p-5`}
        >
            <div className="mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
                <div className="flex items-center gap-2 text-sm font-medium text-muted">
                    <Icon name="chart" size={17} className="text-violet-soft" /> История цен
                </div>
                <div
                    aria-label="Период истории цен"
                    className="inline-flex gap-0.5 rounded-[10px] border border-line bg-[#0d0d0e] p-[3px]"
                >
                    {ranges.map((r) => (
                        <button
                            type="button"
                            key={r}
                            aria-pressed={r === range}
                            onClick={() => {
                                setRange(r);
                                setHover(null);
                            }}
                            className={`min-h-11 min-w-11 rounded-[7px] px-1.5 text-sm font-semibold ${r === range ? 'bg-[#292431] text-[#e2d1ff] shadow-[inset_0_0_0_1px_#433755]' : 'text-muted hover:text-white'}`}
                        >
                            {r === '7D'
                                ? '7 д'
                                : r === '1M'
                                  ? '1 м'
                                  : r === '3M'
                                    ? '3 м'
                                    : 'Всё время'}
                        </button>
                    ))}
                </div>
            </div>
            <h2 className="text-[18px] font-semibold tracking-[-0.025em]">{item.name}</h2>
            <div className="mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-1">
                <strong className="text-[29px] leading-none font-semibold tracking-[-0.055em]">
                    {item.price == null ? 'Цена ожидается' : money(item.price)}
                </strong>
                {drop(item) && (
                    <>
                        <s className="text-sm text-muted">{money(item.original!)}</s>
                        <span className="rounded-full bg-[#23301b] px-2 py-0.5 text-xs font-semibold text-lime">
                            {((item.price! / item.original! - 1) * 100).toFixed(1)}%
                        </span>
                    </>
                )}
            </div>
            {item.price != null ? (
                <div className="mt-5 grid grid-cols-[42px_minmax(0,1fr)] gap-x-2">
                    <div className="relative h-[145px]" aria-hidden="true">
                        {ticks.map((t) => (
                            <span
                                key={t}
                                className="absolute right-0 -translate-y-1/2 text-xs text-muted"
                                style={{ top: y(t) }}
                            >
                                ${Math.round(t)}
                            </span>
                        ))}
                    </div>
                    <div
                        className="relative h-[145px]"
                        onPointerLeave={() => setHover(null)}
                        onPointerMove={(e) => {
                            const bounds = e.currentTarget.getBoundingClientRect();
                            setHover(
                                Math.max(
                                    0,
                                    Math.min(
                                        values.length - 1,
                                        Math.round(
                                            ((e.clientX - bounds.left) / bounds.width) *
                                                (values.length - 1),
                                        ),
                                    ),
                                ),
                            );
                        }}
                    >
                        <svg
                            className="size-full overflow-visible"
                            viewBox="0 0 400 145"
                            preserveAspectRatio="none"
                            role="img"
                            aria-label={`История цен за период ${range}. Текущая цена ${money(price)}; целевая цена ${money(item.target)}.`}
                        >
                            <defs>
                                <linearGradient
                                    id={`${uid}-area`}
                                    x1="0"
                                    x2="0"
                                    y1="0"
                                    y2="1"
                                    gradientUnits="objectBoundingBox"
                                >
                                    <stop stopColor="#8962ef" stopOpacity=".35" />
                                    <stop offset="1" stopColor="#7353d0" stopOpacity=".025" />
                                </linearGradient>
                                <linearGradient id={`${uid}-stroke`}>
                                    <stop stopColor="#a480ff" />
                                    <stop offset="1" stopColor="#e0cdff" />
                                </linearGradient>
                            </defs>
                            {ticks.map((t) => (
                                <line
                                    key={t}
                                    x1="0"
                                    x2="400"
                                    y1={y(t)}
                                    y2={y(t)}
                                    stroke="#28262d"
                                    vectorEffect="non-scaling-stroke"
                                />
                            ))}
                            {[0, 80, 160, 240, 320, 400].map((x) => (
                                <line
                                    key={x}
                                    x1={x}
                                    x2={x}
                                    y1="9"
                                    y2="138"
                                    stroke="#25232a"
                                    vectorEffect="non-scaling-stroke"
                                />
                            ))}
                            <path d={`${path} L400,138 H0 Z`} fill={`url(#${uid}-area)`} />
                            <line
                                x1="0"
                                x2="400"
                                y1={targetY}
                                y2={targetY}
                                stroke="#9d83d1"
                                strokeOpacity=".67"
                                strokeDasharray="4 5"
                                vectorEffect="non-scaling-stroke"
                            />
                            <path
                                d={path}
                                stroke="#ab7dff"
                                strokeWidth="7"
                                strokeOpacity=".35"
                                fill="none"
                                vectorEffect="non-scaling-stroke"
                                className="blur-[4px]"
                            />
                            <path
                                d={path}
                                stroke={`url(#${uid}-stroke)`}
                                strokeWidth="2.15"
                                fill="none"
                                strokeLinecap="round"
                                vectorEffect="non-scaling-stroke"
                            />
                        </svg>
                        <span
                            className="pointer-events-none absolute left-2 -translate-y-1/2 rounded-md border border-[#564370] bg-[#251c34] px-2 py-[3px] text-xs font-semibold text-[#e2ceff]"
                            style={{ top: targetY }}
                        >
                            Цель: {money(item.target)}
                        </span>
                        <span
                            className="pointer-events-none absolute size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#eadcff] bg-[#a671ff] shadow-[0_0_10px_#b484ff]"
                            style={{ left: `${xPct}%`, top: `${yPct}%` }}
                        />
                        {hover != null && (
                            <span
                                className="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-[#6e569d] bg-[#271b3d] px-2 py-1 text-sm font-semibold"
                                style={{
                                    left: `${Math.max(12, Math.min(88, xPct))}%`,
                                    top: `calc(${yPct}% - 9px)`,
                                }}
                            >
                                {money(values[selected])}
                            </span>
                        )}
                    </div>
                    <div
                        className="col-start-2 mt-1 flex justify-between gap-1 text-xs text-muted"
                        aria-hidden="true"
                    >
                        {[1, 0.8, 0.6, 0.4, 0.2, 0].map((fraction, i) => (
                            <span
                                key={fraction}
                                className={i === 1 || i === 3 ? 'hidden sm:inline' : ''}
                            >
                                {dateLabel(Math.round(days[range] * fraction))}
                            </span>
                        ))}
                    </div>
                </div>
            ) : (
                <p className="grid min-h-[165px] place-items-center text-sm text-muted">
                    История цен появится, когда данные о стоимости станут доступны.
                </p>
            )}
        </section>
    );
}
