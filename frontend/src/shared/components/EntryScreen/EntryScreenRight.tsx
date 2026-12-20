import { Icon } from '../../ui/icon';
import { ProductArt } from '../../ui/ProductArt';

interface EntryScreenRightProps {}

export default function EntryScreenRight({}: EntryScreenRightProps) {
    return (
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
                    <pattern id="entry-grid" width="38" height="38" patternUnits="userSpaceOnUse">
                        <path d="M38 0H0v38" fill="none" stroke="#af83df" strokeOpacity=".22" />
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
                Добавьте ссылку на товар, задайте целевую цену и выберите, где получать уведомления.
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
    );
}
