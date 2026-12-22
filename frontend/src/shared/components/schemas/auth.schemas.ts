import z from 'zod';

export const registerSchema = z.object({
    email: z.string().email('Введите корректный email'),
    password: z
        .string()
        .min(8, 'Минимум 8 символов')
        .max(64, 'Максимум 64 символа')
        .regex(/[a-zа-яё]/, 'Добавьте хотя бы одну строчную букву')
        .regex(/[A-ZА-ЯЁ]/, 'Добавьте хотя бы одну заглавную букву')
        .regex(/[0-9]/, 'Добавьте хотя бы одну цифру')
        .regex(/[^a-zA-Zа-яА-ЯёЁ0-9\s]/, 'Добавьте хотя бы один спецсимвол (!@#$%^&* и др.)'),
});

export const loginSchema = z.object({
    username: z.string().email('Введите корректный email'),
    password: z.string().min(1, 'Введите пароль'),
});

export type RegisterFormInput = z.input<typeof registerSchema>;
export type RegisterFormOutput = z.output<typeof registerSchema>;

export type LoginFormInput = z.input<typeof loginSchema>;
export type LoginFormOutput = z.output<typeof loginSchema>;
