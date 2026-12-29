import { useAuthStore } from '../features/auth';
import { Icon, Modal } from '../shared/ui';

const primary =
    'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[#b997ff] bg-[linear-gradient(180deg,#a975ff,#8650e7)] px-3.5 text-sm font-bold text-[#160b27] shadow-[inset_0_1px_0_#f1e1ff70,0_2px_12px_#8548ed40] transition-colors hover:border-[#e0c7ff] hover:brightness-110';

type TelegramStatus = 'off' | 'pending' | 'connected';

export default function BotDemoModal({
    botComplete,
    telegram,
    onClose,
    onStart,
}: {
    botComplete: boolean;
    telegram: TelegramStatus;
    onClose: () => void;
    onStart: () => void;
}) {
    const session = useAuthStore((s) => s.session);

    return (
        <Modal wide title="Telegram · чат" onClose={onClose}>
            <div lang="ru" className="grid gap-4 px-4 py-5 sm:px-6">
                <div className="flex items-center gap-3">
                    <span className="grid size-11 shrink-0 place-items-center rounded-full border border-[#5e437c] bg-[#2c203b] text-violet-soft">
                        <Icon name="send" size={20} />
                    </span>
                    <div>
                        <p className="font-semibold">PricePulse Bot</p>
                        <p className="text-sm text-muted">Подключение чата Telegram</p>
                    </div>
                </div>
                <p
                    role={botComplete ? 'status' : undefined}
                    className="rounded-[11px] border border-[#4b3763] bg-[#21182e] p-3 text-sm leading-relaxed"
                >
                    {botComplete
                        ? 'Готово! Telegram подключен. Статус в настройках уже обновился.'
                        : telegram === 'off'
                          ? 'Срок действия ссылки истёк. Вернитесь в настройки и создайте новую.'
                          : 'Нажмите /start, чтобы подтвердить привязку этого чата к вашему профилю PricePulse.'}
                </p>
                <div className="flex flex-wrap justify-end gap-2">
                    <button
                        type="button"
                        className="inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-[#38343e] bg-[#1e1c21] px-3.5 text-sm font-semibold hover:bg-[#28232e]"
                        onClick={onClose}
                    >
                        {botComplete ? 'Вернуться в настройки' : 'Закрыть'}
                    </button>
                    {!botComplete && telegram === 'pending' && (
                        <button
                            disabled={session?.type === 'demo'}
                            type="button"
                            className={primary}
                            onClick={onStart}
                        >
                            <Icon name="send" size={16} />
                            /start
                        </button>
                    )}
                </div>
            </div>
        </Modal>
    );
}
