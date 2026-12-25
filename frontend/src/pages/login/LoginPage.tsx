import { useState } from 'react';
import { useNavigate } from 'react-router';
import type { DemoSession } from '../../app/App';
import { ROUTES } from '../../app/router/routes';
import { LoginForm, RegisterForm, useAuthStore } from '../../features/auth';

export interface LoginPageProps {}

export default function LoginPage({}: LoginPageProps) {
    const [isRegister, setIsRegister] = useState(false);

    const navigate = useNavigate();
    const setSession = useAuthStore((s) => s.setSession);

    const handleEnter = (next: DemoSession) => {
        setSession(next);
        navigate(ROUTES.DASHBOARD, { replace: true });
    };

    return (
        <section
            className="mx-auto w-full max-w-[440px] rounded-[17px] border border-line bg-panel p-5 shadow-[0_2px_9px_#0004] sm:p-8"
            aria-labelledby="auth-title"
        >
            <div
                className="mb-5 grid grid-cols-2 gap-1 rounded-[10px] border border-line bg-[#0d0d0e] p-1"
                role="group"
                aria-label="Вход или регистрация"
            >
                {['Вход', 'Регистрация'].map((label, i) => {
                    const active = isRegister === Boolean(i);
                    return (
                        <button
                            key={label}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setIsRegister(Boolean(i))}
                            className={`min-h-11 rounded-[7px] text-sm font-semibold ${
                                active
                                    ? 'bg-[#292331] text-[#e2caff] shadow-[inset_0_0_0_1px_#443650]'
                                    : 'text-muted hover:text-white'
                            }`}
                        >
                            {label}
                        </button>
                    );
                })}
            </div>

            <h1
                id="auth-title"
                className="text-[30px] leading-tight font-semibold tracking-[-0.04em]"
            >
                {isRegister ? 'Создайте аккаунт' : 'Войдите в PricePulse'}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-muted">
                {isRegister
                    ? 'Начните отслеживать цены и наличие товаров в новом рабочем пространстве.'
                    : 'Следите за ценами и узнавайте, когда товары снова в наличии.'}
            </p>

            {isRegister ? (
                <RegisterForm onEnter={handleEnter} />
            ) : (
                <LoginForm onEnter={handleEnter} />
            )}

            <div className="mt-5 border-t border-line pt-3">
                <p className="text-sm leading-relaxed text-muted">
                    Используйте тестовые данные. Настоящий аккаунт не создаётся, пароль не
                    сохраняется.
                </p>
                <button
                    type="button"
                    onClick={() => handleEnter({ email: 'alex@example.com', samples: true })}
                    className="min-h-11 rounded-md text-left text-sm font-semibold text-violet-soft hover:text-white"
                >
                    Открыть демо с товарами <span aria-hidden="true">↗</span>
                </button>
            </div>
        </section>
    );
}
