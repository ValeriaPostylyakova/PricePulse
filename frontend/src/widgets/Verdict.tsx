import type { Item } from '../shared/constants';
import { money } from '../shared/lib/formatСurrency';
import { Icon } from '../shared/ui/icon';
import { Switch } from '../shared/ui/Switch';

interface VerdictProps {
    item: Item;
    onToggle: () => void;
}

export function Verdict({ item, onToggle }: VerdictProps) {
    const reached = (item: Item) =>
        item.price != null &&
        (item.rule?.condition === 'below' ? item.price < item.target : item.price <= item.target);

    const good = item.stock && reached(item);
    const label = `Уведомлять, когда товар появится в наличии или его цена опустится ниже ${Number.isInteger(item.target) ? `$${item.target}` : money(item.target)}`;
    return (
        <section className="relative isolate flex min-h-[285px] flex-col overflow-hidden rounded-[17px] border border-[#8356cb] bg-[linear-gradient(140deg,#311b53_4%,#46267c_60%,#5d2ca7_100%)] p-5 shadow-[0_2px_12px_#0005,inset_0_1px_0_#c9a6ff29]">
            <svg
                aria-hidden="true"
                viewBox="0 0 260 240"
                className="pointer-events-none absolute top-0 right-0 -z-10 w-[235px] text-[#d4b2ff] opacity-70"
            >
                <defs>
                    <radialGradient id="verdict-glow">
                        <stop stopColor="#ac75ff" stopOpacity=".8" />
                        <stop offset="1" stopColor="#9b60ff" stopOpacity="0" />
                    </radialGradient>
                    <pattern id="verdict-dots" width="10" height="10" patternUnits="userSpaceOnUse">
                        <circle cx="1" cy="1" r=".7" fill="currentColor" opacity=".36" />
                    </pattern>
                    <mask id="verdict-mask">
                        <rect width="260" height="240" fill="url(#verdict-glow)" />
                    </mask>
                </defs>
                <ellipse cx="198" cy="66" rx="121" ry="116" fill="url(#verdict-glow)" />
                <rect
                    width="260"
                    height="240"
                    fill="url(#verdict-dots)"
                    mask="url(#verdict-mask)"
                />
                <g fill="none" stroke="currentColor" strokeWidth=".65" opacity=".5">
                    <path d="M77 178 245 10M89 202 257 34M101 226 269 58M124 238 292 70M148 250 316 82" />
                    <path d="m134 25 113 113M152 7l113 113M116 43l113 113M98 61l113 113" />
                </g>
                <g fill="#eee0ff">
                    <path d="m205 35 3 10 10 3-10 3-3 10-3-10-10-3 10-3zM161 91l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM236 77l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
                    <circle cx="181" cy="64" r="2" />
                    <circle cx="226" cy="32" r="1.5" />
                    <circle cx="217" cy="103" r="1.8" />
                    <circle cx="146" cy="73" r="1.5" />
                </g>
            </svg>
            <div className="flex items-center gap-2.5">
                <span className="grid size-9 place-items-center rounded-[10px] border border-[#ad83f288] bg-[#9b65ea40] text-[#f3e8ff]">
                    <Icon name="sparkle" size={19} />
                </span>
                <h2 className="text-[16px] font-semibold">Анализ цены с помощью ИИ</h2>
            </div>
            <div
                className={`mt-5 inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${good ? 'bg-lime text-[#1e2b11]' : 'bg-[#eadbff] text-[#352251]'}`}
            >
                <Icon name={good ? 'check' : 'bell'} size={13} />
                {good ? 'Отличное время для покупки' : 'Следите за ценой'}
            </div>
            <p className="mt-2 text-[22px] leading-tight font-semibold tracking-[-0.04em]">
                {item.id === 1
                    ? 'Самая низкая цена за последние 90 дней.'
                    : good
                      ? 'Ваша целевая цена достигнута.'
                      : 'Продолжайте следить за товаром.'}
            </p>
            <p className="mt-2 max-w-[34ch] text-sm leading-[1.55] text-[#f0e5ff]">
                {item.id === 1
                    ? `Наушники XM5 сейчас стоят дешевле, чем за последние 90 дней. ${good ? 'Цена достигла вашего целевого значения — сейчас хорошее время для покупки.' : 'Цена всё ещё выше вашего целевого значения, поэтому, возможно, стоит подождать.'}`
                    : good
                      ? 'Товар есть в наличии, и его цена соответствует вашей цели. Перед покупкой проверьте информацию у продавца, поскольку цены могут измениться.'
                      : 'Текущая цена и наличие товара не соответствуют обоим вашим критериям. Оставьте уведомление включённым, если хотите следить за изменениями.'}
            </p>
            <div className="mt-auto pt-4">
                <div className="flex min-h-13 items-center justify-between gap-2 rounded-[11px] border border-[#c49aff55] bg-[#1d113a65] px-3">
                    <span className="text-sm font-medium text-[#f5edff]">{label}</span>
                    <Switch on={item.alert} label={label} toggle={onToggle} />
                </div>
            </div>
        </section>
    );
}
