import { useState } from 'react';

import { Icon } from '../../../shared/ui';

import type { LoginPageProps } from '../../../pages/login/LoginPage';
import { extractErrorMessage } from '../../../shared/api/error';
import { useRegister } from '../api/authQuery';
import type { RegisterFormInput, RegisterFormOutput } from '../model/authSchemas';
import type { DemoSession } from '../model/authStore';
import { useRegisterForm } from '../model/use-register-form';

interface RegisterFormProps extends LoginPageProps {
    onEnter: (session: DemoSession) => void;
}

const initialValuesRegister: RegisterFormInput = {
    email: '',
    password: '',
};

export function RegisterForm({ onEnter }: RegisterFormProps) {
    const [showPassword, setShowPassword] = useState(false);
    const { mutate: registerMutate } = useRegister();

    const handleRegister = (values: RegisterFormOutput) => {
        registerMutate(values, {
            onSuccess: () => {
                onEnter?.({ email: values.email, samples: false });
            },
            onError: (error) => {
                form.setError('root', { message: extractErrorMessage(error) });
            },
        });
    };

    const { form, handleSubmit } = useRegisterForm(initialValuesRegister, handleRegister);
    const {
        register,
        formState: { errors, isSubmitting },
    } = form;

    return (
        <form className="mt-6 grid gap-3.5" onSubmit={handleSubmit} noValidate>
            <div className="grid gap-1.5 text-sm font-semibold">
                <label htmlFor="register-email">Email</label>
                <input
                    id="register-email"
                    type="email"
                    autoComplete="email"
                    placeholder="you@example.com"
                    aria-invalid={Boolean(errors.email)}
                    className="min-h-11 w-full rounded-[9px] border border-[#38343e] bg-[#0e0e10] px-3 font-normal placeholder:text-muted"
                    {...register('email')}
                />
                {errors.email && (
                    <span className="text-xs font-normal text-red-400">{errors.email.message}</span>
                )}
            </div>

            <div className="grid gap-1.5">
                <label htmlFor="register-password" className="text-sm font-semibold">
                    Пароль
                </label>
                <div className="flex items-center gap-1 rounded-[9px] border border-[#38343e] bg-[#0e0e10] px-2">
                    <input
                        id="register-password"
                        autoComplete="new-password"
                        type={showPassword ? 'text' : 'password'}
                        placeholder="От 8 символов"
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
                {isSubmitting ? 'Создание...' : 'Создать аккаунт'}
                <Icon name="chevron" size={16} />
            </button>
        </form>
    );
}
