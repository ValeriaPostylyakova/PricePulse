import type { FC } from 'react';
import { useUIStore } from '../shared/model/ui-store';
import { Icon, IconButton } from '../shared/ui';

export interface HeaderProps {
    className?: string;
}

export const Header: FC<HeaderProps> = () => {
    const setMobileNav = useUIStore((state) => state.setMobileNav);

    return (
        <header className="relative z-20 border-b border-[#222224] bg-[#101011]">
            <div className="mx-auto flex max-w-[1580px] flex-wrap items-center gap-2 px-4 py-3 sm:gap-3 lg:min-h-[77px] lg:flex-nowrap lg:px-7">
                <IconButton
                    name="menu"
                    label="Открыть навигацию"
                    className="lg:hidden"
                    onClick={() => setMobileNav(true)}
                />
                <span className="mr-auto text-lg font-bold tracking-tight lg:hidden">
                    Price<span className="text-violet-soft">Pulse</span>
                </span>
                <form
                    noValidate
                    onSubmit={(e) => {
                        e.preventDefault();
                        // setTrackOpen(true);
                    }}
                    className="relative order-last flex min-w-0 flex-[1_0_100%] flex-wrap items-center gap-1.5 rounded-[12px] border border-[#303032] bg-[#151516] p-1.5 sm:flex-nowrap lg:order-none lg:flex-[1_1_620px]"
                >
                    <div className="flex min-h-11 min-w-0 flex-[1_0_100%] items-center gap-2 pl-2 sm:flex-[1_1_185px]">
                        <Icon name="link" size={18} className="shrink-0 text-[#ac92ce]" />
                        <input
                            aria-label="Быстрое добавление ссылки на товар"
                            inputMode="url"
                            // value={url}
                            // onChange={(e) => setUrl(e.target.value)}
                            placeholder="Вставьте ссылку на товар для отслеживания..."
                            className="min-h-10 w-full min-w-0 rounded-md text-sm text-white placeholder:text-muted"
                        />
                    </div>

                    <button
                        // ref={trackButton}
                        className={`inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[#b997ff] bg-[linear-gradient(180deg,#a975ff,#8650e7)] px-3.5 text-sm font-bold text-[#160b27] shadow-[inset_0_1px_0_#f1e1ff70,0_2px_12px_#8548ed40] transition-colors hover:border-[#e0c7ff] hover:brightness-110 ml-auto`}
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
                        onClick={() => {
                            // setUtilities(utilities === 'search' ? null : 'search');
                        }}
                        // className={query ? 'text-violet-soft' : ''}
                    />

                    <IconButton
                        name="bell"
                        // label={`Уведомления${unread && alerts.length ? `, ${alerts.length} unread` : ''}`}
                        // onClick={() =>
                        //     setUtilities(utilities === 'notifications' ? null : 'notifications')
                        // }
                    >
                        {/* {unread && alerts.length > 0 && (
                            <span className="absolute -top-1 -right-1 grid min-h-4 min-w-4 place-items-center rounded-full border border-[#19131f] bg-[#b787ff] px-0.5 text-xs leading-none font-extrabold text-[#201333]">
                                {alerts.length}
                            </span>
                        )} */}
                    </IconButton>
                    <button
                        type="button"
                        aria-label="Обновить всё"
                        title="Обновить всё"
                        // onClick={() => refresh(items.map((item) => item.id))}
                        className={`relative inline-flex size-11 shrink-0 items-center justify-center rounded-[10px] border border-line bg-[#161618] text-muted transition-colors hover:border-[#504464] hover:bg-[#24202d] hover:text-white gap-2 xl:w-auto xl:px-3`}
                    >
                        <Icon
                            name="refresh"
                            size={16}
                            // className={syncing.length ? 'animate-spin' : ''}
                        />
                        <span className="hidden text-sm font-semibold xl:inline">Обновить всё</span>
                    </button>
                    {/* {utilities && (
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
                                            if (view === 'Settings' || view === 'AI Insights')
                                                onNavigate('Dashboard');
                                        }}
                                        className="min-h-11 w-full rounded-lg border border-line bg-[#0c0c0d] px-3 text-sm placeholder:text-muted"
                                    />
                                    <p className="mt-2 text-sm text-muted">
                                        Результаты отображаются в списке отслеживаемых товаров.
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
                    )} */}
                </div>
            </div>
        </header>
    );
};
