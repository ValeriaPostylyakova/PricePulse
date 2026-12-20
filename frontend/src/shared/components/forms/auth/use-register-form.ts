import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import {
    registerSchema,
    type RegisterFormInput,
    type RegisterFormOutput,
} from '../../schemas/auth.schemas';

export function useRegisterForm(
    defaultValues: RegisterFormInput,
    onSubmitValues: (values: RegisterFormOutput) => Promise<void>,
) {
    const form = useForm<RegisterFormInput, unknown, RegisterFormOutput>({
        resolver: zodResolver(registerSchema),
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
