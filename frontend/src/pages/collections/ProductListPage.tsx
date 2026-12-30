import { useNavigate } from 'react-router';
import { ROUTES } from '../../app/router/routes';
import { useAuthStore } from '../../features/auth';
import { filters } from '../../shared/constants';
import { money } from '../../shared/lib/formatСurrency';
import { drop } from '../../shared/lib/hasPriceDrop';
import { Icon, IconButton, ItemStatus, ProductArt, Sparkline } from '../../shared/ui';

type Props = {
    view: any;
    items: any[];
    store: string;
    setStore: (value: string) => void;
    setPage: (value: number) => void;
    setTrackOpen: (value: boolean) => void;
    filter: string;
    setFilter: (value: any) => void;
    counts: number[];
    query: string;
    setQuery: (value: string) => void;
    visible: any[];
    filtered: any[];
    currentPage: number;
    maxPage: number;
    syncing: number[];
    refresh: (ids: number[]) => void;
    setModal: (value: any) => void;
    setSelection: (id: number) => void;

    pageSize: number;
};

const panel = 'rounded-[17px] border border-line bg-panel shadow-[0_2px_9px_#0004]';
const iconButton =
    'relative inline-flex size-11 shrink-0 items-center justify-center rounded-[10px] border border-line bg-[#161618] text-muted transition-colors hover:border-[#504464] hover:bg-[#24202d] hover:text-white';

export default function ProductListPage(props: Props) {
    const {
        view,
        items,
        store,
        setStore,
        setPage,
        filter,
        setFilter,
        counts,
        query,
        setQuery,
        visible,
        filtered,
        currentPage,
        maxPage,
        syncing,
        refresh,
        setModal,
        setSelection,
        setTrackOpen,
        pageSize,
    } = props;

    const navigate = useNavigate();
    const session = useAuthStore((s) => s.session);

    return (
        <>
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
                        Вставьте ссылку на товар и задайте целевую цену. Здесь появится ваш список
                        отслеживания.
                    </p>
                    <button
                        type="button"
                        onClick={() => setTrackOpen(true)}
                        aria-haspopup="dialog"
                        className={`inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[#b997ff] bg-[linear-gradient(180deg,#a975ff,#8650e7)] px-3.5 text-sm font-bold text-[#160b27] shadow-[inset_0_1px_0_#f1e1ff70,0_2px_12px_#8548ed40] transition-colors hover:border-[#e0c7ff] hover:brightness-110 mt-5`}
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

            {((view === 'Dashboard' && items.length > 0) ||
                view === 'Price Alerts' ||
                view === 'Collections') && (
                <section className={`${panel} overflow-hidden`} aria-labelledby="tracked-heading">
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
                                                if (view !== 'Dashboard') navigate('AI Insights');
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
                                                onClick={() => setModal({ kind: 'edit', item })}
                                                className="border-transparent bg-transparent"
                                            />
                                            <IconButton
                                                name="trash"
                                                label={`Удалить: ${item.name}`}
                                                onClick={() => setModal({ kind: 'delete', item })}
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
        </>
    );
}
