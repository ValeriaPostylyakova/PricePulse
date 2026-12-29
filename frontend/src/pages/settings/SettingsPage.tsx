import { useState } from 'react';
import { useNavigate } from 'react-router';
import { ROUTES } from '../../app/router/routes';
import { useAuthStore } from '../../features/auth';
import { BotDemoModal, TelegramSettings } from '../../widgets';

type Props = {};

export default function SettingsPage({}: Props) {
    const [telegram, setTelegram] = useState<'off' | 'pending' | 'connected'>('off');
    const [telegramExpiry, setTelegramExpiry] = useState(0);
    const [botOpen, setBotOpen] = useState(false);
    const [botComplete, setBotComplete] = useState(false);

    const navigate = useNavigate();
    const session = useAuthStore((state) => state.session);
    const clearAuth = useAuthStore((state) => state.clearAuth);

    const onExit = () => {
        clearAuth();
        navigate(ROUTES.LOGIN, { replace: true });
    };

    return (
        <>
            <div lang="ru" className="grid max-w-4xl gap-4">
                <section
                    className={`rounded-[17px] border border-line bg-panel shadow-[0_2px_9px_#0004] flex flex-wrap items-center justify-between gap-3 p-5`}
                >
                    <div className="min-w-0">
                        <h2 className="text-lg font-semibold">Профиль</h2>
                        <p className="mt-1 break-all text-sm text-muted">{session?.email}</p>
                    </div>
                    <button
                        type="button"
                        onClick={onExit}
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-[#38343e] bg-[#1e1c21] px-3.5 text-sm font-semibold hover:bg-[#28232e]"
                    >
                        {session?.type == 'demo' ? 'Выйти из демо' : 'Выйти из аккаунта'}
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

            {botOpen && (
                <BotDemoModal
                    botComplete={botComplete}
                    telegram={telegram}
                    onClose={() => setBotOpen(false)}
                    onStart={() => {
                        if (Date.now() >= telegramExpiry) {
                            setTelegram('off');
                            return;
                        }
                        setTelegram('connected');
                        setBotComplete(true);
                    }}
                />
            )}
        </>
    );
}
