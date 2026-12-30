import { useNavigate } from 'react-router';
import { ROUTES } from '../../app/router/routes';
import { useAuthStore } from '../../features/auth';
import type { Item, Range } from '../../shared/constants';
import { money } from '../../shared/lib/formatСurrency';
import { Icon } from '../../shared/ui';
import type { IconName } from '../../shared/ui/icon';
import { PriceChart, Verdict } from '../../widgets';

type Props = {
    items: Item[];
    drops: Item[];
    saving: number;
    average: number;
    focusItem?: Item;
    range: Range;
    setRange: (range: Range) => void;
    onToggleAlert: (id: number) => void;
    onAddProduct: () => void;
};

const panel = 'rounded-[17px] border border-line bg-panel shadow-[0_2px_9px_#0004]';

type Stat = {
    label: string;
    value: string;
    icon: IconName;
    foot: string;
};

export default function DashboardPage({
    items,
    drops,
    saving,
    average,
    focusItem,
    range,
    setRange,
    onToggleAlert,
    onAddProduct,
}: Props) {
    const navigate = useNavigate();
    const session = useAuthStore((s) => s.session);
    const stats: Stat[] = [
        {
            label: 'Активные отслеживания',
            value: String(items.length),
            icon: 'box',
            foot: 'товаров отслеживается',
        },
        {
            label: 'Снижения цен сегодня',
            value: String(drops.length),
            icon: 'down',
            foot: 'items',
        },
        {
            label: 'Возможная экономия',
            value: money(saving),
            icon: 'wallet',
            foot: 'по отслеживаемым предложениям',
        },
    ];

    return (
        <>
            <div className="mb-4 grid gap-3.5 sm:grid-cols-3">
                {stats.map(({ label, value, icon, foot }) => (
                    <section key={label} className={`${panel} min-w-0 px-4 py-3.5`}>
                        <div className="flex items-center gap-2.5">
                            <span
                                className={`grid size-8 shrink-0 place-items-center rounded-lg border ${icon === 'down' ? 'border-[#344328] bg-[#1e2818] text-lime' : 'border-[#412f54] bg-[#261a33] text-violet-soft'}`}
                            >
                                <Icon name={icon} size={16} />
                            </span>
                            <h2 className="text-sm font-medium text-[#d2cdd8]">{label}</h2>
                        </div>
                        <div className="mt-2.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                            <strong className="text-[32px] leading-none font-semibold tracking-[-0.06em]">
                                {value}
                            </strong>
                            <span className="text-sm text-muted">{foot}</span>
                            {icon === 'down' && average > 0 && (
                                <span className="inline-flex items-center gap-0.5 rounded-full bg-lime px-1.5 py-[3px] text-xs leading-none font-bold text-[#1c2914]">
                                    <Icon name="down" size={12} />-{average.toFixed(1)}% в среднем
                                </span>
                            )}
                        </div>
                    </section>
                ))}
            </div>

            {focusItem && (
                <div className="mb-4 grid gap-3.5 lg:grid-cols-[minmax(0,1.76fr)_minmax(0,1fr)]">
                    <PriceChart
                        key={focusItem.id}
                        item={focusItem}
                        range={range}
                        setRange={setRange}
                    />
                    <Verdict item={focusItem} onToggle={() => onToggleAlert(focusItem.id)} />
                </div>
            )}

            {!items.length && (
                <section
                    lang="ru"
                    className={`${panel} flex min-h-[340px] flex-col items-center justify-center bg-[radial-gradient(ellipse_at_50%_0%,#291c3c_0%,#131314_65%)] px-5 py-10 text-center`}
                >
                    <span className="mb-5 grid size-16 place-items-center rounded-[17px] border border-[#61457f] bg-[#2c203b] text-violet-soft shadow-[0_0_28px_#9463e12e]">
                        <Icon name="box" size={30} />
                    </span>
                    <h2 className="text-[26px] leading-tight font-semibold tracking-tight">
                        Добавьте первый товар
                    </h2>
                    <p className="mt-2 max-w-[44ch] text-sm leading-relaxed text-muted">
                        Вставьте ссылку на товар и задайте целевую цену. Здесь появится ваш список
                        отслеживания.
                    </p>
                    <button
                        type="button"
                        onClick={onAddProduct}
                        aria-haspopup="dialog"
                        className="mt-5 inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[#b997ff] bg-[linear-gradient(180deg,#a975ff,#8650e7)] px-3.5 text-sm font-bold text-[#160b27] shadow-[inset_0_1px_0_#f1e1ff70,0_2px_12px_#8548ed40] transition-colors hover:border-[#e0c7ff] hover:brightness-110"
                    >
                        <Icon name="plus" size={17} />
                        Добавить товар
                    </button>
                    {session?.type === 'user' && !session?.telegramChatId && (
                        <button
                            type="button"
                            onClick={() => navigate(ROUTES.SETTINGS)}
                            className="mt-2 min-h-11 rounded-md text-sm font-semibold text-violet-soft hover:text-white"
                        >
                            Настроить уведомления
                        </button>
                    )}
                </section>
            )}
        </>
    );
}
