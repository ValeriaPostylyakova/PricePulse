import type { Item, Range } from '../../shared/constants';
import { PriceChart, Verdict } from '../../widgets';

type Props = {
    items: Item[];
    focusItem?: Item;
    range: Range;
    setRange: (range: Range) => void;
    onSelect: (id: number) => void;
    onToggleAlert: (id: number) => void;
};

export default function AInsightsPage({
    items,
    focusItem,
    range,
    setRange,
    onSelect,
    onToggleAlert,
}: Props) {
    return (
        <>
            {focusItem ? (
                <>
                    <label className="mb-4 flex flex-wrap items-center gap-2 text-sm text-muted">
                        Анализ товара{' '}
                        <select
                            value={focusItem.id}
                            onChange={(e) => onSelect(Number(e.target.value))}
                            className="min-h-11 max-w-full rounded-lg border border-line bg-panel px-3 text-white"
                        >
                            {items.map((item) => (
                                <option key={item.id} value={item.id}>
                                    {item.name}
                                </option>
                            ))}
                        </select>
                    </label>
                    <div className="mb-4 grid gap-3.5 lg:grid-cols-[minmax(0,1.76fr)_minmax(0,1fr)]">
                        <PriceChart
                            key={focusItem.id}
                            item={focusItem}
                            range={range}
                            setRange={setRange}
                        />
                        <Verdict item={focusItem} onToggle={() => onToggleAlert(focusItem.id)} />
                    </div>
                </>
            ) : (
                <p
                    className={`rounded-[17px] border border-line bg-panel shadow-[0_2px_9px_#0004] p-5 text-sm text-muted`}
                >
                    Добавьте товар, чтобы изучить историю его цен.
                </p>
            )}
        </>
    );
}
