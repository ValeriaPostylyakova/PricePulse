import { Outlet } from 'react-router';
import Header from '../Header';
import Sidebar from '../Sidebar';

export default function MainLayout() {
    return (
        <div className="min-h-screen bg-[#090909] text-white lg:grid lg:grid-cols-[224px_minmax(0,1fr)]">
            <Sidebar />

            <div className="min-w-0">
                <Header />

                <main className="mx-auto max-w-[1580px] px-4 pt-6 pb-8 lg:px-7">
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
