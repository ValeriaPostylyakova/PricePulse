import { useEffect, useState } from 'react';
import { Icon } from '../../../shared/ui';

import { useAuthStore } from '../../auth';
import {
    useConnectTelegram,
    useDisconnectTelegram,
    useTelegramStatusPoll,
} from '../api/telegramQuery';
import { useTelegramStore } from '../model/useTelegramStore';

export function TelegramSettings() {
    const session = useAuthStore((s) => s.session);
    const isDemo = session?.type === 'demo';

    const status = useTelegramStore((state) => state.status);
    const connectUrl = useTelegramStore((state) => state.connectUrl);
    const expiresAt = useTelegramStore((state) => state.expiresAt);
    const reset = useTelegramStore((state) => state.reset);

    const connectMutation = useConnectTelegram();
    const disconnectMutation = useDisconnectTelegram();
    useTelegramStatusPoll();

    const isBusy = connectMutation.isPending || disconnectMutation.isPending;
    const hasError = connectMutation.isError || disconnectMutation.isError;

    const [now, setNow] = useState(Date.now);

    useEffect(() => {
        if (status !== 'pending') return;
        setNow(Date.now());
        const timer = window.setInterval(() => setNow(Date.now()), 1000);
        return () => window.clearInterval(timer);
    }, [status, expiresAt]);

    const seconds = Math.max(0, Math.ceil((expiresAt - now) / 1000));
    const expired = status === 'pending' && !seconds;

    const label =
        status === 'connected'
            ? 'Telegram подключен'
            : expired
              ? 'Ссылка истекла'
              : status === 'pending'
                ? 'Ожидаем подтверждения'
                : 'Не подключен';

    const handleConnect = () => {
        if (isDemo || isBusy) return;
        connectMutation.mutate();
    };

    const handleOpenChat = () => {
        if (connectUrl) {
            window.open(connectUrl, '_blank', 'noopener,noreferrer');
        }
    };

    const handleReset = () => {
        if (isBusy) return;
        if (status === 'connected') {
            disconnectMutation.mutate();
        } else {
            reset();
        }
    };

    return (
        <section
            lang="ru"
            className="overflow-hidden rounded-[17px] border border-line bg-panel shadow-[0_2px_9px_#0004]"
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
                        className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${
                            status === 'connected'
                                ? 'border-[#34452a] bg-[#202b19] text-lime'
                                : status === 'pending' && !expired
                                  ? 'border-[#594078] bg-[#2d2041] text-[#e1c7ff]'
                                  : 'border-[#3c3841] bg-[#201e23] text-muted'
                        }`}
                    >
                        <span className="size-1.5 rounded-full bg-current" />
                        {label}
                    </span>
                </div>

                {status === 'pending' && !expired && (
                    <div className="mt-4 rounded-[11px] border border-[#4b3763] bg-[#21182e] p-3 text-sm">
                        <p>
                            Нажмите <code className="font-semibold text-violet-soft">/start</code> в
                            чате. Статус здесь обновится автоматически.
                        </p>
                        <p className="mt-1 text-muted">
                            Ссылка действует ещё {Math.floor(seconds / 60)}:
                            {String(seconds % 60).padStart(2, '0')}.
                        </p>
                    </div>
                )}

                {hasError && (
                    <p role="alert" className="mt-3 text-xs font-normal text-red-400">
                        Не удалось выполнить запрос. Попробуйте ещё раз.
                    </p>
                )}

                <div className="mt-4 flex flex-wrap items-center gap-2.5">
                    {status === 'connected' ? (
                        <button
                            type="button"
                            disabled={isBusy}
                            onClick={handleReset}
                            className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-[#38343e] bg-[#1e1c21] px-3.5 text-sm font-semibold hover:bg-[#28232e] disabled:cursor-not-allowed disabled:opacity-50"
                        >
                            {disconnectMutation.isPending ? 'Отключаем...' : 'Отключить Telegram'}
                        </button>
                    ) : status === 'pending' && !expired ? (
                        <>
                            <button
                                type="button"
                                onClick={handleOpenChat}
                                className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[#b997ff] bg-[linear-gradient(180deg,#a975ff,#8650e7)] px-3.5 text-sm font-bold text-[#160b27] shadow-[inset_0_1px_0_#f1e1ff70,0_2px_12px_#8548ed40] transition-colors hover:border-[#e0c7ff] hover:brightness-110"
                            >
                                <Icon name="send" size={16} />
                                Открыть чат
                            </button>
                            <button
                                type="button"
                                disabled={isBusy}
                                onClick={handleReset}
                                className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-[#38343e] bg-[#1e1c21] px-3.5 text-sm font-semibold hover:bg-[#28232e] disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                Отменить
                            </button>
                        </>
                    ) : (
                        <>
                            <button
                                type="button"
                                disabled={isDemo || isBusy}
                                onClick={handleConnect}
                                className="inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[#b997ff] bg-[linear-gradient(180deg,#a975ff,#8650e7)] px-3.5 text-sm font-bold text-[#160b27] shadow-[inset_0_1px_0_#f1e1ff70,0_2px_12px_#8548ed40] transition-colors hover:border-[#e0c7ff] hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:border-[#b997ff] disabled:hover:brightness-100"
                            >
                                <Icon name="send" size={16} />
                                {connectMutation.isPending
                                    ? 'Создаём ссылку...'
                                    : expired
                                      ? 'Создать новую ссылку'
                                      : 'Подключить Telegram'}
                            </button>
                            {isDemo && (
                                <span className="text-xs text-muted">Недоступно в демо-режиме</span>
                            )}
                        </>
                    )}
                </div>
            </div>
        </section>
    );
}
