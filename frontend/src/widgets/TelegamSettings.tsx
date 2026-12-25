import { useEffect, useState } from 'react';
import { Icon } from '../shared/ui/icon';

interface TelegramSettingsProps {
    status: 'off' | 'pending' | 'connected';
    expires: number;
    onConnect: () => void;
    onOpen: () => void;
    onReset: () => void;
}

export function TelegramSettings({
    status,
    expires,
    onConnect,
    onOpen,
    onReset,
}: TelegramSettingsProps) {
    const [now, setNow] = useState(Date.now);

    useEffect(() => {
        if (status !== 'pending') return;
        setNow(Date.now());
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(timer);
    }, [status, expires]);
    const seconds = Math.max(0, Math.ceil((expires - now) / 1000));
    const expired = status === 'pending' && !seconds;
    const label =
        status === 'connected'
            ? 'Telegram подключен'
            : expired
              ? 'Ссылка истекла'
              : status === 'pending'
                ? 'Ожидаем подтверждения'
                : 'Не подключен';
    return (
        <section
            lang="ru"
            className={`rounded-[17px] border border-line bg-panel shadow-[0_2px_9px_#0004] overflow-hidden`}
            aria-labelledby="integration-heading"
        >
            <div className="border-b border-line p-5">
                <h2 id="integration-heading" className="text-lg font-semibold">
                    Интеграции
                </h2>
                <p className="mt-1 text-sm text-muted">
                    Выберите, где получать уведомления о товарах.
                </p>
            </div>
            <div className="p-5">
                <div className="flex flex-wrap items-start gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-[10px] border border-[#5e437c] bg-[#2c203b] text-violet-soft">
                        <Icon name="send" size={21} />
                    </span>
                    <div className="min-w-0 flex-1">
                        <h3 className="font-semibold">Telegram</h3>
                        <p className="mt-1 text-sm text-muted">
                            Уведомления о снижении цены и возвращении товаров в наличие.
                        </p>
                    </div>
                    <span
                        role="status"
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${status === 'connected' ? 'border-[#34452a] bg-[#202b19] text-lime' : status === 'pending' && !expired ? 'border-[#594078] bg-[#2d2041] text-[#e1c7ff]' : 'border-[#3c3841] bg-[#201e23] text-muted'}`}
                    >
                        <span className="size-1.5 rounded-full bg-current" />
                        {label}
                    </span>
                </div>
                {status === 'pending' && !expired && (
                    <div className="mt-4 rounded-[11px] border border-[#4b3763] bg-[#21182e] p-3 text-sm">
                        <p>
                            Нажмите <code className="font-semibold text-violet-soft">/start</code> в
                            демо-чате. Статус здесь обновится автоматически.
                        </p>
                        <p className="mt-1 text-muted">
                            Ссылка действует ещё {Math.floor(seconds / 60)}:
                            {String(seconds % 60).padStart(2, '0')}.
                        </p>
                    </div>
                )}
                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    {status === 'connected' ? (
                        <button
                            type="button"
                            onClick={onReset}
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-[#38343e] bg-[#1e1c21] px-3.5 text-sm font-semibold hover:bg-[#28232e]"
                        >
                            Отключить Telegram
                        </button>
                    ) : status === 'pending' && !expired ? (
                        <>
                            <button
                                type="button"
                                onClick={onOpen}
                                className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[#b997ff] bg-[linear-gradient(180deg,#a975ff,#8650e7)] px-3.5 text-sm font-bold text-[#160b27] shadow-[inset_0_1px_0_#f1e1ff70,0_2px_12px_#8548ed40] transition-colors hover:border-[#e0c7ff] hover:brightness-110"
                            >
                                <Icon name="send" size={16} />
                                Открыть демо-чат
                            </button>
                            <button
                                type="button"
                                onClick={onReset}
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-[#38343e] bg-[#1e1c21] px-3.5 text-sm font-semibold hover:bg-[#28232e]"
                            >
                                Отменить
                            </button>
                        </>
                    ) : (
                        <button
                            type="button"
                            onClick={onConnect}
                            className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[#b997ff] bg-[linear-gradient(180deg,#a975ff,#8650e7)] px-3.5 text-sm font-bold text-[#160b27] shadow-[inset_0_1px_0_#f1e1ff70,0_2px_12px_#8548ed40] transition-colors hover:border-[#e0c7ff] hover:brightness-110"
                        >
                            <Icon name="send" size={16} />
                            {expired ? 'Создать новую ссылку' : 'Подключить Telegram'}
                        </button>
                    )}
                    <span className="text-sm text-muted">Демо: реальный бот не подключается.</span>
                </div>
            </div>
        </section>
    );
}
