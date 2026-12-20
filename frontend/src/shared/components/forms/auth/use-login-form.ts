import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { loginSchema, type LoginFormInput, type LoginFormOutput } from '../../schemas/auth.schemas';

export function useLoginForm(
    defaultValues: LoginFormInput,
    onSubmitValues: (values: LoginFormOutput) => Promise<void>,
) {
    const form = useForm<LoginFormInput, unknown, LoginFormOutput>({
        resolver: zodResolver(loginSchema),
        defaultValues,
        mode: 'onChange',
    });

    const handleSubmit = form.handleSubmit(async (values) => {
        form.clearErrors('root');
        try {
            await onSubmitValues(values);
        } catch (error) {
            form.setError('root', { message: 'Не удалось сохранить изменения' });
            throw error;
        }
    });

    return { form, handleSubmit };
}
