import EntryScreenLeft from '../../../../pages/login/LoginPage';
import { EntryScreenHeader } from './EntryScreenHeader';
import EntryScreenRight from './EntryScreenRight';

export type DemoSession = { email: string; samples: boolean };

interface EntryScreenProps {
    onEnter: (session: DemoSession) => void;
}

export function EntryScreen({ onEnter }: EntryScreenProps) {
    return (
        <main lang="ru" className="min-h-dvh bg-[#090909] text-[#f6f3fa]">
            <div className="mx-auto flex min-h-dvh max-w-[1440px] flex-col px-5 pt-5 pb-5 sm:px-8">
                <EntryScreenHeader />
                <div className="grid flex-1 items-center gap-5 lg:grid-cols-[1fr_1.1fr]">
                    <EntryScreenLeft onEnter={onEnter} />
                    <EntryScreenRight />
                </div>
            </div>
        </main>
    );
}
