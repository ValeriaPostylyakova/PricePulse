import { useState } from 'react';
import type { DemoSession } from '../../features/auth';
import { LoginForm, RegisterForm } from '../../features/auth';

export interface LoginPageProps {
    // onEnter: (session: DemoSession) => void;
}

export default function LoginPage({}: LoginPageProps) {
    const [isRegister, setIsRegister] = useState(false);

    const onEnter = (session: DemoSession) => {
        console.log('onEnter', session);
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

            {isRegister ? <RegisterForm onEnter={onEnter} /> : <LoginForm onEnter={onEnter} />}

            <div className="mt-5 border-t border-line pt-3">
                <p className="text-sm leading-relaxed text-muted">
                    Используйте тестовые данные. Настоящий аккаунт не создаётся, пароль не
                    сохраняется.
                </p>
                <button
                    type="button"
                    onClick={() => onEnter({ email: 'alex@example.com', samples: true })}
                    className="min-h-11 rounded-md text-left text-sm font-semibold text-violet-soft hover:text-white"
                >
                    Открыть демо с товарами <span aria-hidden="true">↗</span>
                </button>
            </div>
        </section>
    );
}
