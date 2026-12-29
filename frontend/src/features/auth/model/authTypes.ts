export type DemoSession = { type: 'demo'; email: string };

export type UserSession = {
    type: 'user';
    id: string;
    email: string;
    telegramChatId: number;
};

export type Session = DemoSession | UserSession | null;
