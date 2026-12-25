import { useState } from 'react';
import type { LoginPageProps } from '../../../pages/login/LoginPage';
import { extractErrorMessage } from '../../../shared/api/error';
import { Icon } from '../../../shared/ui';
import { useLogin } from '../api/authQuery';
import type { LoginFormInput, LoginFormOutput } from '../model/authSchemas';
import type { DemoSession } from '../model/authStore';
import { useLoginForm } from '../model/use-login-form';

interface LoginFormProps extends LoginPageProps {
    onEnter: (session: DemoSession) => void;
}

const initialValuesLogin: LoginFormInput = {
    username: '',
    password: '',
};

export function LoginForm({ onEnter }: LoginFormProps) {
    const [showPassword, setShowPassword] = useState(false);

    const { mutate: loginMutate } = useLogin();

    const handleLogin = async (values: LoginFormOutput) => {
        loginMutate(values, {
            onSuccess: () => {
                onEnter?.({ email: values.username, samples: false });
            },
            onError: (error) => {
                form.setError('root', { message: extractErrorMessage(error) });
            },
        });
    };

    const { form, handleSubmit } = useLoginForm(initialValuesLogin, handleLogin);
    const {
        register,
        formState: { errors, isSubmitting },
    } = form;

    return (
        <form className="mt-6 grid gap-3.5" onSubmit={handleSubmit} noValidate>
            <div className="grid gap-1.5 text-sm font-semibold">
                <label htmlFor="login-email">Email</label>
                <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.username)}
                    className="min-h-11 w-full rounded-[9px] border border-[#38343e] bg-[#0e0e10] px-3 font-normal placeholder:text-muted"
                    {...register('username')}
                />
                {errors.username && (
                    <span className="text-xs font-normal text-red-400">
                        {errors.username.message}
                    </span>
                )}
            </div>

            <div className="grid gap-1.5">
                <label htmlFor="login-password" className="text-sm font-semibold">
                    Пароль
                </label>
                <div className="flex items-center gap-1 rounded-[9px] border border-[#38343e] bg-[#0e0e10] px-2">
                    <input
                        id="login-password"
                        autoComplete="current-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="Введите пароль"
                        aria-invalid={Boolean(errors.password)}
                        className="min-h-11 min-w-0 flex-1 rounded-md px-1 text-sm placeholder:text-muted"
                        {...register('password')}
                    />
                    <button
                        type="button"
                        aria-pressed={showPassword}
                        onClick={() => setShowPassword(!showPassword)}
                        className="min-h-11 shrink-0 rounded-md px-1 text-sm font-medium text-violet-soft"
                    >
                        {showPassword ? 'Скрыть' : 'Показать'}
                    </button>
                </div>
                {errors.password && (
                    <span className="text-xs font-normal text-red-400">
                        {errors.password.message}
                    </span>
                )}
            </div>

            {errors.root && (
                <p className="rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-400">
                    {errors.root.message}
                </p>
            )}

            <button
                disabled={isSubmitting}
                className="mt-1 inline-flex min-h-11 w-full items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[#b997ff] bg-[linear-gradient(180deg,#a975ff,#8650e7)] px-3.5 text-sm font-bold text-[#160b27] shadow-[inset_0_1px_0_#f1e1ff70,0_2px_12px_#8548ed40] transition-colors hover:border-[#e0c7ff] hover:brightness-110 disabled:opacity-60"
                type="submit"
            >
                {isSubmitting ? 'Вход...' : 'Войти'}
                <Icon name="chevron" size={16} />
            </button>
        </form>
    );
}
