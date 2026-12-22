import { isAxiosError } from 'axios';

export interface BackendErrorResponse {
    detail: string;
}

export class ApiError extends Error {
    status: number;

    constructor(message: string, status: number = 500) {
        super(message);
        this.name = 'ApiError';
        this.status = status;
    }
}

export function extractErrorMessage(error: unknown): string {
    if (error instanceof ApiError) {
        return error.message;
    }

    if (isAxiosError<BackendErrorResponse>(error)) {
        if (error.response?.data?.detail) {
            return error.response.data.detail;
        }
        if (error.request && !error.response) {
            return 'Сервер недоступен. Проверьте подключение к сети.';
        }
    }

    if (error instanceof Error) {
        return error.message;
    }

    return 'Произошла непредвиденная ошибка';
}
