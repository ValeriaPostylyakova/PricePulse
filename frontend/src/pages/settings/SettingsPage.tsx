import { useAuthStore } from '../../features/auth';
import { TelegramSettings } from '../../widgets';

type Props = {
    onExit: () => void;
    telegram: 'off' | 'pending' | 'connected';
    telegramExpiry: number;
    setTelegram: (value: 'off' | 'pending' | 'connected') => void;
    setTelegramExpiry: (value: number) => void;
    setBotComplete: (value: boolean) => void;
    setBotOpen: (value: boolean) => void;
};

export default function SettingsPage({
    onExit,
    telegram,
    telegramExpiry,
    setTelegram,
    setTelegramExpiry,
    setBotComplete,
    setBotOpen,
}: Props) {
    const session = useAuthStore((state) => state.session);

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
        </>
    );
}
