import { useEffect, useRef, useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useAuthStore } from '../features/auth';
import { AInsightsPage, DashboardPage, ProductListPage, SettingsPage } from '../pages';
import {
    initial,
    type Filter,
    type Item,
    type Range,
    type TrackingRule,
    type View,
} from '../shared/constants';
import { drop, reached } from '../shared/lib/hasPriceDrop';
import { useCurrentView } from '../shared/lib/useCurrentView';
import { Icon } from '../shared/ui/icon';
import { TrackProductModal } from '../widgets';
import ItemModal from '../widgets/ItemModal';
import { ROUTES } from './router/routes';

const viewPaths: Record<View, string> = {
    Dashboard: ROUTES.DASHBOARD,
    'Price Alerts': ROUTES.ALERTS,
    'AI Insights': ROUTES.INSIGHTS,
    Collections: ROUTES.COLLECTIONS,
    Settings: ROUTES.SETTINGS,
};
export type DemoSession = { email: string; samples: boolean };

export default function App() {
    const view = useCurrentView();

    if (!view) {
        return <Navigate to={ROUTES.DASHBOARD} replace />;
    }

    return <Workspace />;
}

function Workspace() {
    const session = useAuthStore((s) => s.session);
    const navigate = useNavigate();

    const view = useCurrentView();

    const [items, setItems] = useState<Item[]>(() => (session?.samples ? initial : []));
    const [filter, setFilter] = useState<Filter>('All Items');
    const [range, setRange] = useState<Range>('1M');
    const [selection, setSelection] = useState(1);
    const [url, setUrl] = useState('');
    const [trackOpen, setTrackOpen] = useState(false);

    const [auto, setAuto] = useState(true);
    const [utilities, setUtilities] = useState<'search' | 'notifications' | null>(null);
    const [query, setQuery] = useState('');
    const [store, setStore] = useState('');
    const [page, setPage] = useState(0);
    const [syncing, setSyncing] = useState<number[]>([]);
    const [modal, setModal] = useState<{
        kind: 'edit' | 'delete';
        item: Item;
    } | null>(null);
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
        navigate(ROUTES.DASHBOARD);
        setQuery('');
        setUrl('');
        closeTrack();
        setNotice('Товар добавлен в демонстрационный список наблюдения.');
    }

    return (
        <>
            {view === 'Dashboard' && (
                <DashboardPage
                    items={items}
                    drops={drops}
                    saving={saving}
                    average={average}
                    focusItem={focusItem}
                    range={range}
                    setRange={setRange}
                    onToggleAlert={toggleAlert}
                    onAddProduct={() => setTrackOpen(true)}
                />
            )}
            {view === 'AI Insights' && (
                <AInsightsPage
                    items={items}
                    focusItem={focusItem}
                    range={range}
                    setRange={setRange}
                    onSelect={setSelection}
                    onToggleAlert={toggleAlert}
                />
            )}
            {((view === 'Dashboard' && items.length > 0) ||
                view === 'Price Alerts' ||
                view === 'Collections') && (
                <ProductListPage
                    view={view}
                    items={items}
                    store={store}
                    setStore={setStore}
                    setPage={setPage}
                    filter={filter}
                    setFilter={setFilter}
                    counts={counts}
                    query={query}
                    setQuery={setQuery}
                    visible={visible}
                    filtered={filtered}
                    currentPage={currentPage}
                    maxPage={maxPage}
                    syncing={syncing}
                    refresh={refresh}
                    setModal={setModal}
                    setSelection={setSelection}
                    pageSize={pageSize}
                    setTrackOpen={setTrackOpen}
                />
            )}
            {view === 'Settings' && <SettingsPage />}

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

            {modal && (
                <ItemModal
                    kind={modal.kind}
                    item={modal.item}
                    onClose={() => setModal(null)}
                    onSave={({ name, target, alert }) => {
                        setItems((prev) =>
                            prev.map((item) =>
                                item.id === modal.item.id
                                    ? {
                                          ...item,
                                          name,
                                          target,
                                          alert,
                                          rule: item.rule ? { ...item.rule, target } : undefined,
                                      }
                                    : item,
                            ),
                        );
                        setModal(null);
                        setNotice('Правило отслеживания обновлено.');
                    }}
                    onDelete={() => {
                        setItems((prev) => prev.filter((item) => item.id !== modal.item.id));
                        setModal(null);
                        setNotice('Отслеживание удалено.');
                    }}
                />
            )}
        </>
    );
}
