import { useId, useMemo } from 'react';
import {
    Area,
    AreaChart,
    CartesianGrid,
    ReferenceLine,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import type { Item, Range } from '../shared/constants';
import { money } from '../shared/lib/formatСurrency';
import { drop } from '../shared/lib/hasPriceDrop';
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
    const price = item.price ?? 0;

    const chartData = useMemo(() => {
        const raw = history[range];
        const total = raw.length - 1;

        return raw.map((value, i) => {
            const calculatedPrice =
                item.id === 1 ? value : +(price * (1 + (value - 298) / 400)).toFixed(2);
            const lookback = Math.round(days[range] * ((total - i) / total));

            return {
                date: dateLabel(lookback),
                price: calculatedPrice,
            };
        });
    }, [item.id, price, range]);

    return (
        <section className="rounded-[17px] border border-line bg-panel shadow-[0_2px_9px_#0004] min-w-0 p-5">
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
                            onClick={() => setRange(r)}
                            className={`min-h-11 min-w-11 rounded-[7px] px-1.5 text-sm font-semibold ${
                                r === range
                                    ? 'bg-[#292431] text-[#e2d1ff] shadow-[inset_0_0_0_1px_#433755]'
                                    : 'text-muted hover:text-white'
                            }`}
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
                <div className="mt-5 h-[175px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                        <AreaChart
                            data={chartData}
                            margin={{ top: 10, right: 8, left: -18, bottom: 0 }}
                        >
                            <defs>
                                <linearGradient id={`${uid}-area`} x1="0" y1="0" x2="0" y2="1">
                                    <stop offset="0%" stopColor="#8962ef" stopOpacity={0.35} />
                                    <stop offset="100%" stopColor="#7353d0" stopOpacity={0.025} />
                                </linearGradient>
                                <linearGradient id={`${uid}-stroke`} x1="0" y1="0" x2="1" y2="0">
                                    <stop offset="0%" stopColor="#a480ff" />
                                    <stop offset="100%" stopColor="#e0cdff" />
                                </linearGradient>
                            </defs>

                            <CartesianGrid stroke="#28262d" vertical={true} horizontal={true} />

                            <XAxis
                                dataKey="date"
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#8e8a98', fontSize: 12 }}
                                minTickGap={24}
                            />

                            <YAxis
                                domain={['auto', 'auto']}
                                axisLine={false}
                                tickLine={false}
                                tick={{ fill: '#8e8a98', fontSize: 12 }}
                                tickFormatter={(v) => `$${Math.round(v)}`}
                            />

                            <Tooltip
                                cursor={{ stroke: '#433755', strokeDasharray: '3 3' }}
                                content={({ active, payload }) => {
                                    if (!active || !payload?.length) return null;
                                    const point = payload[0].payload;
                                    return (
                                        <div className="rounded-lg border border-[#6e569d] bg-[#271b3d] px-2.5 py-1 text-sm font-semibold text-white shadow-lg">
                                            <div>{money(point.price)}</div>
                                            <div className="text-[11px] font-normal text-[#c4b5fd]">
                                                {point.date}
                                            </div>
                                        </div>
                                    );
                                }}
                            />

                            {/* Пунктирная линия целевой цены */}
                            <ReferenceLine
                                y={item.target}
                                stroke="#9d83d1"
                                strokeOpacity={0.67}
                                strokeDasharray="4 5"
                                label={{
                                    value: `Цель: ${money(item.target)}`,
                                    position: 'insideTopLeft',
                                    fill: '#e2ceff',
                                    fontSize: 12,
                                    fontWeight: 600,
                                }}
                            />

                            <Area
                                type="monotone"
                                dataKey="price"
                                stroke={`url(#${uid}-stroke)`}
                                strokeWidth={2.2}
                                fill={`url(#${uid}-area)`}
                                activeDot={{
                                    r: 5,
                                    fill: '#a671ff',
                                    stroke: '#eadcff',
                                    strokeWidth: 2,
                                }}
                            />
                        </AreaChart>
                    </ResponsiveContainer>
                </div>
            ) : (
                <p className="grid min-h-[165px] place-items-center text-sm text-muted">
                    История цен появится, когда данные о стоимости станут доступны.
                </p>
            )}
        </section>
    );
}
