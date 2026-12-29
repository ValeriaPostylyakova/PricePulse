import { Navigate, Outlet } from 'react-router';
import { ROUTES } from '../../app/router/routes';
import { useAuthStore } from '../../features/auth';
import { Icon, ProductArt } from '../../shared/ui';

export default function AuthLayout() {
    const accessToken = useAuthStore((s) => s.accessToken);
    const isInitializing = useAuthStore((s) => s.isInitializing);
    const session = useAuthStore((s) => s.session);

    const isAuthenticated = Boolean(accessToken || session?.type === 'demo');

    if (isInitializing) return 'Загрузка..';

    if (isAuthenticated) {
        return <Navigate to={ROUTES.DASHBOARD} replace />;
    }

    return (
        <main lang="ru" className="min-h-dvh bg-[#090909] text-[#f6f3fa]">
            <div className="mx-auto flex min-h-dvh max-w-[1440px] flex-col px-5 pt-5 pb-5 sm:px-8">
                <header className="flex min-h-12 flex-wrap items-center justify-between gap-3 pb-3">
                    <div className="flex items-center gap-2.5 text-xl font-bold tracking-tight">
                        <span className="grid size-9 place-items-center rounded-[10px] border border-[#b48aff] bg-[linear-gradient(145deg,#aa76ff,#7540e2)] text-white shadow-[0_0_16px_#834aff45]">
                            <Icon name="pulse" size={22} />
                        </span>
                        <span>
                            Price<span className="text-violet-soft">Pulse</span>
                        </span>
                    </div>
                    <span className="rounded-full border border-[#3e314e] bg-[#21192a] px-3 py-1 text-xs font-semibold text-violet-soft">
                        Демо-режим
                    </span>
                </header>
                <div className="grid flex-1 items-center gap-5 lg:grid-cols-[1fr_1.1fr]">
                    <Outlet />
                    <section
                        aria-label="Пример отслеживания цены"
                        className="relative isolate hidden min-h-[620px] h-full flex-col justify-center overflow-hidden rounded-[17px] border border-[#52376d] bg-[radial-gradient(ellipse_at_78%_28%,#583283,#281938_47%,#131016_86%)] px-10 py-12 lg:flex xl:px-16"
                    >
                        <svg
                            aria-hidden="true"
                            className="pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-65"
                            preserveAspectRatio="none"
                            viewBox="0 0 600 620"
                        >
                            <defs>
                                <pattern
                                    id="entry-grid"
                                    width="38"
                                    height="38"
                                    patternUnits="userSpaceOnUse"
                                >
                                    <path
                                        d="M38 0H0v38"
                                        fill="none"
                                        stroke="#af83df"
                                        strokeOpacity=".22"
                                    />
                                </pattern>
                                <linearGradient id="entry-area" x1="0" x2="0" y1="0" y2="1">
                                    <stop stopColor="#bd91ff" stopOpacity=".46" />
                                    <stop offset="1" stopColor="#ad78ff" stopOpacity="0" />
                                </linearGradient>
                            </defs>
                            <rect width="600" height="620" fill="url(#entry-grid)" />
                            <path
                                d="M0 460C57 460 70 375 140 375S210 419 270 407 338 304 400 304 468 353 520 313 560 232 600 232V620H0Z"
                                fill="url(#entry-area)"
                            />
                            <path
                                d="M0 460C57 460 70 375 140 375S210 419 270 407 338 304 400 304 468 353 520 313 560 232 600 232"
                                fill="none"
                                stroke="#d6b6ff"
                                strokeWidth="2"
                            />
                            <g fill="#e7d1ff">
                                <path d="m502 82 3 10 10 3-10 3-3 10-3-10-10-3 10-3zM548 129l2 6 6 2-6 2-2 6-2-6-6-2 6-2z" />
                                <circle cx="463" cy="127" r="2" />
                                <circle cx="542" cy="74" r="2" />
                            </g>
                        </svg>
                        <span className="mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-[#9870bd] bg-[#291a3d] px-3 py-1.5 text-sm font-semibold text-[#ead8ff]">
                            <Icon name="sparkle" size={16} /> Умный мониторинг цен
                        </span>
                        <h2 className="max-w-[12ch] text-[clamp(2.5rem,4.3vw,4.5rem)] leading-[1.04] font-semibold tracking-[-0.055em]">
                            Покупайте в нужный момент.
                        </h2>
                        <p className="mt-4 max-w-[38ch] text-sm leading-relaxed text-[#e0cfee]">
                            Добавьте ссылку на товар, задайте целевую цену и выберите, где получать
                            уведомления.
                        </p>
                        <div
                            className={`rounded-[17px] border border-line bg-panel shadow-[0_2px_9px_#0004] mt-8 flex max-w-[360px] flex-wrap items-center gap-3 p-3.5`}
                        >
                            <ProductArt art="headphones" />

                            <div className="min-w-0">
                                <p className="text-sm font-semibold">Sony WH-1000XM5</p>
                                <p className="text-sm text-muted">
                                    $298.00 <s className="ml-1">$349.00</s>
                                </p>
                            </div>
                            <span className="ml-auto rounded-full bg-lime px-2 py-1 text-xs font-bold text-[#1c2914]">
                                −14,6%
                            </span>
                        </div>
                    </section>
                </div>
            </div>
        </main>
    );
}
