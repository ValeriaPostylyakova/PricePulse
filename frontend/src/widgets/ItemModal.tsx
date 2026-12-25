import type { FormEvent } from 'react';
import type { Item } from '../shared/constants';
import { Modal } from '../shared/ui';

const primary =
    'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[#b997ff] bg-[linear-gradient(180deg,#a975ff,#8650e7)] px-3.5 text-sm font-bold text-[#160b27] shadow-[inset_0_1px_0_#f1e1ff70,0_2px_12px_#8548ed40] transition-colors hover:border-[#e0c7ff] hover:brightness-110';

export default function ItemModal({
    kind,
    item,
    onClose,
    onSave,
    onDelete,
}: {
    kind: 'edit' | 'delete';
    item: Item;
    onClose: () => void;
    onSave: (values: { name: string; target: number; alert: boolean }) => void;
    onDelete: () => void;
}) {
    function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        const data = new FormData(e.currentTarget);
        const name = String(data.get('name')).trim();
        if (!name) return;
        onSave({
            name,
            target: Number(data.get('target')),
            alert: data.has('alert'),
        });
    }

    return (
        <Modal
            title={kind === 'edit' ? 'Изменить правило' : 'Удалить отслеживание'}
            onClose={onClose}
        >
            {kind === 'edit' ? (
                <form onSubmit={submit} className="grid gap-3">
                    <label className="grid gap-1 text-sm text-muted">
                        Название товара
                        <input
                            autoFocus
                            required
                            name="name"
                            defaultValue={item.name}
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
                            defaultValue={item.target || undefined}
                            className="min-h-11 rounded-lg border border-line bg-[#0e0e10] px-3 text-white"
                        />
                    </label>
                    <label className="flex min-h-11 items-center gap-2 text-sm">
                        <input
                            type="checkbox"
                            name="alert"
                            defaultChecked={item.alert}
                            className="size-5 accent-[#a975ff]"
                        />
                        Включить уведомления о наличии и цене
                    </label>
                    {item.rule && (
                        <p className="break-words text-sm text-muted">
                            {item.rule.method === 'ai'
                                ? 'Умное извлечение с помощью ИИ'
                                : `CSS-селектор: ${item.rule.selector}`}{' '}
                            · {item.rule.channels.join(', ') || 'Нет каналов уведомлений'}
                            {item.rule.restock && ' · Уведомления о поступлении включены'}
                        </p>
                    )}
                    <button type="submit" className={primary}>
                        Сохранить правило
                    </button>
                </form>
            ) : (
                <>
                    <p className="text-sm leading-relaxed text-muted">
                        Remove {item.name} from your watchlist? Its alert rule will also be removed.
                    </p>
                    <div className="mt-5 flex justify-end gap-2">
                        <button
                            autoFocus
                            type="button"
                            onClick={onClose}
                            className="min-h-11 rounded-lg border border-line px-3 text-sm"
                        >
                            Отмена
                        </button>
                        <button
                            type="button"
                            onClick={onDelete}
                            className="min-h-11 rounded-lg border border-[#a65b61] bg-[#803c46] px-3 text-sm font-semibold text-white"
                        >
                            Удалить отслеживание
                        </button>
                    </div>
                </>
            )}
        </Modal>
    );
}
