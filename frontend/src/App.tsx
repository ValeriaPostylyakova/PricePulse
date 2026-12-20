import { useEffect, useRef, useState } from 'react';
import {
    filters,
    initial,
    nav,
    type Filter,
    type Item,
    type Range,
    type TrackingRule,
    type View,
} from './constants/constants';
import { money } from './libs/formatСurrency';
import { drop, reached } from './libs/hasPriceDrop';
import { EntryScreen } from './shared/components/EntryScreen/EntryScreen';
import { PriceChart } from './shared/components/PriceChart';
import { TelegramSettings } from './shared/components/TelegamSettings';
import { TrackProductModal } from './shared/components/TrackProductModal';
import { Verdict } from './shared/components/Verdict';
import { Icon } from './shared/ui/icon';
import { IconButton } from './shared/ui/IconButton';
import { ItemStatus } from './shared/ui/ItemStatus';
import { Modal } from './shared/ui/Modal';
import { ProductArt } from './shared/ui/ProductArt';
import { Sparkline } from './shared/ui/Sparkline';

const panel = 'rounded-[17px] border border-line bg-panel shadow-[0_2px_9px_#0004]';
const iconButton =
    'relative inline-flex size-11 shrink-0 items-center justify-center rounded-[10px] border border-line bg-[#161618] text-muted transition-colors hover:border-[#504464] hover:bg-[#24202d] hover:text-white';

const primary =
    'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[#b997ff] bg-[linear-gradient(180deg,#a975ff,#8650e7)] px-3.5 text-sm font-bold text-[#160b27] shadow-[inset_0_1px_0_#f1e1ff70,0_2px_12px_#8548ed40] transition-colors hover:border-[#e0c7ff] hover:brightness-110';

const viewPaths: Record<View, string> = {
    Dashboard: '/dashboard',
    'Price Alerts': '/alerts',
    'AI Insights': '/insights',
    Collections: '/collections',
    Settings: '/settings',
};
type DemoSession = { email: string; samples: boolean };

function readView(path: string): View | 'Login' {
    return (Object.keys(viewPaths) as View[]).find((view) => viewPaths[view] === path) ?? 'Login';
}

export default function App() {
    const [session, setSession] = useState<DemoSession | null>(null);
    const [route, setRoute] = useState(() => readView(window.location.pathname));
    function navigate(next: View | 'Login', replace = false) {
        const path = next === 'Login' ? '/login' : viewPaths[next];
        if (window.location.pathname !== path)
            window.history[replace ? 'replaceState' : 'pushState'](null, '', path);
        setRoute(next);
    }
    useEffect(() => {
        const sync = () => {
            const next = readView(window.location.pathname);
            if (!session || next === 'Login') navigate(session ? 'Dashboard' : 'Login', true);
            else setRoute(next);
        };
        sync();
        window.addEventListener('popstate', sync);
        return () => window.removeEventListener('popstate', sync);
    }, [session]);
    if (!session)
        return (
            <EntryScreen
                onEnter={(next) => {
                    setSession(next);
                    navigate('Dashboard');
                }}
            />
        );
    return (
        <Workspace
            session={session}
            view={route === 'Login' ? 'Dashboard' : route}
            onNavigate={navigate}
            onExit={() => {
                setSession(null);
                navigate('Login', true);
            }}
        />
    );
}

