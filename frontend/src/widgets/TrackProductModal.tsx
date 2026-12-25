import { useId, useRef, useState, type FormEvent } from 'react';
import type { Channel, TrackingRule } from '../shared/constants';
import { channels } from '../shared/constants';
import { parseProductUrl } from '../shared/lib/parseProductUrl';
import { Modal } from '../shared/ui/Modal';
import { Icon } from '../shared/ui/icon';

const sampleUrl = 'https://www.amazon.com/sony-wh-1000xm5/dp/B09XS7JWHH';
const methods = [
    {
        value: 'ai',
        name: 'Умное извлечение с помощью ИИ',
        icon: 'sparkle',
        detail: 'ИИ автоматически определяет цену и наличие товара',
    },
    {
        value: 'css',
        name: 'CSS-селектор',
        icon: 'code',
        detail: 'Ручное указание элемента',
    },
] as const;

interface TrackProductModalProps {
    initialUrl: string;
    auto: boolean;
    onClose: () => void;
    onSave: (rule: TrackingRule) => void;
}

export function TrackProductModal({ initialUrl, auto, onClose, onSave }: TrackProductModalProps) {
    const [url, setUrl] = useState(initialUrl.trim() || sampleUrl);
    const [method, setMethod] = useState<TrackingRule['method']>(auto ? 'ai' : 'css');
    const [selected, setSelected] = useState<Channel[]>(['Web Push', 'Telegram Bot']);
    const uid = useId();
    const urlRef = useRef<HTMLInputElement>(null);
    const validUrl = parseProductUrl(url);
    const field =
        'min-h-11 min-w-0 rounded-[9px] border border-[#38343e] bg-[#0e0e10] text-sm text-[#f6f3fa] focus-within:border-[#a378ec]';
    const groupLabel = 'text-sm font-semibold text-[#e6e0ec]';

    function submit(e: FormEvent<HTMLFormElement>) {
        e.preventDefault();
        if (!validUrl) {
            urlRef.current?.focus();
            return;
        }
        const data = new FormData(e.currentTarget);
        onSave({
            url: validUrl,
            method,
            selector: method === 'css' ? String(data.get('selector')).trim() : undefined,
            condition: data.get('trigger') === 'at-or-below' ? 'at-or-below' : 'below',
            target: Number(data.get('target')),
            restock: data.has('restock'),
            channels: selected,
        });
    }

    return (
        <Modal title="Отслеживание нового товара" onClose={onClose} wide>
            <form onSubmit={submit}>
                <div className="grid gap-[18px] px-4 py-5 sm:px-6">
                    <div className="grid gap-2">
                        <div className="flex flex-wrap items-center justify-between gap-1.5">
                            <label htmlFor={`${uid}-url`} className={groupLabel}>
                                Ссылка на товар
                            </label>
                            <span
                                id={`${uid}-validation`}
                                aria-live="polite"
                                className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${validUrl ? 'border-[#34452a] bg-[#202b19] text-lime' : 'border-[#543a33] bg-[#2d211e] text-[#ffc3ad]'}`}
                            >
                                {validUrl && <Icon name="check" size={12} />}
                                {validUrl
                                    ? 'Ссылка действительна'
                                    : 'Введите действительную ссылку'}
                            </span>
                        </div>
                        <div className={`${field} flex items-center gap-2.5 px-3`}>
                            <Icon name="link" size={17} className="shrink-0 text-[#ac92ce]" />
                            <input
                                ref={urlRef}
                                id={`${uid}-url`}
                                inputMode="url"
                                required
                                aria-invalid={!validUrl}
                                aria-describedby={`${uid}-validation`}
                                value={url}
                                onChange={(e) => setUrl(e.target.value)}
                                className="min-h-11 w-full min-w-0 rounded-md"
                            />
                        </div>
                    </div>
                    <fieldset className="min-w-0">
                        <legend className={`${groupLabel} mb-2`}>Способ извлечения данных</legend>
                        <div className="grid grid-cols-2 gap-2 sm:gap-3">
                            {methods.map((option) => (
                                <label key={option.value} className="relative block cursor-pointer">
                                    <input
                                        type="radio"
                                        name="method"
                                        value={option.value}
                                        checked={method === option.value}
                                        onChange={() => setMethod(option.value)}
                                        className="peer sr-only"
                                    />
                                    <span
                                        className={`flex h-full min-w-0 flex-col gap-1.5 rounded-[11px] border p-3 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-violet-soft ${method === option.value ? 'border-[#8d63c5] bg-[linear-gradient(135deg,#312142,#22192c)] shadow-[inset_0_0_0_1px_#9362d028]' : 'border-line bg-[#19191b] hover:border-[#504464]'}`}
                                    >
                                        <span className="flex items-start justify-between gap-2">
                                            <span
                                                className={`grid size-8 shrink-0 place-items-center rounded-lg border ${method === option.value ? 'border-[#654682] bg-[#3d2a54] text-violet-soft' : 'border-[#36323b] bg-[#242127] text-muted'}`}
                                            >
                                                <Icon name={option.icon} size={16} />
                                            </span>
                                            <span
                                                aria-hidden="true"
                                                className={`grid size-4 shrink-0 place-items-center rounded-full border ${method === option.value ? 'border-[#b98cff]' : 'border-[#726a7b]'}`}
                                            >
                                                {method === option.value && (
                                                    <span className="size-2 rounded-full bg-[#b98cff]" />
                                                )}
                                            </span>
                                        </span>
                                        <span className="text-sm leading-tight font-semibold">
                                            {option.name}
                                        </span>
                                        <span className="text-sm leading-snug text-muted">
                                            {option.detail}
                                        </span>
                                    </span>
                                </label>
                            ))}
                        </div>
                        {method === 'css' && (
                            <label className={`mt-3 grid gap-2 ${groupLabel}`}>
                                CSS-селектор элемента с ценой
                                <input
                                    required
                                    pattern=".*\S.*"
                                    name="selector"
                                    placeholder=".product-price"
                                    className={`${field} px-3 font-normal placeholder:text-muted`}
                                />
                            </label>
                        )}
                    </fieldset>
                    <fieldset className="min-w-0">
                        <legend className={`${groupLabel} mb-2`}>Условие оповещения</legend>
                        <div className="grid grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] gap-2 sm:gap-3">
                            <div className="relative">
                                <select
                                    name="trigger"
                                    aria-label="Условие ценового оповещения"
                                    className={`${field} w-full appearance-none pr-8 pl-2.5`}
                                >
                                    <option value="below">Цена опустится ниже</option>
                                    <option value="at-or-below">
                                        Цена достигнет указанного значения или опустится ниже
                                    </option>
                                </select>
                                <Icon
                                    name="caret"
                                    size={15}
                                    className="pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted"
                                />
                            </div>
                            <label className={`${field} flex items-center gap-1.5 px-2.5`}>
                                <span aria-hidden="true" className="text-muted">
                                    $
                                </span>
                                <input
                                    aria-label="Целевая цена в долларах"
                                    type="number"
                                    name="target"
                                    min="0.01"
                                    step="0.01"
                                    defaultValue="250.00"
                                    required
                                    className="min-h-10 w-full min-w-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                                />
                            </label>
                        </div>
                        <label className="mt-1 flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-[#d8d0df]">
                            <input
                                type="checkbox"
                                name="restock"
                                className="size-[18px] shrink-0 accent-[#aa79ff]"
                            />
                            Также уведомлять, когда товар снова появится в наличии
                        </label>
                    </fieldset>
                    <fieldset className="-mt-2 min-w-0">
                        <legend className={`${groupLabel} mb-2`}>Способ уведомления</legend>
                        <div className="flex flex-wrap gap-2">
                            {channels.map(([channel, icon]) => {
                                const active = selected.includes(channel);
                                return (
                                    <button
                                        key={channel}
                                        type="button"
                                        aria-pressed={active}
                                        onClick={() =>
                                            setSelected((prev) =>
                                                active
                                                    ? prev.filter((value) => value !== channel)
                                                    : [...prev, channel],
                                            )
                                        }
                                        className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-sm font-medium ${active ? 'border-[#694c8b] bg-[#2c203b] text-[#e4ceff] hover:bg-[#39274e]' : 'border-[#37323d] bg-[#19191b] text-muted hover:border-[#655476]'}`}
                                    >
                                        <Icon name={icon} size={15} />
                                        {channel === 'Web Push'
                                            ? 'Push-уведомления'
                                            : channel === 'Telegram Bot'
                                              ? 'Бот Telegram'
                                              : channel}
                                        {active && <Icon name="check" size={13} />}
                                    </button>
                                );
                            })}
                        </div>
                    </fieldset>
                </div>
                <footer className="flex flex-wrap justify-end gap-2 border-t border-line bg-[#161617] px-4 py-3.5 sm:px-6">
                    <button
                        type="button"
                        onClick={onClose}
                        className="min-h-11 rounded-[10px] border border-[#38343e] bg-[#1e1c21] px-4 text-sm font-semibold hover:bg-[#28232e]"
                    >
                        Отмена
                    </button>
                    <button
                        type="submit"
                        className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[#b997ff] bg-[linear-gradient(180deg,#a975ff,#8650e7)] px-3.5 text-sm font-bold text-[#160b27] shadow-[inset_0_1px_0_#f1e1ff70,0_2px_12px_#8548ed40] transition-colors hover:border-[#e0c7ff] hover:brightness-110"
                    >
                        <Icon name="plus" size={17} />
                        Начать отслеживание
                    </button>
                </footer>
            </form>
        </Modal>
    );
}
