import { Outlet, useMatches } from 'react-router';
import { useUIStore } from '../../shared/model/ui-store';
import { Calendar } from '../../shared/ui';
import { Header } from '../Header';
import Sidebar from '../Sidebar';

type RouteHandle = { title: string; summary: string };

export default function MainLayout() {
    const matches = useMatches();

    const currentHandle = [...matches].reverse().find((m) => Boolean(m.handle))?.handle as
        | RouteHandle
        | undefined;

    const mobileNav = useUIStore((state) => state.mobileNav);
    const setMobileNav = useUIStore((state) => state.setMobileNav);
    return (
        <div className="min-h-screen bg-[#090909] text-white lg:grid lg:grid-cols-[224px_minmax(0,1fr)]">
            <Sidebar />
            {mobileNav && (
                <button
                    aria-label="Скрыть навигацию"
                    className="fixed inset-0 z-30 bg-black/70 lg:hidden"
                    onClick={() => setMobileNav(false)}
                />
            )}
            <div className="min-w-0">
                <Header />

                <main className="mx-auto max-w-[1580px] px-4 pt-6 pb-8 lg:px-7">
                    <div className="mb-5 flex flex-wrap items-end justify-between gap-x-3 gap-y-2">
                        <div>
                            <h1 className="text-[30px] leading-[1.15] font-semibold tracking-[-0.048em] sm:text-[34px]">
                                {currentHandle?.title ?? ''}
                            </h1>
                            <p className="mt-1.5 text-sm text-muted">{currentHandle?.summary}</p>
                        </div>
                        <Calendar />
                    </div>
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