function Workspace({
    session,
    view,
    onNavigate,
    onExit,
}: {
    session: DemoSession;
    view: View;
    onNavigate: (view: View) => void;
    onExit: () => void;
}) {
    const [items, setItems] = useState<Item[]>(() => (session.samples ? initial : []));
    const [filter, setFilter] = useState<Filter>('All Items');
    const [range, setRange] = useState<Range>('1M');
    const [selection, setSelection] = useState(1);
    const [url, setUrl] = useState('');
    const [trackOpen, setTrackOpen] = useState(false);
    const [telegram, setTelegram] = useState<'off' | 'pending' | 'connected'>('off');
    const [telegramExpiry, setTelegramExpiry] = useState(0);
    const [botOpen, setBotOpen] = useState(false);
    const [botComplete, setBotComplete] = useState(false);
    const [auto, setAuto] = useState(true);
    const [utilities, setUtilities] = useState<'search' | 'notifications' | null>(null);
    const [query, setQuery] = useState('');
    const [store, setStore] = useState('');
    const [page, setPage] = useState(0);
    const [unread, setUnread] = useState(true);
    const [syncing, setSyncing] = useState<number[]>([]);
    const [modal, setModal] = useState<{
        kind: 'edit' | 'delete';
        item: Item;
    } | null>(null);
    const [mobileNav, setMobileNav] = useState(false);
    const [notice, setNotice] = useState('');
    const trackButton = useRef<HTMLButtonElement>(null);
    const searchInput = useRef<HTMLInputElement>(null);
    const counter = useRef(initial.length + 1);
    useEffect(() => {
        if (utilities === 'search') searchInput.current?.focus();
    }, [utilities]);
    useEffect(() => {
        if (!notice) return;
        const timeout = window.setTimeout(() => setNotice(''), 3400);
        return () => window.clearTimeout(timeout);
    }, [notice]);

    const drops = items.filter(drop);
    const saving = drops.reduce((sum, item) => sum + item.original! - item.price!, 0);
    const average = drops.length
        ? drops.reduce((sum, item) => sum + (1 - item.price! / item.original!) * 100, 0) /
          drops.length
        : 0;
    const focusItem = items.find((item) => item.id === selection) ?? items[0];
    const alerts = drops.slice(0, 3);
    const source = view === 'Price Alerts' ? items.filter((item) => item.alert) : items;
    const narrowed = source.filter(
        (item) =>
            (!store || item.store === store) &&
            `${item.name} ${item.store}`.toLowerCase().includes(query.trim().toLowerCase()),
    );
    const counts = [
        narrowed.length,
        narrowed.filter(reached).length,
        narrowed.filter((item) => !item.stock).length,
    ];
    const filtered = narrowed.filter(
        (item) =>
            filter === 'All Items' || (filter === 'Target Reached' ? reached(item) : !item.stock),
    );
    const pageSize = 5;
    const maxPage = Math.max(0, Math.ceil(filtered.length / pageSize) - 1);
    const currentPage = Math.min(page, maxPage);
    const visible = filtered.slice(currentPage * pageSize, (currentPage + 1) * pageSize);
    const summary: Record<View, string> = {
        Dashboard: 'Отслеживайте цены, находите выгодные предложения и покупайте в нужный момент.',
        'Price Alerts': 'Управляйте включёнными правилами отслеживания наличия и цен.',
        'AI Insights': 'Изучайте историю цен и оценку выгодности отслеживаемых товаров.',
        Collections: 'Просматривайте отслеживаемые товары по магазинам.',
        Settings: 'Управляйте профилем и каналами уведомлений.',
    };

    function navigate(next: View) {
        onNavigate(next);
        setStore('');
        setFilter('All Items');
        setPage(0);
        setMobileNav(false);
        setUtilities(null);
    }
    function toggleAlert(id: number) {
        setItems((prev) =>
            prev.map((item) => (item.id === id ? { ...item, alert: !item.alert } : item)),
        );
    }
    function refresh(ids: number[]) {
        const queued = ids.filter((id) => !syncing.includes(id));
        if (!queued.length) return;
        setSyncing((prev) => [...new Set([...prev, ...queued])]);
        window.setTimeout(() => {
            setSyncing((prev) => prev.filter((id) => !queued.includes(id)));
            setItems((prev) =>
                prev.map((item) =>
                    queued.includes(item.id) ? { ...item, checked: Date.now() } : item,
                ),
            );
            setNotice(
                queued.length > 1
                    ? 'Демонстрационное обновление всех отслеживаний завершено.'
                    : 'Демонстрационное отслеживание обновлено.',
            );
        }, 850);
    }
    function closeTrack() {
        setTrackOpen(false);
        requestAnimationFrame(() => trackButton.current?.focus());
    }
    function addItem(rule: TrackingRule) {
        const link = rule.url;
        const domain = link.hostname.replace(/^www\./, '');
        const slug = link.pathname
            .split('/')
            .filter(Boolean)
            .find((segment) => /[a-z][-_][a-z]/i.test(segment));
        const name =
            rule.method === 'ai' && slug
                ? slug.replace(/[-_]+/g, ' ').replace(/\b[a-z]/g, (c) => c.toUpperCase())
                : `Новый товар из ${domain}`;
        const item: Item = {
            id: counter.current++,
            name,
            store: domain,
            price: null,
            target: rule.target,
            stock: true,
            art: 'box',
            alert: rule.channels.length > 0,
            rule,
        };
        setItems((prev) => [item, ...prev]);
        navigate('Dashboard');
        setQuery('');
        setUrl('');
        closeTrack();
        setNotice('Товар добавлен в демонстрационный список наблюдения.');
    }

    return (
        <div className="min-h-screen bg-[#090909] text-[#f6f3fa] lg:grid lg:grid-cols-[224px_minmax(0,1fr)]">
            <aside
                className={`${mobileNav ? 'flex' : 'hidden'} fixed inset-y-0 left-0 z-40 w-[224px] flex-col border-r border-[#232325] bg-[#101011] px-3.5 pb-4 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-auto`}
            >
                <div className="flex min-h-[77px] items-center gap-2.5 px-2.5">
                    <span className="grid size-[36px] shrink-0 place-items-center rounded-[10px] border border-[#b48aff] bg-[linear-gradient(145deg,#aa76ff,#7540e2)] text-white shadow-[0_0_16px_#834aff45,inset_0_1px_0_#fff5]">
                        <Icon name="pulse" size={22} />
                    </span>
                    <span className="text-xl font-bold tracking-[-0.055em]">
                        Price<span className="text-[#bd9aff]">Pulse</span>
                    </span>
                    <button
                        type="button"
                        className="ml-auto grid size-11 place-items-center rounded-lg text-muted lg:hidden"
                        aria-label="Закрыть навигацию"
                        onClick={() => setMobileNav(false)}
                    >
                        <Icon name="close" />
                    </button>
                </div>
                <div className="mt-4 px-2.5 text-xs font-bold tracking-[0.13em] text-muted uppercase">
                    Рабочая область
                </div>
                <nav className="mt-2 flex flex-col gap-1" aria-label="Main navigation">
                    {nav.map(([label, icon]) => (
                        <button
                            type="button"
                            key={label}
                            aria-current={label === view ? 'page' : undefined}
                            onClick={() => navigate(label)}
                            className={`flex min-h-11 w-full items-center gap-3 rounded-[9px] border px-2.5 text-left text-sm font-semibold transition-colors ${label === view ? 'border-[#463557] bg-[linear-gradient(90deg,#2e2042,#201a2a)] text-[#e1ccff]' : 'border-transparent text-muted hover:bg-[#1b191e] hover:text-white'}`}
                        >
                            <Icon name={icon} size={17} />
                            {label}
                            {label === view && (
                                <span className="ml-auto h-4 w-[3px] rounded-full bg-[#b987ff] shadow-[0_0_8px_#a475ff88]" />
                            )}
                        </button>
                    ))}
                </nav>
                <div className="mt-auto pt-4">
                    <div className="rounded-[11px] border border-[#2b2b2e] bg-[#171719] px-2.5 py-3">
                        <div className="flex items-center gap-2 text-sm font-medium">
                            <span
                                className={`size-2 shrink-0 rounded-full bg-lime shadow-[0_0_9px_#aee96c66] ${syncing.length ? 'animate-pulse' : ''}`}
                            />
                            Обработчики очереди: <span className="-ml-1 text-lime">Активны</span>
                        </div>
                        <p className="mt-1 pl-4 text-xs text-muted">
                            {syncing.length
                                ? `Синхронизация: ${syncing.length} в демонстрационной очереди`
                                : 'Статус демонстрационного обработчика'}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={() => navigate('Settings')}
                        className="mt-3 flex min-h-12 w-full items-center gap-2.5 rounded-[9px] px-1 text-left hover:bg-[#1b191e]"
                    >
                        <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[#a67bda70] bg-[linear-gradient(145deg,#8e61bc,#533774)] text-sm font-bold text-white">
                            {session.email.slice(0, 2).toUpperCase()}
                        </span>
                        <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold">
                                {session.email}
                            </span>
                            <span className="block text-xs text-muted">Личная рабочая область</span>
                        </span>
                        <Icon name="chevron" size={15} className="ml-auto shrink-0 text-muted" />
                    </button>
                </div>
            </aside>
            {mobileNav && (
                <button
                    aria-label="Скрыть навигацию"
                    className="fixed inset-0 z-30 bg-black/70 lg:hidden"
                    onClick={() => setMobileNav(false)}
                />
            )}
            <div className="min-w-0">
                <header className="relative z-20 border-b border-[#222224] bg-[#101011]">
                    <div className="mx-auto flex max-w-[1580px] flex-wrap items-center gap-2 px-4 py-3 sm:gap-3 lg:min-h-[77px] lg:flex-nowrap lg:px-7">
                        <IconButton
                            name="menu"
                            label="Открыть навигацию"
                            onClick={() => setMobileNav(true)}
                            className="lg:hidden"
                        />
                        <span className="mr-auto text-lg font-bold tracking-tight lg:hidden">
                            Price<span className="text-violet-soft">Pulse</span>
                        </span>
                        <form
                            noValidate
                            onSubmit={(e) => {
                                e.preventDefault();
                                setTrackOpen(true);
                            }}
                            className="relative order-last flex min-w-0 flex-[1_0_100%] flex-wrap items-center gap-1.5 rounded-[12px] border border-[#303032] bg-[#151516] p-1.5 sm:flex-nowrap lg:order-none lg:flex-[1_1_620px]"
                        >
                            <div className="flex min-h-11 min-w-0 flex-[1_0_100%] items-center gap-2 pl-2 sm:flex-[1_1_185px]">
                                <Icon name="link" size={18} className="shrink-0 text-[#ac92ce]" />
                                <input
                                    aria-label="Быстрое добавление ссылки на товар"
                                    inputMode="url"
                                    value={url}
                                    onChange={(e) => setUrl(e.target.value)}
                                    placeholder="Вставьте ссылку на товар для отслеживания..."
                                    className="min-h-10 w-full min-w-0 rounded-md text-sm text-white placeholder:text-muted"
                                />
                            </div>

                            <button
                                ref={trackButton}
                                className={`${primary} ml-auto`}
                                type="submit"
                                aria-haspopup="dialog"
                            >
                                <Icon name="plus" size={17} />
                                Отслеживать товар
                            </button>
                        </form>
                        <div className="relative ml-auto flex shrink-0 gap-1.5 sm:gap-2 lg:pl-2">
                            <IconButton
                                name="search"
                                label="Поиск и фильтрация отслеживаемых товаров"
                                onClick={() =>
                                    setUtilities(utilities === 'search' ? null : 'search')
                                }
                                className={query ? 'text-violet-soft' : ''}
                            />
                            <IconButton
                                name="bell"
                                label={`Уведомления${unread && alerts.length ? `, ${alerts.length} unread` : ''}`}
                                onClick={() =>
                                    setUtilities(
                                        utilities === 'notifications' ? null : 'notifications',
                                    )
                                }
                            >
                                {unread && alerts.length > 0 && (
                                    <span className="absolute -top-1 -right-1 grid min-h-4 min-w-4 place-items-center rounded-full border border-[#19131f] bg-[#b787ff] px-0.5 text-xs leading-none font-extrabold text-[#201333]">
                                        {alerts.length}
                                    </span>
                                )}
                            </IconButton>
                            <button
                                type="button"
                                aria-label="Обновить всё"
                                title="Обновить всё"
                                onClick={() => refresh(items.map((item) => item.id))}
                                className={`${iconButton} gap-2 xl:w-auto xl:px-3`}
                            >
                                <Icon
                                    name="refresh"
                                    size={16}
                                    className={syncing.length ? 'animate-spin' : ''}
                                />
                                <span className="hidden text-sm font-semibold xl:inline">
                                    Обновить всё
                                </span>
                            </button>
                            {utilities && (
                                <div
                                    onKeyDown={(e) => {
                                        if (e.key === 'Escape') setUtilities(null);
                                    }}
                                    className={`${panel} absolute top-[calc(100%+8px)] right-0 z-30 w-[min(320px,calc(100vw-32px))] p-3`}
                                >
                                    <div className="mb-2 flex items-center justify-between gap-2">
                                        <h2 className="text-sm font-semibold">
                                            {utilities === 'search'
                                                ? 'Поиск отслеживаемых товаров'
                                                : 'Уведомления'}
                                        </h2>
                                        <IconButton
                                            name="close"
                                            label="Закрыть панель"
                                            onClick={() => setUtilities(null)}
                                        />
                                    </div>
                                    {utilities === 'search' ? (
                                        <>
                                            <input
                                                ref={searchInput}
                                                aria-label="Фильтр по товару или магазину"
                                                placeholder="Товар или магазин…"
                                                value={query}
                                                onChange={(e) => {
                                                    setQuery(e.target.value);
                                                    setPage(0);
                                                    if (
                                                        view === 'Settings' ||
                                                        view === 'AI Insights'
                                                    )
                                                        onNavigate('Dashboard');
                                                }}
                                                className="min-h-11 w-full rounded-lg border border-line bg-[#0c0c0d] px-3 text-sm placeholder:text-muted"
                                            />
                                            <p className="mt-2 text-sm text-muted">
                                                Результаты отображаются в списке отслеживаемых
                                                товаров.
                                            </p>
                                        </>
                                    ) : (
                                        <>
                                            <div className="grid gap-1">
                                                {alerts.map((item) => (
                                                    <button
                                                        key={item.id}
                                                        type="button"
                                                        onClick={() => {
                                                            setSelection(item.id);
                                                            navigate('Dashboard');
                                                            setUnread(false);
                                                        }}
                                                        className="min-h-11 rounded-lg bg-[#211a2b] px-2 py-1.5 text-left text-sm hover:bg-[#352547]"
                                                    >
                                                        {item.name}{' '}
                                                        <span className="text-lime">
                                                            · {money(item.price!)}
                                                        </span>
                                                    </button>
                                                ))}
                                            </div>
                                            {!alerts.length && (
                                                <p className="text-sm text-muted">
                                                    Нет уведомлений о снижении цен.
                                                </p>
                                            )}
                                            {unread && alerts.length > 0 && (
                                                <button
                                                    type="button"
                                                    className="mt-1 min-h-11 text-sm font-semibold text-violet-soft"
                                                    onClick={() => setUnread(false)}
                                                >
                                                    Отметить всё как прочитанное
                                                </button>
                                            )}
                                        </>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                </header>

                <main className="mx-auto max-w-[1580px] px-4 pt-6 pb-8 lg:px-7">
                    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
                        <div>
                            <h1 className="text-[30px] leading-[1.15] font-semibold tracking-[-0.048em] sm:text-[34px]">
                                {view === 'Settings' ? 'Настройки' : view}
                            </h1>
                            <p className="mt-1.5 text-sm text-muted">{summary[view]}</p>
                        </div>
                        <div className="flex items-center gap-2 rounded-[9px] border border-line bg-[#131314] px-3 py-2 text-sm text-muted">
                            <Icon name="calendar" size={16} />
                            {new Intl.DateTimeFormat('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                            }).format(new Date())}
                        </div>
                    </div>

                    {view === 'Dashboard' && (
                        <div className="mb-4 grid gap-3.5 sm:grid-cols-3">
                            {(
                                [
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
                                ] as const
                            ).map(({ label, value, icon, foot }) => (
                                <section key={label} className={`${panel} min-w-0 px-4 py-3.5`}>
                                    <div className="flex items-center gap-2.5">
                                        <span
                                            className={`grid size-8 shrink-0 place-items-center rounded-lg border ${icon === 'down' ? 'border-[#344328] bg-[#1e2818] text-lime' : 'border-[#412f54] bg-[#261a33] text-violet-soft'}`}
                                        >
                                            <Icon name={icon} size={16} />
                                        </span>
                                        <h2 className="text-sm font-medium text-[#d2cdd8]">
                                            {label}
                                        </h2>
                                    </div>
                                    <div className="mt-2.5 flex flex-wrap items-baseline gap-x-2 gap-y-1">
                                        <strong className="text-[32px] leading-none font-semibold tracking-[-0.06em]">
                                            {value}
                                        </strong>
                                        <span className="text-sm text-muted">{foot}</span>
                                        {icon === 'down' && average > 0 && (
                                            <span className="inline-flex items-center gap-0.5 rounded-full bg-lime px-1.5 py-[3px] text-xs leading-none font-bold text-[#1c2914]">
                                                <Icon name="down" size={12} />-{average.toFixed(1)}%
                                                в среднем
                                            </span>
                                        )}
                                    </div>
                                </section>
                            ))}
                        </div>
                    )}

                    {(view === 'Dashboard' || view === 'AI Insights') && focusItem && (
                        <>
                            {view === 'AI Insights' && (
                                <label className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted">
                                    Анализ товара{' '}
                                    <select
                                        value={focusItem.id}
                                        onChange={(e) => setSelection(Number(e.target.value))}
                                        className="min-h-11 max-w-full rounded-lg border border-line bg-panel px-3 text-white"
                                    >
                                        {items.map((item) => (
                                            <option key={item.id} value={item.id}>
                                                {item.name}
                                            </option>
                                        ))}
                                    </select>
                                </label>
                            )}
                            <div className="mb-4 grid gap-3.5 lg:grid-cols-[minmax(0,1.76fr)_minmax(0,1fr)]">
                                <PriceChart
                                    key={focusItem.id}
                                    item={focusItem}
                                    range={range}
                                    setRange={setRange}
                                />
                                <Verdict
                                    item={focusItem}
                                    onToggle={() => toggleAlert(focusItem.id)}
                                />
                            </div>
                        </>
                    )}
                    {view === 'AI Insights' && !focusItem && (
                        <p className={`${panel} p-5 text-sm text-muted`}>
                            Добавьте товар, чтобы изучить историю его цен.
                        </p>
                    )}

                    {view === 'Collections' && (
                        <div className="mb-4 flex flex-wrap gap-2">
                            {['', ...new Set(items.map((item) => item.store))].map((domain) => (
                                <button
                                    key={domain}
                                    type="button"
                                    aria-pressed={store === domain}
                                    onClick={() => {
                                        setStore(domain);
                                        setPage(0);
                                    }}
                                    className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm ${store === domain ? 'border-[#674b88] bg-[#2b1e3e] text-[#e5d0ff]' : 'border-line bg-panel text-muted'}`}
                                >
                                    <Icon name="folder" size={16} />
                                    {domain || 'Все магазины'}
                                </button>
                            ))}
                        </div>
                    )}

                    {view === 'Dashboard' && !items.length && (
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
                                Вставьте ссылку на товар и задайте целевую цену. Здесь появится ваш
                                список отслеживания.
                            </p>
                            <button
                                type="button"
                                onClick={() => setTrackOpen(true)}
                                aria-haspopup="dialog"
                                className={`${primary} mt-5`}
                            >
                                <Icon name="plus" size={17} />
                                Добавить товар
                            </button>
                            <button
                                type="button"
                                onClick={() => navigate('Settings')}
                                className="mt-2 min-h-11 rounded-md text-sm font-semibold text-violet-soft hover:text-white"
                            >
                                Настроить уведомления
                            </button>
                        </section>
                    )}

                    {((view === 'Dashboard' && items.length > 0) ||
                        view === 'Price Alerts' ||
                        view === 'Collections') && (
                        <section
                            className={`${panel} overflow-hidden`}
                            aria-labelledby="tracked-heading"
                        >
                            <div className="flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5">
                                <div>
                                    <h2
                                        id="tracked-heading"
                                        className="text-[19px] font-semibold tracking-[-0.025em]"
                                    >
                                        {view === 'Price Alerts'
                                            ? 'Включённые правила уведомлений'
                                            : 'Отслеживаемые товары'}
                                    </h2>
                                    <p className="mt-0.5 text-sm text-muted">
                                        {view === 'Price Alerts'
                                            ? 'Измените правило, чтобы скорректировать целевую цену или отключить его.'
                                            : 'Отслеживайте товары и управляйте списком наблюдения.'}
                                    </p>
                                </div>
                                <div
                                    role="group"
                                    aria-label="Фильтр отслеживаемых товаров"
                                    className="flex max-w-full flex-wrap gap-0.5 rounded-[10px] border border-line bg-[#0d0d0e] p-[3px]"
                                >
                                    {filters.map((f, i) => (
                                        <button
                                            key={f}
                                            type="button"
                                            aria-pressed={filter === f}
                                            onClick={() => {
                                                setFilter(f);
                                                setPage(0);
                                            }}
                                            className={`flex min-h-11 items-center gap-1.5 rounded-[7px] px-2 text-sm font-semibold sm:px-2.5 ${filter === f ? 'bg-[#292331] text-[#e2caff] shadow-[inset_0_0_0_1px_#443650]' : 'text-muted hover:text-white'}`}
                                        >
                                            {f}
                                            {filter === f && (
                                                <span className="rounded-md bg-[#48355c] px-1.5 py-px text-xs font-bold text-[#efdcff]">
                                                    {counts[i]}
                                                </span>
                                            )}
                                        </button>
                                    ))}
                                </div>
                            </div>
                            {query && (
                                <div className="flex items-center gap-2 border-t border-line px-5 text-sm text-muted">
                                    Поиск: «{query}”{' '}
                                    <button
                                        type="button"
                                        className="min-h-11 font-semibold text-violet-soft"
                                        onClick={() => {
                                            setQuery('');
                                            setPage(0);
                                        }}
                                    >
                                        Очистить
                                    </button>
                                </div>
                            )}
                            <table className="block w-full text-left text-sm md:table">
                                <thead className="hidden bg-[#19191b] text-xs font-semibold tracking-[0.075em] text-[#c1bbc9] uppercase md:table-header-group">
                                    <tr className="border-y border-line">
                                        {[
                                            'Продукт',
                                            'Текущая цена',
                                            'Целевая цена',
                                            'Динамика за 7 дней',
                                            'Статус',
                                            'Действия',
                                        ].map((label, i) => (
                                            <th
                                                key={label}
                                                scope="col"
                                                className={`px-2 py-2.5 font-semibold ${i === 0 ? 'pl-5' : i === 5 ? 'pr-5 text-right' : ''}`}
                                            >
                                                {label}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="block md:table-row-group">
                                    {visible.map((item) => (
                                        <tr
                                            key={item.id}
                                            className="grid grid-cols-[1fr_1fr] items-center gap-x-2 gap-y-1 border-b border-line px-4 py-2 last:border-b-0 hover:bg-[#17151b] md:table-row md:px-0 md:py-0"
                                        >
                                            <td className="col-span-2 min-w-0 md:w-[33%] md:py-2 md:pr-2 md:pl-5">
                                                <button
                                                    type="button"
                                                    aria-label={`Посмотреть историю цен: ${item.name}`}
                                                    onClick={() => {
                                                        setSelection(item.id);
                                                        if (view !== 'Dashboard')
                                                            navigate('AI Insights');
                                                    }}
                                                    className="flex min-h-11 min-w-0 items-center gap-2.5 rounded-md text-left"
                                                >
                                                    <ProductArt art={item.art} />
                                                    <span className="min-w-0">
                                                        <span className="block text-sm leading-tight font-semibold hover:text-violet-soft">
                                                            {item.name}
                                                        </span>
                                                        <span className="mt-1 inline-block max-w-full rounded-[5px] border border-[#313036] bg-[#202024] px-1.5 text-xs leading-[17px] break-all text-[#c9c3d2]">
                                                            {item.store}
                                                        </span>
                                                    </span>
                                                </button>
                                            </td>
                                            <td className="px-2 font-semibold whitespace-nowrap">
                                                <span className="mr-1 text-xs font-normal text-muted md:hidden">
                                                    Текущая
                                                </span>
                                                <span className={drop(item) ? 'text-lime' : ''}>
                                                    {item.price == null ? '—' : money(item.price)}
                                                </span>
                                            </td>
                                            <td className="px-2 whitespace-nowrap text-[#d4cfdc]">
                                                <span className="mr-1 text-xs text-muted md:hidden">
                                                    Целевая
                                                </span>
                                                {item.target ? money(item.target) : '—'}
                                            </td>
                                            <td className="px-2">
                                                {item.price != null && <Sparkline item={item} />}
                                            </td>
                                            <td className="px-2 md:whitespace-nowrap">
                                                <ItemStatus
                                                    item={item}
                                                    syncing={syncing.includes(item.id)}
                                                />
                                            </td>
                                            <td className="col-span-2 px-2 md:pr-4">
                                                <div className="flex justify-end gap-0.5">
                                                    <IconButton
                                                        name="refresh"
                                                        label={`Обновить принудительно: ${item.name}`}
                                                        onClick={() => refresh([item.id])}
                                                        className="border-transparent bg-transparent"
                                                    />
                                                    <IconButton
                                                        name="edit"
                                                        label={`Изменить правило: ${item.name}`}
                                                        onClick={() =>
                                                            setModal({ kind: 'edit', item })
                                                        }
                                                        className="border-transparent bg-transparent"
                                                    />
                                                    <IconButton
                                                        name="trash"
                                                        label={`Удалить: ${item.name}`}
                                                        onClick={() =>
                                                            setModal({ kind: 'delete', item })
                                                        }
                                                        className="border-transparent bg-transparent hover:text-[#ffc3ad]"
                                                    />
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                    {!visible.length && (
                                        <tr className="block border-t border-line md:table-row">
                                            <td
                                                colSpan={6}
                                                className="block px-5 py-8 text-center text-sm text-muted md:table-cell"
                                            >
                                                Нет отслеживаемых товаров, соответствующих этому
                                                представлению.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                            <div className="flex items-center justify-between gap-2 border-t border-line px-4 py-1.5 sm:px-5">
                                <p className="text-sm text-muted">
                                    {filtered.length
                                        ? `${currentPage * pageSize + 1}–${currentPage * pageSize + visible.length} из ${filtered.length} товаров`
                                        : '0 товаров'}
                                </p>
                                <div className="flex gap-1">
                                    <button
                                        type="button"
                                        aria-label="Предыдущая страница"
                                        disabled={currentPage === 0}
                                        onClick={() => setPage(currentPage - 1)}
                                        className={`${iconButton} disabled:opacity-45`}
                                    >
                                        <Icon name="left" size={16} />
                                    </button>
                                    <button
                                        type="button"
                                        aria-label="Следующая страница"
                                        disabled={currentPage === maxPage}
                                        onClick={() => setPage(currentPage + 1)}
                                        className={`${iconButton} disabled:opacity-45`}
                                    >
                                        <Icon name="chevron" size={16} />
                                    </button>
                                </div>
                            </div>
                        </section>
                    )}

                    {view === 'Settings' && (
                        <div lang="ru" className="grid max-w-4xl gap-4">
                            <section
                                className={`${panel} flex flex-wrap items-center justify-between gap-3 p-5`}
                            >
                                <div className="min-w-0">
                                    <h2 className="text-lg font-semibold">Профиль</h2>
                                    <p className="mt-1 break-all text-sm text-muted">
                                        {session.email}
                                    </p>
                                </div>
                                <button
                                    type="button"
                                    onClick={onExit}
                                    className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-[#38343e] bg-[#1e1c21] px-3.5 text-sm font-semibold hover:bg-[#28232e]"
                                >
                                    Выйти из демо
                                </button>
                            </section>
                            <TelegramSettings
                                status={telegram}
                                expires={telegramExpiry}
                                onConnect={() => {
                                    setTelegram('pending');
                                    setTelegramExpiry(Date.now() + 600_000);
                                    setBotComplete(false);
                                    setBotOpen(true);
                                }}
                                onOpen={() => setBotOpen(true)}
                                onReset={() => {
                                    setTelegram('off');
                                    setBotComplete(false);
                                }}
                            />
                        </div>
                    )}
                </main>
            </div>
            {notice && (
                <div
                    role="status"
                    className="fixed right-4 bottom-4 z-30 flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-[11px] border border-[#5a4276] bg-[#241b31] px-4 py-3 text-sm font-medium shadow-xl"
                >
                    <Icon name="check" size={17} className="text-lime" />
                    {notice}
                </div>
            )}
            {trackOpen && (
                <TrackProductModal
                    initialUrl={url}
                    auto={auto}
                    onClose={closeTrack}
                    onSave={addItem}
                />
            )}
            {botOpen && (
                <Modal wide title="Telegram · демо-чат" onClose={() => setBotOpen(false)}>
                    <div lang="ru" className="grid gap-4 px-4 py-5 sm:px-6">
                        <div className="flex items-center gap-3">
                            <span className="grid size-11 shrink-0 place-items-center rounded-full border border-[#5e437c] bg-[#2c203b] text-violet-soft">
                                <Icon name="send" size={20} />
                            </span>
                            <div>
                                <p className="font-semibold">PricePulse Bot</p>
                                <p className="text-sm text-muted">Имитация чата Telegram</p>
                            </div>
                        </div>
                        <p
                            role={botComplete ? 'status' : undefined}
                            className="rounded-[11px] border border-[#4b3763] bg-[#21182e] p-3 text-sm leading-relaxed"
                        >
                            {botComplete
                                ? 'Готово! Telegram подключен. Статус в настройках уже обновился.'
                                : telegram === 'off'
                                  ? 'Срок действия ссылки истёк. Вернитесь в настройки и создайте новую.'
                                  : 'Нажмите /start, чтобы подтвердить привязку этого чата к вашему профилю PricePulse.'}
                        </p>
                        <div className="flex flex-wrap justify-end gap-2">
                            <button
                                type="button"
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-[#38343e] bg-[#1e1c21] px-3.5 text-sm font-semibold hover:bg-[#28232e]"
                                onClick={() => setBotOpen(false)}
                            >
                                {botComplete ? 'Вернуться в настройки' : 'Закрыть'}
                            </button>
                            {!botComplete && telegram === 'pending' && (
                                <button
                                    type="button"
                                    className={primary}
                                    onClick={() => {
                                        if (Date.now() >= telegramExpiry) {
                                            setTelegram('off');
                                            return;
                                        }
                                        setTelegram('connected');
                                        setBotComplete(true);
                                    }}
                                >
                                    <Icon name="send" size={16} />
                                    /start
                                </button>
                            )}
                        </div>
                    </div>
                </Modal>
            )}
            {modal && (
                <Modal
                    title={modal.kind === 'edit' ? 'Изменить правило' : 'Удалить отслеживание'}
                    onClose={() => setModal(null)}
                >
                    {modal.kind === 'edit' ? (
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                const data = new FormData(e.currentTarget);
                                const name = String(data.get('name')).trim();
                                if (!name) return;
                                const target = Number(data.get('target'));
                                setItems((prev) =>
                                    prev.map((item) =>
                                        item.id === modal.item.id
                                            ? {
                                                  ...item,
                                                  name,
                                                  target,
                                                  alert: data.has('alert'),
                                                  rule: item.rule
                                                      ? { ...item.rule, target }
                                                      : undefined,
                                              }
                                            : item,
                                    ),
                                );
                                setModal(null);
                                setNotice('Правило отслеживания обновлено.');
                            }}
                            className="grid gap-3"
                        >
                            <label className="grid gap-1 text-sm text-muted">
                                Название товара
                                <input
                                    autoFocus
                                    required
                                    name="name"
                                    defaultValue={modal.item.name}
                                    className="min-h-11 rounded-lg border border-line bg-[#0e0e10] px-3 text-white"
                                />
                            </label>
                            <label className="grid gap-1 text-sm text-muted">
                                Целевая цена ($)
                                <input
                                    required
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    name="target"
                                    defaultValue={modal.item.target || undefined}
                                    className="min-h-11 rounded-lg border border-line bg-[#0e0e10] px-3 text-white"
                                />
                            </label>
                            <label className="flex min-h-11 items-center gap-2 text-sm">
                                <input
                                    type="checkbox"
                                    name="alert"
                                    defaultChecked={modal.item.alert}
                                    className="size-5 accent-[#a975ff]"
                                />
                                Включить уведомления о наличии и цене
                            </label>
                            {modal.item.rule && (
                                <p className="break-words text-sm text-muted">
                                    {modal.item.rule.method === 'ai'
                                        ? 'Умное извлечение с помощью ИИ'
                                        : `CSS-селектор: ${modal.item.rule.selector}`}{' '}
                                    ·{' '}
                                    {modal.item.rule.channels.join(', ') ||
                                        'Нет каналов уведомлений'}
                                    {modal.item.rule.restock &&
                                        ' · Уведомления о поступлении включены'}
                                </p>
                            )}
                            <button type="submit" className={primary}>
                                Сохранить правило
                            </button>
                        </form>
                    ) : (
                        <>
                            <p className="text-sm leading-relaxed text-muted">
                                Remove {modal.item.name} from your watchlist? Its alert rule will
                                also be removed.
                            </p>
                            <div className="mt-5 flex justify-end gap-2">
                                <button
                                    autoFocus
                                    type="button"
                                    onClick={() => setModal(null)}
                                    className="min-h-11 rounded-lg border border-line px-3 text-sm"
                                >
                                    Отмена
                                </button>
                                <button
                                    type="button"
                                    onClick={() => {
                                        setItems((prev) =>
                                            prev.filter((item) => item.id !== modal.item.id),
                                        );
                                        setModal(null);
                                        setNotice('Отслеживание удалено.');
                                    }}
                                    className="min-h-11 rounded-lg border border-[#a65b61] bg-[#803c46] px-3 text-sm font-semibold text-white"
                                >
                                    Удалить отслеживание
                                </button>
                            </div>
                        </>
                    )}
                </Modal>
            )}
        </div>
    );
}
