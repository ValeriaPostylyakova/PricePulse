import type {
    AuthResponse,
    LoginDTO,
    RegisterDTO,
    UserResponse,
} from '../../../shared/types/auth.types';
import { api } from '../../../shared/api/axios';

export const authApi = {
    login: async (data: LoginDTO) => {
        const formData = new URLSearchParams();
        formData.append('username', data.username);
        formData.append('password', data.password);

        const res = await api.post('/auth/login', formData);
        return res.data;
    },
    register: async (data: RegisterDTO): Promise<AuthResponse> => {
        const res = await api.post('/auth/register', data);
        return res.data;
    },
    logout: async (): Promise<void> => {
        await api.post('/auth/logout');
    },
    refresh: async (): Promise<AuthResponse> => {
        const res = await api.post('/auth/refresh');
        return res.data;
    },
    getMe: async (): Promise<UserResponse> => {
        const res = await api.get('/auth/me');
        return res.data;
    },
};
