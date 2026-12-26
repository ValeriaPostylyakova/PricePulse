import { Link, NavLink } from 'react-router';
import { ROUTES } from '../app/router/routes';
import { useAuthStore } from '../features/auth';
import { nav } from '../shared/constants';
import { useUIStore } from '../shared/model/ui-store';
import { Icon } from '../shared/ui/icon';

type SidebarProps = {};

export const Sidebar = ({}: SidebarProps) => {
    const session = useAuthStore((state) => state.session);
    const mobileNav = useUIStore((state) => state.mobileNav);
    const setMobileNav = useUIStore((state) => state.setMobileNav);

    return (
        <aside
            className={`${mobileNav ? 'flex' : 'hidden'} fixed inset-y-0 left-0 z-40 w-[224px] flex-col border-r border-[#232325] bg-[#101011] px-3.5 pb-4 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-auto`}
        >
            <div className="flex min-h-[77px] items-center gap-2.5 px-2.5">
                <span className="grid size-[36px] shrink-0 place-items-center rounded-[10px] border border-[#b48aff] bg-[linear-gradient(145deg,#aa76ff,#7540e2)] text-white shadow-[0_0_16px_#834aff45,inset_0_1px_0_#fff5]">
                    <Icon name="pulse" size={22} />
                </span>
                <span className="text-xl font-bold tracking-[-0.055em]">
                    Price<span className="text-[#bd9aff]">Pulse</span>
                </span>
                <button
                    type="button"
                    className="ml-auto grid size-11 place-items-center rounded-lg text-muted lg:hidden"
                    aria-label="Закрыть навигацию"
                    onClick={() => setMobileNav(false)}
                >
                    <Icon name="close" />
                </button>
            </div>
            <div className="mt-4 px-2.5 text-xs font-bold tracking-[0.13em] text-muted uppercase">
                Рабочая область
            </div>
            <nav className="mt-2 flex flex-col gap-1" aria-label="Main navigation">
                {nav.map(([label, icon, path]) => (
                    <NavLink
                        key={path}
                        to={path}
                        end={path === ROUTES.DASHBOARD}
                        onClick={() => setMobileNav(false)}
                        className={({ isActive }) =>
                            `flex min-h-11 w-full items-center gap-3 rounded-[9px] border px-2.5 text-left text-sm font-semibold transition-colors ${
                                isActive
                                    ? 'border-[#463557] bg-[linear-gradient(90deg,#2e2042,#201a2a)] text-[#e1ccff]'
                                    : 'border-transparent text-muted hover:bg-[#1b191e] hover:text-white'
                            }`
                        }
                    >
                        {({ isActive }) => (
                            <>
                                <Icon name={icon} size={17} />
                                {label}
                                {isActive && (
                                    <span className="ml-auto h-4 w-[3px] rounded-full bg-[#b987ff] shadow-[0_0_8px_#a475ff88]" />
                                )}
                            </>
                        )}
                    </NavLink>
                ))}
            </nav>
            <div className="mt-auto pt-4">
                <div className="rounded-[11px] border border-[#2b2b2e] bg-[#171719] px-2.5 py-3">
                    <div className="flex items-center gap-2 text-sm font-medium">
                        <span
                        // className={`size-2 shrink-0 rounded-full bg-lime shadow-[0_0_9px_#aee96c66] ${syncing.length ? 'animate-pulse' : ''}`}
                        />
                        Обработчики: <span className="-ml-1 text-lime">Активны</span>
                    </div>
                    <p className="mt-1 pl-4 text-[11px] text-muted">
                        {/* {syncing.length
                            ? `Синхронизация: ${syncing.length} в демонстрационной очереди`
                            : 'Статус демонстрационного обработчика'} */}
                    </p>
                </div>
                <Link to={ROUTES.SETTINGS}>
                    <button
                        type="button"
                        className="mt-3 flex min-h-12 w-full items-center gap-2.5 rounded-[9px] px-1 text-left hover:bg-[#1b191e]"
                    >
                        <span className="grid size-9 shrink-0 place-items-center rounded-full border border-[#a67bda70] bg-[linear-gradient(145deg,#8e61bc,#533774)] text-sm font-bold text-white">
                            {session?.email.slice(0, 2).toUpperCase()}
                        </span>
                        <span className="min-w-0">
                            <span className="block truncate text-sm font-semibold">
                                {session?.email}
                            </span>
                            <span className="block text-xs text-muted">Личная рабочая область</span>
                        </span>
                        <Icon name="chevron" size={15} className="ml-auto shrink-0 text-muted" />
                    </button>
                </Link>
            </div>
        </aside>
    );
};

export default Sidebar;
