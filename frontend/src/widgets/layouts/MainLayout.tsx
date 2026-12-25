import { Outlet } from 'react-router';
import { useUIStore } from '../../shared/model/ui-store';
import { Header } from '../Header';
import Sidebar from '../Sidebar';

export default function MainLayout() {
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
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
