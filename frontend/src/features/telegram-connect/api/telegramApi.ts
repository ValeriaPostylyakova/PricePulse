import { api } from '../../../shared/api/axios';

export interface TelegramConnectResponse {
    url: string;
    expires_in: number;
}

export interface TelegramStatusResponse {
    is_linked: boolean;
    chat_id: number;
}

export const telegramApi = {
    connect: async (): Promise<TelegramConnectResponse> => {
        const { data } = await api.post<TelegramConnectResponse>('/auth/telegram/connect');
        return data;
    },

    getStatus: async (): Promise<TelegramStatusResponse> => {
        const { data } = await api.get<TelegramStatusResponse>('/auth/telegram/status');
        return data;
    },

    disconnect: async (): Promise<void> => {
        await api.delete('/auth/telegram/disconnect');
    },
};
