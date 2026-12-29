export interface UserResponse {
    id: string;
    email: string;
    telegram_chat_id: number;
}

export interface LoginDTO {
    username: string;
    password: string;
}

export interface RegisterDTO {
    email: string;
    password: string;
}

export interface AuthResponse {
    access_token: string;
}
