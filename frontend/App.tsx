import { useEffect, useId, useRef, useState } from 'react'
import type { FormEvent, ReactNode } from 'react'

const icons = {
	pulse: 'M2 12h5l3-7 4 14 3-7h5',
	dashboard: 'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
	bell: 'M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9 M10 21h4',
	sparkle:
		'M12 2l2.6 7.4L22 12l-7.4 2.6L12 22l-2.6-7.4L2 12l7.4-2.6L12 2z M19 3v4 M17 5h4',
	folder:
		'M3 7a2 2 0 0 1 2-2h5l2 2h7a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z',
	settings:
		'M9 3h6l1 3 3 1 2 4-2 2v3l-3 3h-3l-2 2-4-2-1-3-3-1V9l3-1 1-3z M15 12a3 3 0 1 0-6 0 3 3 0 0 0 6 0z',
	link: 'M10 13a4 4 0 0 0 6 .5l3-3a4 4 0 0 0-5.7-5.7l-1.7 1.7 M14 11a4 4 0 0 0-6-.5l-3 3a4 4 0 0 0 5.7 5.7l1.7-1.7',
	plus: 'M12 5v14 M5 12h14',
	search: 'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0z M15 15l5 5',
	refresh:
		'M20 7v5h-5 M4 17v-5h5 M5.4 8a7.5 7.5 0 0 1 12.5-3L20 8 M4 16l2.1 3a7.5 7.5 0 0 0 12.5-3',
	box: 'M3 7l9-4 9 4v10l-9 4-9-4z M3 7l9 4 9-4 M12 11v10 M7.5 5l9 4',
	down: 'M3 6l7 7 4-4 6 6 M14 15h6V9',
	wallet:
		'M3 7a3 3 0 0 1 3-3h12v3 M5 7h14a2 2 0 0 1 2 2v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7 M21 11h-5a2.5 2.5 0 0 0 0 5h5 M16.5 13.5h.1',
	calendar: 'M4 5h16v15H4z M4 9h16 M8 3v4 M16 3v4',
	chevron: 'M9 6l6 6-6 6',
	left: 'M15 6l-6 6 6 6',
	edit: 'M13 6l5 5 M4 20l5-1L20 8l-5-5L4 14z',
	trash: 'M4 7h16 M9 7V4h6v3 M6 7l1 13h10l1-13 M10 10v6 M14 10v6',
	close: 'M6 6l12 12 M18 6 6 18',
	check: 'M5 12l4 4L19 6',
	arrow: 'M7 17 17 7 M7 7h10v10',
	menu: 'M4 6h16 M4 12h16 M4 18h16',
	chart: 'M4 5v15h16 M7 15l4-5 4 3 5-7',
	code: 'm8 6-6 6 6 6 m8-12 6 6-6 6 m-3-15-2 18',
	send: 'm22 2-7 20-4-9-9-4z M22 2 11 13',
	mail: 'M3 5h18v14H3z M3 6l9 7 9-7',
	caret: 'm6 9 6 6 6-6',
} as const

function Icon({
	name,
	size = 18,
	className,
}: {
	name: keyof typeof icons
	size?: number
	className?: string
}) {
	return (
		<svg
			aria-hidden='true'
			width={size}
			height={size}
			viewBox='0 0 24 24'
			fill='none'
			stroke='currentColor'
			strokeWidth='1.65'
			strokeLinecap='round'
			strokeLinejoin='round'
			className={className}
		>
			<path d={icons[name]} />
		</svg>
	)
}

const nav = [
	['Dashboard', 'dashboard'],
	['Price Alerts', 'bell'],
	['AI Insights', 'sparkle'],
	['Collections', 'folder'],
	['Settings', 'settings'],
] as const
type View = (typeof nav)[number][0]
type Art = 'headphones' | 'mouse' | 'console' | 'buds' | 'camera' | 'box'
const channels = [
	['Web Push', 'bell'],
	['Telegram Bot', 'send'],
	['Email', 'mail'],
] as const
type Channel = (typeof channels)[number][0]
type TrackingRule = {
	url: URL
	method: 'ai' | 'css'
	selector?: string
	condition: 'below' | 'at-or-below'
	target: number
	restock: boolean
	channels: Channel[]
}
type Item = {
	id: number
	name: string
	store: string
	price: number | null
	target: number
	original?: number
	stock: boolean
	art: Art
	alert: boolean
	checked?: number
	rule?: TrackingRule
}
type Filter = 'All Items' | 'Target Reached' | 'Out of Stock'
const filters: Filter[] = ['All Items', 'Target Reached', 'Out of Stock']
const initial: Item[] = [
	{
		id: 1,
		name: 'Sony WH-1000XM5 Headphones',
		store: 'amazon.com',
		price: 298,
		target: 300,
		original: 349,
		stock: true,
		art: 'headphones',
		alert: true,
	},
	{
		id: 2,
		name: 'Logitech MX Master 3S',
		store: 'bestbuy.com',
		price: 89.99,
		target: 79.99,
		stock: true,
		art: 'mouse',
		alert: false,
	},
	{
		id: 3,
		name: 'Nintendo Switch OLED',
		store: 'target.com',
		price: 349.99,
		target: 299.99,
		stock: false,
		art: 'console',
		alert: true,
	},
	{
		id: 4,
		name: 'Apple AirPods Pro (2nd Gen)',
		store: 'amazon.com',
		price: 199.99,
		target: 189,
		stock: true,
		art: 'buds',
		alert: false,
	},
	{
		id: 5,
		name: 'GoPro HERO13 Bundle',
		store: 'bestbuy.com',
		price: 509,
		target: 520,
		original: 599,
		stock: true,
		art: 'camera',
		alert: true,
	},
	{
		id: 6,
		name: 'Dyson V12 Detect Slim',
		store: 'target.com',
		price: 439,
		target: 450,
		original: 499,
		stock: true,
		art: 'box',
		alert: false,
	},
	{
		id: 7,
		name: 'Garmin Forerunner 265',
		store: 'amazon.com',
		price: 359,
		target: 350,
		original: 399,
		stock: true,
		art: 'box',
		alert: false,
	},
	{
		id: 8,
		name: 'LG UltraGear OLED Monitor',
		store: 'bestbuy.com',
		price: 716.5,
		target: 750,
		original: 888,
		stock: true,
		art: 'box',
		alert: true,
	},
	...[
		'Kindle Paperwhite',
		'Anker 737 Power Bank',
		'Samsung T7 Shield',
		'Bose SoundLink Flex',
		'Keychron K2',
		'Razer Kiyo Pro',
		'JBL Charge 5',
		'Elgato Stream Deck',
		'Eero 6+ Mesh Wi-Fi',
		'ASUS ProArt Display',
		'Fujifilm Instax Mini 12',
		'Sennheiser Momentum 4',
		'Google Nest Hub',
		'SanDisk Extreme SSD',
		'Tile Pro Tracker',
		'Philips Hue Starter Kit',
	].map(
		(name, i): Item => ({
			id: i + 9,
			name,
			store: ['amazon.com', 'bestbuy.com', 'target.com'][i % 3],
			price: 64.99 + i * 13,
			target: 55 + i * 13,
			stock: i % 6 !== 0,
			art: i === 10 ? 'camera' : i === 11 ? 'headphones' : 'box',
			alert: false,
		}),
	),
]

const panel =
	'rounded-[17px] border border-line bg-panel shadow-[0_2px_9px_#0004]'
const iconButton =
	'relative inline-flex size-11 shrink-0 items-center justify-center rounded-[10px] border border-line bg-[#161618] text-muted transition-colors hover:border-[#504464] hover:bg-[#24202d] hover:text-white'
const money = (value: number) =>
	new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(
		value,
	)
const drop = (item: Item) =>
	item.price != null && item.original != null && item.price < item.original
const reached = (item: Item) =>
	item.price != null &&
	(item.rule?.condition === 'below'
		? item.price < item.target
		: item.price <= item.target)

function IconButton({
	name,
	label,
	onClick,
	className = '',
	children,
}: {
	name: keyof typeof icons
	label: string
	onClick: () => void
	className?: string
	children?: ReactNode
}) {
	return (
		<button
			type='button'
			aria-label={label}
			title={label}
			onClick={onClick}
			className={`${iconButton} ${className}`}
		>
			<Icon name={name} size={17} />
			{children}
		</button>
	)
}

function Switch({
	on,
	label,
	toggle,
}: {
	on: boolean
	label: string
	toggle: () => void
}) {
	return (
		<button
			type='button'
			role='switch'
			aria-label={label}
			aria-checked={on}
			onClick={toggle}
			className='flex h-11 w-12 shrink-0 items-center rounded-full'
		>
			<span
				className={`relative h-6 w-full rounded-full border transition-colors ${on ? 'border-white/50 bg-[#b899ff]' : 'border-[#76638e] bg-[#272031]'}`}
			>
				<span
					className={`absolute top-[2px] size-[18px] rounded-full bg-white shadow-sm transition-[left] ${on ? 'left-[25px]' : 'left-[3px]'}`}
				/>
			</span>
		</button>
	)
}

function ProductArt({ art }: { art: Art }) {
	const id = useId()
	return (
		<span className='grid size-11 shrink-0 place-items-center overflow-hidden rounded-[9px] border border-[#303033] bg-[#232326]'>
			<svg
				aria-hidden='true'
				width='40'
				height='40'
				viewBox='0 0 48 48'
				fill='none'
			>
				<defs>
					<linearGradient
						id={id}
						x1='11'
						y1='7'
						x2='36'
						y2='42'
						gradientUnits='userSpaceOnUse'
					>
						<stop stopColor={art === 'buds' ? '#fff' : '#afb0b9'} />
						<stop
							offset='1'
							stopColor={art === 'buds' ? '#aeb2bf' : '#33343c'}
						/>
					</linearGradient>
				</defs>
				{art === 'headphones' && (
					<>
						<path
							d='M11 31V21a13 13 0 0 1 26 0v10'
							stroke={`url(#${id})`}
							strokeWidth='3.5'
						/>
						<path
							d='M14 24h2a4 4 0 0 1 4 4v7a3 3 0 0 1-3 3h-2a6 6 0 0 1-6-6v-2a6 6 0 0 1 5-6z M34 24h-2a4 4 0 0 0-4 4v7a3 3 0 0 0 3 3h2a6 6 0 0 0 6-6v-2a6 6 0 0 0-5-6z'
							fill={`url(#${id})`}
							stroke='#a4a4ae'
							strokeWidth='.6'
						/>
					</>
				)}
				{art === 'mouse' && (
					<>
						<path
							d='M16 18c0-7 3-11 9-11 7 0 11 7 11 14v11c0 6-4 9-11 9-7 0-13-2-13-8 0-4 4-6 4-15Z'
							fill={`url(#${id})`}
							stroke='#777985'
						/>
						<path d='M24 8v14m-8 0h19' stroke='#353640' />
						<rect x='22' y='12' width='4' height='7' rx='2' fill='#c4c5cd' />
					</>
				)}
				{art === 'console' && (
					<>
						<rect
							x='10'
							y='14'
							width='28'
							height='20'
							rx='3'
							fill='#191b24'
							stroke='#898a9a'
						/>
						<rect x='15' y='17' width='18' height='14' rx='1' fill='#42395c' />
						<rect x='5' y='13' width='8' height='22' rx='4' fill='#65bdd5' />
						<rect x='35' y='13' width='8' height='22' rx='4' fill='#ea746f' />
						<circle cx='9' cy='20' r='1.6' fill='#262733' />
						<circle cx='39' cy='27' r='1.6' fill='#262733' />
					</>
				)}
				{art === 'buds' && (
					<>
						<path
							d='M13 26h22l-1 9a6 6 0 0 1-6 5h-8a6 6 0 0 1-6-5z'
							fill={`url(#${id})`}
						/>
						<path
							d='M12 16a5 5 0 0 1 10-1v10h-4v-6c-4 1-6-1-6-3z M36 16a5 5 0 0 0-10-1v10h4v-6c4 1 6-1 6-3z'
							fill={`url(#${id})`}
						/>
						<path d='M14 30h20' stroke='#8c909e' />
					</>
				)}
				{art === 'camera' && (
					<>
						<rect
							x='8'
							y='13'
							width='32'
							height='22'
							rx='5'
							fill={`url(#${id})`}
						/>
						<rect x='11' y='18' width='9' height='9' rx='1' fill='#35374a' />
						<circle cx='30' cy='24' r='7' fill='#181922' stroke='#9699ad' />
						<circle cx='30' cy='24' r='3' fill='#514c76' />
					</>
				)}
				{art === 'box' && (
					<>
						<path
							d='m11 16 13-6 13 6v16l-13 6-13-6z'
							fill={`url(#${id})`}
							stroke='#ac9ec3'
						/>
						<path d='m11 16 13 6 13-6M24 22v16m-6-25 13 6' stroke='#373140' />
					</>
				)}
			</svg>
		</span>
	)
}

const ranges = ['7D', '1M', '3M', 'ALL'] as const
type Range = (typeof ranges)[number]
const history: Record<Range, number[]> = {
	'7D': [329, 327, 333, 317, 317, 304, 298],
	'1M': [349, 343, 349, 335, 330, 336, 320, 324, 316, 319, 306, 310, 298, 298],
	'3M': [349, 345, 369, 374, 345, 348, 325, 345, 335, 325, 333, 313, 304, 298],
	ALL: [368, 374, 384, 362, 355, 365, 367, 350, 339, 347, 319, 328, 312, 298],
}
const days: Record<Range, number> = { '7D': 6, '1M': 30, '3M': 90, ALL: 150 }
const dateLabel = (lookback: number) => {
	const date = new Date()
	date.setDate(date.getDate() - lookback)
	return new Intl.DateTimeFormat('en-US', {
		month: 'short',
		day: 'numeric',
	}).format(date)
}

function smooth(points: number[][]) {
	return points
		.map(([x, y], i) => {
			if (!i) return `M${x},${y}`
			const [px, py] = points[i - 1]
			const mid = (px + x) / 2
			return `C${mid},${py} ${mid},${y} ${x},${y}`
		})
		.join(' ')
}

function PriceChart({
	item,
	range,
	setRange,
}: {
	item: Item
	range: Range
	setRange: (range: Range) => void
}) {
	const uid = useId()
	const [hover, setHover] = useState<number | null>(null)
	const price = item.price ?? 0
	const values = history[range].map(value =>
		item.id === 1 ? value : +(price * (1 + (value - 298) / 400)).toFixed(2),
	)
	const step =
		item.id === 1 && item.target >= 260 && item.target <= 400
			? 25
			: Math.max(
					5,
					Math.ceil(
						(Math.max(...values, item.target) -
							Math.min(...values, item.target)) /
							20,
					) * 5,
				)
	const low =
		item.id === 1 && step === 25
			? Math.min(275, Math.floor(item.target / 25) * 25)
			: Math.max(
					0,
					Math.floor((Math.min(...values, item.target) - step / 3) / step) *
						step,
				)
	const high =
		item.id === 1 && step === 25
			? Math.max(range === 'ALL' ? 400 : 375, Math.ceil(item.target / 25) * 25)
			: Math.ceil((Math.max(...values, item.target) + step / 3) / step) * step
	const ticks = Array.from(
		{ length: Math.round((high - low) / step) + 1 },
		(_, i) => high - i * step,
	)
	const y = (v: number) => 9 + ((high - v) / (high - low)) * 129
	const points = values.map((v, i) => [(i * 400) / (values.length - 1), y(v)])
	const path = smooth(points)
	const selected = hover ?? values.length - 1
	const xPct = points[selected][0] / 4
	const yPct = points[selected][1] / 1.45
	const targetY = Math.max(5, Math.min(133, y(item.target)))

	return (
		<section className={`${panel} min-w-0 p-5`}>
			<div className='mb-2 flex flex-wrap items-center justify-between gap-x-4 gap-y-1'>
				<div className='flex items-center gap-2 text-sm font-medium text-muted'>
					<Icon name='chart' size={17} className='text-violet-soft' /> Price
					History
				</div>
				<div
					aria-label='Price history timeframe'
					className='inline-flex gap-0.5 rounded-[10px] border border-line bg-[#0d0d0e] p-[3px]'
				>
					{ranges.map(r => (
						<button
							type='button'
							key={r}
							aria-pressed={r === range}
							onClick={() => {
								setRange(r)
								setHover(null)
							}}
							className={`min-h-11 min-w-11 rounded-[7px] px-1.5 text-sm font-semibold ${r === range ? 'bg-[#292431] text-[#e2d1ff] shadow-[inset_0_0_0_1px_#433755]' : 'text-muted hover:text-white'}`}
						>
							{r}
						</button>
					))}
				</div>
			</div>
			<h2 className='text-[18px] font-semibold tracking-[-0.025em]'>
				{item.name}
			</h2>
			<div className='mt-1 flex flex-wrap items-baseline gap-x-2.5 gap-y-1'>
				<strong className='text-[29px] leading-none font-semibold tracking-[-0.055em]'>
					{item.price == null ? 'Price pending' : money(item.price)}
				</strong>
				{drop(item) && (
					<>
						<s className='text-sm text-muted'>{money(item.original!)}</s>
						<span className='rounded-full bg-[#23301b] px-2 py-0.5 text-xs font-semibold text-lime'>
							{((item.price! / item.original! - 1) * 100).toFixed(1)}%
						</span>
					</>
				)}
			</div>
			{item.price != null ? (
				<div className='mt-5 grid grid-cols-[42px_minmax(0,1fr)] gap-x-2'>
					<div className='relative h-[145px]' aria-hidden='true'>
						{ticks.map(t => (
							<span
								key={t}
								className='absolute right-0 -translate-y-1/2 text-xs text-muted'
								style={{ top: y(t) }}
							>
								${Math.round(t)}
							</span>
						))}
					</div>
					<div
						className='relative h-[145px]'
						onPointerLeave={() => setHover(null)}
						onPointerMove={e => {
							const bounds = e.currentTarget.getBoundingClientRect()
							setHover(
								Math.max(
									0,
									Math.min(
										values.length - 1,
										Math.round(
											((e.clientX - bounds.left) / bounds.width) *
												(values.length - 1),
										),
									),
								),
							)
						}}
					>
						<svg
							className='size-full overflow-visible'
							viewBox='0 0 400 145'
							preserveAspectRatio='none'
							role='img'
							aria-label={`${range} price history. Current price ${money(price)}; target ${money(item.target)}.`}
						>
							<defs>
								<linearGradient
									id={`${uid}-area`}
									x1='0'
									x2='0'
									y1='0'
									y2='1'
									gradientUnits='objectBoundingBox'
								>
									<stop stopColor='#8962ef' stopOpacity='.35' />
									<stop offset='1' stopColor='#7353d0' stopOpacity='.025' />
								</linearGradient>
								<linearGradient id={`${uid}-stroke`}>
									<stop stopColor='#a480ff' />
									<stop offset='1' stopColor='#e0cdff' />
								</linearGradient>
							</defs>
							{ticks.map(t => (
								<line
									key={t}
									x1='0'
									x2='400'
									y1={y(t)}
									y2={y(t)}
									stroke='#28262d'
									vectorEffect='non-scaling-stroke'
								/>
							))}
							{[0, 80, 160, 240, 320, 400].map(x => (
								<line
									key={x}
									x1={x}
									x2={x}
									y1='9'
									y2='138'
									stroke='#25232a'
									vectorEffect='non-scaling-stroke'
								/>
							))}
							<path d={`${path} L400,138 H0 Z`} fill={`url(#${uid}-area)`} />
							<line
								x1='0'
								x2='400'
								y1={targetY}
								y2={targetY}
								stroke='#9d83d1'
								strokeOpacity='.67'
								strokeDasharray='4 5'
								vectorEffect='non-scaling-stroke'
							/>
							<path
								d={path}
								stroke='#ab7dff'
								strokeWidth='7'
								strokeOpacity='.35'
								fill='none'
								vectorEffect='non-scaling-stroke'
								className='blur-[4px]'
							/>
							<path
								d={path}
								stroke={`url(#${uid}-stroke)`}
								strokeWidth='2.15'
								fill='none'
								strokeLinecap='round'
								vectorEffect='non-scaling-stroke'
							/>
						</svg>
						<span
							className='pointer-events-none absolute left-2 -translate-y-1/2 rounded-md border border-[#564370] bg-[#251c34] px-2 py-[3px] text-xs font-semibold text-[#e2ceff]'
							style={{ top: targetY }}
						>
							Target: {money(item.target)}
						</span>
						<span
							className='pointer-events-none absolute size-[9px] -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-[#eadcff] bg-[#a671ff] shadow-[0_0_10px_#b484ff]'
							style={{ left: `${xPct}%`, top: `${yPct}%` }}
						/>
						{hover != null && (
							<span
								className='pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-lg border border-[#6e569d] bg-[#271b3d] px-2 py-1 text-sm font-semibold'
								style={{
									left: `${Math.max(12, Math.min(88, xPct))}%`,
									top: `calc(${yPct}% - 9px)`,
								}}
							>
								{money(values[selected])}
							</span>
						)}
					</div>
					<div
						className='col-start-2 mt-1 flex justify-between gap-1 text-xs text-muted'
						aria-hidden='true'
					>
						{[1, 0.8, 0.6, 0.4, 0.2, 0].map((fraction, i) => (
							<span
								key={fraction}
								className={i === 1 || i === 3 ? 'hidden sm:inline' : ''}
							>
								{dateLabel(Math.round(days[range] * fraction))}
							</span>
						))}
					</div>
				</div>
			) : (
				<p className='grid min-h-[165px] place-items-center text-sm text-muted'>
					Price history will appear when pricing is available.
				</p>
			)}
		</section>
	)
}

function Verdict({ item, onToggle }: { item: Item; onToggle: () => void }) {
	const good = item.stock && reached(item)
	const label = `Alert when in stock or below ${Number.isInteger(item.target) ? `$${item.target}` : money(item.target)}`
	return (
		<section className='relative isolate flex min-h-[285px] flex-col overflow-hidden rounded-[17px] border border-[#8356cb] bg-[linear-gradient(140deg,#311b53_4%,#46267c_60%,#5d2ca7_100%)] p-5 shadow-[0_2px_12px_#0005,inset_0_1px_0_#c9a6ff29]'>
			<svg
				aria-hidden='true'
				viewBox='0 0 260 240'
				className='pointer-events-none absolute top-0 right-0 -z-10 w-[235px] text-[#d4b2ff] opacity-70'
			>
				<defs>
					<radialGradient id='verdict-glow'>
						<stop stopColor='#ac75ff' stopOpacity='.8' />
						<stop offset='1' stopColor='#9b60ff' stopOpacity='0' />
					</radialGradient>
					<pattern
						id='verdict-dots'
						width='10'
						height='10'
						patternUnits='userSpaceOnUse'
					>
						<circle cx='1' cy='1' r='.7' fill='currentColor' opacity='.36' />
					</pattern>
					<mask id='verdict-mask'>
						<rect width='260' height='240' fill='url(#verdict-glow)' />
					</mask>
				</defs>
				<ellipse cx='198' cy='66' rx='121' ry='116' fill='url(#verdict-glow)' />
				<rect
					width='260'
					height='240'
					fill='url(#verdict-dots)'
					mask='url(#verdict-mask)'
				/>
				<g fill='none' stroke='currentColor' strokeWidth='.65' opacity='.5'>
					<path d='M77 178 245 10M89 202 257 34M101 226 269 58M124 238 292 70M148 250 316 82' />
					<path d='m134 25 113 113M152 7l113 113M116 43l113 113M98 61l113 113' />
				</g>
				<g fill='#eee0ff'>
					<path d='m205 35 3 10 10 3-10 3-3 10-3-10-10-3 10-3zM161 91l2 5 5 2-5 2-2 5-2-5-5-2 5-2zM236 77l2 6 6 2-6 2-2 6-2-6-6-2 6-2z' />
					<circle cx='181' cy='64' r='2' />
					<circle cx='226' cy='32' r='1.5' />
					<circle cx='217' cy='103' r='1.8' />
					<circle cx='146' cy='73' r='1.5' />
				</g>
			</svg>
			<div className='flex items-center gap-2.5'>
				<span className='grid size-9 place-items-center rounded-[10px] border border-[#ad83f288] bg-[#9b65ea40] text-[#f3e8ff]'>
					<Icon name='sparkle' size={19} />
				</span>
				<h2 className='text-[16px] font-semibold'>AI Price Analysis</h2>
			</div>
			<div
				className={`mt-5 inline-flex w-fit items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-bold ${good ? 'bg-lime text-[#1e2b11]' : 'bg-[#eadbff] text-[#352251]'}`}
			>
				<Icon name={good ? 'check' : 'bell'} size={13} />
				{good ? 'Great Time to Buy' : 'Watch This Price'}
			</div>
			<p className='mt-2 text-[22px] leading-tight font-semibold tracking-[-0.04em]'>
				{item.id === 1
					? 'A new 90-day low.'
					: good
						? 'Your target is reached.'
						: 'Keep it on your radar.'}
			</p>
			<p className='mt-2 max-w-[34ch] text-sm leading-[1.55] text-[#f0e5ff]'>
				{item.id === 1
					? `The XM5s are at their lowest price in 90 days. ${good ? 'They’re within your target, so it’s a good time to buy.' : 'They’re still above your target, so you may want to wait.'}`
					: good
						? 'This item is in stock and meets your price target. Check the retailer before buying, since prices can change.'
						: 'The current listing doesn’t meet both your price and stock criteria. Keep an alert on if you’d like to watch for a change.'}
			</p>
			<div className='mt-auto pt-4'>
				<div className='flex min-h-13 items-center justify-between gap-2 rounded-[11px] border border-[#c49aff55] bg-[#1d113a65] px-3'>
					<span className='text-sm font-medium text-[#f5edff]'>{label}</span>
					<Switch on={item.alert} label={label} toggle={onToggle} />
				</div>
			</div>
		</section>
	)
}

function Sparkline({ item }: { item: Item }) {
	const uid = useId()
	const values = drop(item)
		? [8, 9, 7, 15, 13, 19, 18, 23, 22]
		: !item.stock
			? [16, 13, 16, 10, 14, 13, 15, 14, 17]
			: [19, 12, 15, 9, 10, 17, 13, 15, 11]
	const pts = values.map((v, i) => [i * 9, v])
	const d = smooth(pts)
	const color = drop(item) ? '#b6ed79' : !item.stock ? '#a09ba9' : '#ad89ff'
	return (
		<svg aria-hidden='true' width='74' height='28' viewBox='0 0 74 28'>
			<defs>
				<linearGradient id={uid} x2='0' y2='1'>
					<stop stopColor={color} stopOpacity='.27' />
					<stop offset='1' stopColor={color} stopOpacity='0' />
				</linearGradient>
			</defs>
			<path d={`${d} V27 H0Z`} fill={`url(#${uid})`} />
			<path d={d} stroke={color} strokeWidth='1.5' fill='none' />
		</svg>
	)
}

function ItemStatus({ item, syncing }: { item: Item; syncing: boolean }) {
	const label = syncing
		? 'Syncing…'
		: item.price == null
			? 'Pending'
			: !item.stock
				? 'Out of Stock'
				: drop(item)
					? 'Price Drop'
					: 'In Stock'
	const color =
		syncing || item.price == null
			? 'border-[#493763] bg-[#251a37] text-[#dbc4ff]'
			: !item.stock
				? 'border-[#543a33] bg-[#2d211e] text-[#ffc3ad]'
				: 'border-[#34452a] bg-[#202b19] text-lime'
	return (
		<span
			className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-1 text-xs font-semibold ${color}`}
		>
			<span
				className={`size-1.5 rounded-full bg-current ${syncing ? 'animate-pulse' : ''}`}
			/>
			{label}
		</span>
	)
}

function Modal({
	title,
	children,
	onClose,
	wide = false,
}: {
	title: string
	children: ReactNode
	onClose: () => void
	wide?: boolean
}) {
	const ref = useRef<HTMLDialogElement>(null)
	const heading = useRef<HTMLHeadingElement>(null)
	const uid = useId()
	useEffect(() => {
		const dialog = ref.current
		const previous = document.activeElement
		dialog?.showModal()
		if (wide) heading.current?.focus()
		return () => {
			dialog?.close()
			if (previous instanceof HTMLElement) previous.focus()
		}
	}, [wide])
	return (
		<dialog
			ref={ref}
			aria-labelledby={uid}
			onCancel={onClose}
			onClick={e => {
				if (e.target === e.currentTarget) onClose()
			}}
			className={`fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] overscroll-contain rounded-[17px] border p-0 text-[#f6f3fa] ${wide ? 'max-w-[520px] border-[#39323f] bg-panel shadow-[0_20px_100px_#000c,0_0_42px_#a96cff14] backdrop:bg-black/65 backdrop:backdrop-blur-[4px]' : 'max-w-md border-[#443750] bg-[#171519] shadow-2xl backdrop:bg-black/75'}`}
		>
			<div className={wide ? '' : 'p-5'}>
				<div
					className={`flex items-center justify-between gap-3 ${wide ? 'border-b border-line px-4 py-3 sm:px-6' : 'mb-4'}`}
				>
					<h2
						ref={heading}
						tabIndex={wide ? -1 : undefined}
						id={uid}
						className='text-[21px] font-semibold tracking-[-0.035em] outline-none'
					>
						{title}
					</h2>
					<IconButton name='close' label='Close dialog' onClick={onClose} />
				</div>
				{children}
			</div>
		</dialog>
	)
}

const primary =
	'inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[#b997ff] bg-[linear-gradient(180deg,#a975ff,#8650e7)] px-3.5 text-sm font-bold text-[#160b27] shadow-[inset_0_1px_0_#f1e1ff70,0_2px_12px_#8548ed40] transition-colors hover:border-[#e0c7ff] hover:brightness-110'

const sampleUrl = 'https://www.amazon.com/sony-wh-1000xm5/dp/B09XS7JWHH'
const methods = [
	{
		value: 'ai',
		name: 'AI Smart Extraction',
		icon: 'sparkle',
		detail: 'LLM automatically detects price & stock',
	},
	{
		value: 'css',
		name: 'CSS Selector',
		icon: 'code',
		detail: 'Manual element targeting',
	},
] as const

function parseProductUrl(value: string) {
	try {
		const raw = value.trim()
		const url = new URL(
			/^[a-z][a-z0-9+.-]*:/i.test(raw) ? raw : `https://${raw}`,
		)
		return ['http:', 'https:'].includes(url.protocol) &&
			url.hostname.includes('.')
			? url
			: null
	} catch {
		return null
	}
}

function TrackProductModal({
	initialUrl,
	auto,
	onClose,
	onSave,
}: {
	initialUrl: string
	auto: boolean
	onClose: () => void
	onSave: (rule: TrackingRule) => void
}) {
	const [url, setUrl] = useState(initialUrl.trim() || sampleUrl)
	const [method, setMethod] = useState<TrackingRule['method']>(
		auto ? 'ai' : 'css',
	)
	const [selected, setSelected] = useState<Channel[]>([
		'Web Push',
		'Telegram Bot',
	])
	const uid = useId()
	const urlRef = useRef<HTMLInputElement>(null)
	const validUrl = parseProductUrl(url)
	const field =
		'min-h-11 min-w-0 rounded-[9px] border border-[#38343e] bg-[#0e0e10] text-sm text-[#f6f3fa] focus-within:border-[#a378ec]'
	const groupLabel = 'text-sm font-semibold text-[#e6e0ec]'

	function submit(e: FormEvent<HTMLFormElement>) {
		e.preventDefault()
		if (!validUrl) {
			urlRef.current?.focus()
			return
		}
		const data = new FormData(e.currentTarget)
		onSave({
			url: validUrl,
			method,
			selector:
				method === 'css' ? String(data.get('selector')).trim() : undefined,
			condition:
				data.get('trigger') === 'at-or-below' ? 'at-or-below' : 'below',
			target: Number(data.get('target')),
			restock: data.has('restock'),
			channels: selected,
		})
	}

	return (
		<Modal title='Track New Product' onClose={onClose} wide>
			<form onSubmit={submit}>
				<div className='grid gap-[18px] px-4 py-5 sm:px-6'>
					<div className='grid gap-2'>
						<div className='flex flex-wrap items-center justify-between gap-1.5'>
							<label htmlFor={`${uid}-url`} className={groupLabel}>
								Product URL
							</label>
							<span
								id={`${uid}-validation`}
								aria-live='polite'
								className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-xs font-semibold ${validUrl ? 'border-[#34452a] bg-[#202b19] text-lime' : 'border-[#543a33] bg-[#2d211e] text-[#ffc3ad]'}`}
							>
								{validUrl && <Icon name='check' size={12} />}
								{validUrl ? 'Valid URL detected' : 'Enter a valid URL'}
							</span>
						</div>
						<div className={`${field} flex items-center gap-2.5 px-3`}>
							<Icon name='link' size={17} className='shrink-0 text-[#ac92ce]' />
							<input
								ref={urlRef}
								id={`${uid}-url`}
								inputMode='url'
								required
								aria-invalid={!validUrl}
								aria-describedby={`${uid}-validation`}
								value={url}
								onChange={e => setUrl(e.target.value)}
								className='min-h-11 w-full min-w-0 rounded-md'
							/>
						</div>
					</div>
					<fieldset className='min-w-0'>
						<legend className={`${groupLabel} mb-2`}>Extraction Method</legend>
						<div className='grid grid-cols-2 gap-2 sm:gap-3'>
							{methods.map(option => (
								<label
									key={option.value}
									className='relative block cursor-pointer'
								>
									<input
										type='radio'
										name='method'
										value={option.value}
										checked={method === option.value}
										onChange={() => setMethod(option.value)}
										className='peer sr-only'
									/>
									<span
										className={`flex h-full min-w-0 flex-col gap-1.5 rounded-[11px] border p-3 peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-violet-soft ${method === option.value ? 'border-[#8d63c5] bg-[linear-gradient(135deg,#312142,#22192c)] shadow-[inset_0_0_0_1px_#9362d028]' : 'border-line bg-[#19191b] hover:border-[#504464]'}`}
									>
										<span className='flex items-start justify-between gap-2'>
											<span
												className={`grid size-8 shrink-0 place-items-center rounded-lg border ${method === option.value ? 'border-[#654682] bg-[#3d2a54] text-violet-soft' : 'border-[#36323b] bg-[#242127] text-muted'}`}
											>
												<Icon name={option.icon} size={16} />
											</span>
											<span
												aria-hidden='true'
												className={`grid size-4 shrink-0 place-items-center rounded-full border ${method === option.value ? 'border-[#b98cff]' : 'border-[#726a7b]'}`}
											>
												{method === option.value && (
													<span className='size-2 rounded-full bg-[#b98cff]' />
												)}
											</span>
										</span>
										<span className='text-sm leading-tight font-semibold'>
											{option.name}
										</span>
										<span className='text-sm leading-snug text-muted'>
											{option.detail}
										</span>
									</span>
								</label>
							))}
						</div>
						{method === 'css' && (
							<label className={`mt-3 grid gap-2 ${groupLabel}`}>
								Price element selector
								<input
									required
									pattern='.*\S.*'
									name='selector'
									placeholder='.product-price'
									className={`${field} px-3 font-normal placeholder:text-muted`}
								/>
							</label>
						)}
					</fieldset>
					<fieldset className='min-w-0'>
						<legend className={`${groupLabel} mb-2`}>Alert Trigger</legend>
						<div className='grid grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)] gap-2 sm:gap-3'>
							<div className='relative'>
								<select
									name='trigger'
									aria-label='Price alert condition'
									className={`${field} w-full appearance-none pr-8 pl-2.5`}
								>
									<option value='below'>Price drops below</option>
									<option value='at-or-below'>Price at or below</option>
								</select>
								<Icon
									name='caret'
									size={15}
									className='pointer-events-none absolute top-1/2 right-2.5 -translate-y-1/2 text-muted'
								/>
							</div>
							<label className={`${field} flex items-center gap-1.5 px-2.5`}>
								<span aria-hidden='true' className='text-muted'>
									$
								</span>
								<input
									aria-label='Target price in dollars'
									type='number'
									name='target'
									min='0.01'
									step='0.01'
									defaultValue='250.00'
									required
									className='min-h-10 w-full min-w-0 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none'
								/>
							</label>
						</div>
						<label className='mt-1 flex min-h-11 cursor-pointer items-center gap-2.5 text-sm text-[#d8d0df]'>
							<input
								type='checkbox'
								name='restock'
								className='size-[18px] shrink-0 accent-[#aa79ff]'
							/>
							Also notify when back in stock
						</label>
					</fieldset>
					<fieldset className='-mt-2 min-w-0'>
						<legend className={`${groupLabel} mb-2`}>Notify via</legend>
						<div className='flex flex-wrap gap-2'>
							{channels.map(([channel, icon]) => {
								const active = selected.includes(channel)
								return (
									<button
										key={channel}
										type='button'
										aria-pressed={active}
										onClick={() =>
											setSelected(prev =>
												active
													? prev.filter(value => value !== channel)
													: [...prev, channel],
											)
										}
										className={`inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3 text-sm font-medium ${active ? 'border-[#694c8b] bg-[#2c203b] text-[#e4ceff] hover:bg-[#39274e]' : 'border-[#37323d] bg-[#19191b] text-muted hover:border-[#655476]'}`}
									>
										<Icon name={icon} size={15} />
										{channel}
										{active && <Icon name='check' size={13} />}
									</button>
								)
							})}
						</div>
					</fieldset>
				</div>
				<footer className='flex flex-wrap justify-end gap-2 border-t border-line bg-[#161617] px-4 py-3.5 sm:px-6'>
					<button
						type='button'
						onClick={onClose}
						className='min-h-11 rounded-[10px] border border-[#38343e] bg-[#1e1c21] px-4 text-sm font-semibold hover:bg-[#28232e]'
					>
						Cancel
					</button>
					<button type='submit' className={primary}>
						<Icon name='plus' size={17} />
						Start Tracking
					</button>
				</footer>
			</form>
		</Modal>
	)
}

const viewPaths: Record<View, string> = {
	Dashboard: '/dashboard',
	'Price Alerts': '/alerts',
	'AI Insights': '/insights',
	Collections: '/collections',
	Settings: '/settings',
}
type DemoSession = { email: string; samples: boolean }
const secondary =
	'inline-flex min-h-11 items-center justify-center gap-2 rounded-[10px] border border-[#38343e] bg-[#1e1c21] px-3.5 text-sm font-semibold hover:bg-[#28232e]'

function EntryScreen({ onEnter }: { onEnter: (session: DemoSession) => void }) {
	const [register, setRegister] = useState(false)
	const [showPassword, setShowPassword] = useState(false)
	const email = useRef<HTMLInputElement>(null)
	const password = useRef<HTMLInputElement>(null)
	return (
		<main lang='ru' className='min-h-dvh bg-[#090909] text-[#f6f3fa]'>
			<div className='mx-auto flex min-h-dvh max-w-[1440px] flex-col px-5 pt-5 pb-5 sm:px-8'>
				<header className='flex min-h-12 flex-wrap items-center justify-between gap-3 pb-3'>
					<div className='flex items-center gap-2.5 text-xl font-bold tracking-tight'>
						<span className='grid size-9 place-items-center rounded-[10px] border border-[#b48aff] bg-[linear-gradient(145deg,#aa76ff,#7540e2)] text-white shadow-[0_0_16px_#834aff45]'>
							<Icon name='pulse' size={22} />
						</span>
						<span>
							Price<span className='text-violet-soft'>Pulse</span>
						</span>
					</div>
					<span className='rounded-full border border-[#3e314e] bg-[#21192a] px-3 py-1 text-xs font-semibold text-violet-soft'>
						Демо-режим
					</span>
				</header>
				<div className='grid flex-1 items-center gap-5 lg:grid-cols-[1fr_1.1fr]'>
					<section
						className={`${panel} mx-auto w-full max-w-[440px] p-5 sm:p-8`}
						aria-labelledby='auth-title'
					>
						<div
							className='mb-5 grid grid-cols-2 gap-1 rounded-[10px] border border-line bg-[#0d0d0e] p-1'
							role='group'
							aria-label='Вход или регистрация'
						>
							{['Вход', 'Регистрация'].map((label, i) => (
								<button
									key={label}
									type='button'
									aria-pressed={register === Boolean(i)}
									onClick={() => {
										setRegister(Boolean(i))
										setShowPassword(false)
										if (password.current) password.current.value = ''
									}}
									className={`min-h-11 rounded-[7px] text-sm font-semibold ${register === Boolean(i) ? 'bg-[#292331] text-[#e2caff] shadow-[inset_0_0_0_1px_#443650]' : 'text-muted hover:text-white'}`}
								>
									{label}
								</button>
							))}
						</div>
						<h1
							id='auth-title'
							className='text-[30px] leading-tight font-semibold tracking-[-0.04em]'
						>
							{register ? 'Создайте аккаунт' : 'Войдите в PricePulse'}
						</h1>
						<p className='mt-2 text-sm leading-relaxed text-muted'>
							{register
								? 'Начните отслеживать цены и наличие товаров в новом рабочем пространстве.'
								: 'Следите за ценами и узнавайте, когда товары снова в наличии.'}
						</p>
						<form
							className='mt-6 grid gap-3.5'
							onSubmit={event => {
								event.preventDefault()
								if (email.current)
									onEnter({ email: email.current.value.trim(), samples: false })
							}}
						>
							<label className='grid gap-1.5 text-sm font-semibold'>
								Email
								<input
									ref={email}
									name='email'
									type='email'
									required
									autoComplete='email'
									placeholder='you@example.com'
									className='min-h-11 w-full rounded-[9px] border border-[#38343e] bg-[#0e0e10] px-3 font-normal placeholder:text-muted'
								/>
							</label>
							<div className='grid gap-1.5'>
								<label
									htmlFor='demo-password'
									className='text-sm font-semibold'
								>
									Пароль
								</label>
								<div className='flex items-center gap-1 rounded-[9px] border border-[#38343e] bg-[#0e0e10] px-2'>
									<input
										ref={password}
										id='demo-password'
										required
										minLength={8}
										autoComplete={
											register ? 'new-password' : 'current-password'
										}
										type={showPassword ? 'text' : 'password'}
										placeholder='От 8 символов'
										className='min-h-11 min-w-0 flex-1 rounded-md px-1 text-sm placeholder:text-muted'
									/>
									<button
										type='button'
										aria-pressed={showPassword}
										onClick={() => setShowPassword(!showPassword)}
										className='min-h-11 shrink-0 rounded-md px-1 text-sm font-medium text-violet-soft'
									>
										{showPassword ? 'Скрыть' : 'Показать'}
									</button>
								</div>
							</div>
							<button className={`${primary} mt-1 w-full`} type='submit'>
								{register ? 'Создать аккаунт' : 'Войти'}
								<Icon name='chevron' size={16} />
							</button>
						</form>
						<div className='mt-5 border-t border-line pt-3'>
							<p className='text-sm leading-relaxed text-muted'>
								Используйте тестовые данные. Настоящий аккаунт не создаётся,
								пароль не сохраняется.
							</p>
							<button
								type='button'
								onClick={() =>
									onEnter({ email: 'alex@example.com', samples: true })
								}
								className='min-h-11 rounded-md text-left text-sm font-semibold text-violet-soft hover:text-white'
							>
								Открыть демо с товарами <span aria-hidden='true'>↗</span>
							</button>
						</div>
					</section>
					<section
						aria-label='Пример отслеживания цены'
						className='relative isolate hidden min-h-[620px] h-full flex-col justify-center overflow-hidden rounded-[17px] border border-[#52376d] bg-[radial-gradient(ellipse_at_78%_28%,#583283,#281938_47%,#131016_86%)] px-10 py-12 lg:flex xl:px-16'
					>
						<svg
							aria-hidden='true'
							className='pointer-events-none absolute inset-0 -z-10 h-full w-full opacity-65'
							preserveAspectRatio='none'
							viewBox='0 0 600 620'
						>
							<defs>
								<pattern
									id='entry-grid'
									width='38'
									height='38'
									patternUnits='userSpaceOnUse'
								>
									<path
										d='M38 0H0v38'
										fill='none'
										stroke='#af83df'
										strokeOpacity='.22'
									/>
								</pattern>
								<linearGradient id='entry-area' x1='0' x2='0' y1='0' y2='1'>
									<stop stopColor='#bd91ff' stopOpacity='.46' />
									<stop offset='1' stopColor='#ad78ff' stopOpacity='0' />
								</linearGradient>
							</defs>
							<rect width='600' height='620' fill='url(#entry-grid)' />
							<path
								d='M0 460C57 460 70 375 140 375S210 419 270 407 338 304 400 304 468 353 520 313 560 232 600 232V620H0Z'
								fill='url(#entry-area)'
							/>
							<path
								d='M0 460C57 460 70 375 140 375S210 419 270 407 338 304 400 304 468 353 520 313 560 232 600 232'
								fill='none'
								stroke='#d6b6ff'
								strokeWidth='2'
							/>
							<g fill='#e7d1ff'>
								<path d='m502 82 3 10 10 3-10 3-3 10-3-10-10-3 10-3zM548 129l2 6 6 2-6 2-2 6-2-6-6-2 6-2z' />
								<circle cx='463' cy='127' r='2' />
								<circle cx='542' cy='74' r='2' />
							</g>
						</svg>
						<span className='mb-4 inline-flex w-fit items-center gap-2 rounded-full border border-[#9870bd] bg-[#291a3d] px-3 py-1.5 text-sm font-semibold text-[#ead8ff]'>
							<Icon name='sparkle' size={16} /> Умный мониторинг цен
						</span>
						<h2 className='max-w-[12ch] text-[clamp(2.5rem,4.3vw,4.5rem)] leading-[1.04] font-semibold tracking-[-0.055em]'>
							Покупайте в нужный момент.
						</h2>
						<p className='mt-4 max-w-[38ch] text-sm leading-relaxed text-[#e0cfee]'>
							Добавьте ссылку на товар, задайте целевую цену и выберите, где
							получать уведомления.
						</p>
						<div
							className={`${panel} mt-8 flex max-w-[360px] flex-wrap items-center gap-3 p-3.5`}
						>
							<ProductArt art='headphones' />
							<div className='min-w-0'>
								<p className='text-sm font-semibold'>Sony WH-1000XM5</p>
								<p className='text-sm text-muted'>
									$298.00 <s className='ml-1'>$349.00</s>
								</p>
							</div>
							<span className='ml-auto rounded-full bg-lime px-2 py-1 text-xs font-bold text-[#1c2914]'>
								−14,6%
							</span>
						</div>
					</section>
				</div>
			</div>
		</main>
	)
}

function TelegramSettings({
	status,
	expires,
	onConnect,
	onOpen,
	onReset,
}: {
	status: 'off' | 'pending' | 'connected'
	expires: number
	onConnect: () => void
	onOpen: () => void
	onReset: () => void
}) {
	const [now, setNow] = useState(Date.now)
	useEffect(() => {
		if (status !== 'pending') return
		setNow(Date.now())
		const timer = window.setInterval(() => setNow(Date.now()), 1000)
		return () => window.clearInterval(timer)
	}, [status, expires])
	const seconds = Math.max(0, Math.ceil((expires - now) / 1000))
	const expired = status === 'pending' && !seconds
	const label =
		status === 'connected'
			? 'Telegram подключен'
			: expired
				? 'Ссылка истекла'
				: status === 'pending'
					? 'Ожидаем подтверждения'
					: 'Не подключен'
	return (
		<section
			lang='ru'
			className={`${panel} overflow-hidden`}
			aria-labelledby='integration-heading'
		>
			<div className='border-b border-line p-5'>
				<h2 id='integration-heading' className='text-lg font-semibold'>
					Интеграции
				</h2>
				<p className='mt-1 text-sm text-muted'>
					Выберите, где получать уведомления о товарах.
				</p>
			</div>
			<div className='p-5'>
				<div className='flex flex-wrap items-start gap-3'>
					<span className='grid size-11 shrink-0 place-items-center rounded-[10px] border border-[#5e437c] bg-[#2c203b] text-violet-soft'>
						<Icon name='send' size={21} />
					</span>
					<div className='min-w-0 flex-1'>
						<h3 className='font-semibold'>Telegram</h3>
						<p className='mt-1 text-sm text-muted'>
							Уведомления о снижении цены и возвращении товаров в наличие.
						</p>
					</div>
					<span
						role='status'
						className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-xs font-semibold ${status === 'connected' ? 'border-[#34452a] bg-[#202b19] text-lime' : status === 'pending' && !expired ? 'border-[#594078] bg-[#2d2041] text-[#e1c7ff]' : 'border-[#3c3841] bg-[#201e23] text-muted'}`}
					>
						<span className='size-1.5 rounded-full bg-current' />
						{label}
					</span>
				</div>
				{status === 'pending' && !expired && (
					<div className='mt-4 rounded-[11px] border border-[#4b3763] bg-[#21182e] p-3 text-sm'>
						<p>
							Нажмите{' '}
							<code className='font-semibold text-violet-soft'>/start</code> в
							демо-чате. Статус здесь обновится автоматически.
						</p>
						<p className='mt-1 text-muted'>
							Ссылка действует ещё {Math.floor(seconds / 60)}:
							{String(seconds % 60).padStart(2, '0')}.
						</p>
					</div>
				)}
				<div className='mt-4 flex flex-wrap items-center gap-2.5'>
					{status === 'connected' ? (
						<button type='button' onClick={onReset} className={secondary}>
							Отключить Telegram
						</button>
					) : status === 'pending' && !expired ? (
						<>
							<button type='button' onClick={onOpen} className={primary}>
								<Icon name='send' size={16} />
								Открыть демо-чат
							</button>
							<button type='button' onClick={onReset} className={secondary}>
								Отменить
							</button>
						</>
					) : (
						<button type='button' onClick={onConnect} className={primary}>
							<Icon name='send' size={16} />
							{expired ? 'Создать новую ссылку' : 'Подключить Telegram'}
						</button>
					)}
					<span className='text-sm text-muted'>
						Демо: реальный бот не подключается.
					</span>
				</div>
			</div>
		</section>
	)
}

function readView(path: string): View | 'Login' {
	return (
		(Object.keys(viewPaths) as View[]).find(view => viewPaths[view] === path) ??
		'Login'
	)
}

export default function App() {
	const [session, setSession] = useState<DemoSession | null>(null)
	const [route, setRoute] = useState(() => readView(window.location.pathname))
	function navigate(next: View | 'Login', replace = false) {
		const path = next === 'Login' ? '/login' : viewPaths[next]
		if (window.location.pathname !== path)
			window.history[replace ? 'replaceState' : 'pushState'](null, '', path)
		setRoute(next)
	}
	useEffect(() => {
		const sync = () => {
			const next = readView(window.location.pathname)
			if (!session || next === 'Login')
				navigate(session ? 'Dashboard' : 'Login', true)
			else setRoute(next)
		}
		sync()
		window.addEventListener('popstate', sync)
		return () => window.removeEventListener('popstate', sync)
	}, [session])
	if (!session)
		return (
			<EntryScreen
				onEnter={next => {
					setSession(next)
					navigate('Dashboard')
				}}
			/>
		)
	return (
		<Workspace
			session={session}
			view={route === 'Login' ? 'Dashboard' : route}
			onNavigate={navigate}
			onExit={() => {
				setSession(null)
				navigate('Login', true)
			}}
		/>
	)
}

function Workspace({
	session,
	view,
	onNavigate,
	onExit,
}: {
	session: DemoSession
	view: View
	onNavigate: (view: View) => void
	onExit: () => void
}) {
	const [items, setItems] = useState<Item[]>(() =>
		session.samples ? initial : [],
	)
	const [filter, setFilter] = useState<Filter>('All Items')
	const [range, setRange] = useState<Range>('1M')
	const [selection, setSelection] = useState(1)
	const [url, setUrl] = useState('')
	const [trackOpen, setTrackOpen] = useState(false)
	const [telegram, setTelegram] = useState<'off' | 'pending' | 'connected'>(
		'off',
	)
	const [telegramExpiry, setTelegramExpiry] = useState(0)
	const [botOpen, setBotOpen] = useState(false)
	const [botComplete, setBotComplete] = useState(false)
	const [auto, setAuto] = useState(true)
	const [utilities, setUtilities] = useState<'search' | 'notifications' | null>(
		null,
	)
	const [query, setQuery] = useState('')
	const [store, setStore] = useState('')
	const [page, setPage] = useState(0)
	const [unread, setUnread] = useState(true)
	const [syncing, setSyncing] = useState<number[]>([])
	const [modal, setModal] = useState<{
		kind: 'edit' | 'delete'
		item: Item
	} | null>(null)
	const [mobileNav, setMobileNav] = useState(false)
	const [notice, setNotice] = useState('')
	const trackButton = useRef<HTMLButtonElement>(null)
	const searchInput = useRef<HTMLInputElement>(null)
	const counter = useRef(initial.length + 1)
	useEffect(() => {
		if (utilities === 'search') searchInput.current?.focus()
	}, [utilities])
	useEffect(() => {
		if (!notice) return
		const timeout = window.setTimeout(() => setNotice(''), 3400)
		return () => window.clearTimeout(timeout)
	}, [notice])

	const drops = items.filter(drop)
	const saving = drops.reduce(
		(sum, item) => sum + item.original! - item.price!,
		0,
	)
	const average = drops.length
		? drops.reduce(
				(sum, item) => sum + (1 - item.price! / item.original!) * 100,
				0,
			) / drops.length
		: 0
	const focusItem = items.find(item => item.id === selection) ?? items[0]
	const alerts = drops.slice(0, 3)
	const source =
		view === 'Price Alerts' ? items.filter(item => item.alert) : items
	const narrowed = source.filter(
		item =>
			(!store || item.store === store) &&
			`${item.name} ${item.store}`
				.toLowerCase()
				.includes(query.trim().toLowerCase()),
	)
	const counts = [
		narrowed.length,
		narrowed.filter(reached).length,
		narrowed.filter(item => !item.stock).length,
	]
	const filtered = narrowed.filter(
		item =>
			filter === 'All Items' ||
			(filter === 'Target Reached' ? reached(item) : !item.stock),
	)
	const pageSize = 5
	const maxPage = Math.max(0, Math.ceil(filtered.length / pageSize) - 1)
	const currentPage = Math.min(page, maxPage)
	const visible = filtered.slice(
		currentPage * pageSize,
		(currentPage + 1) * pageSize,
	)
	const summary: Record<View, string> = {
		Dashboard: 'Track prices, spot deals, and buy at the right time.',
		'Price Alerts': 'Manage the stock and price rules you’ve turned on.',
		'AI Insights':
			'Review the price history and deal verdict for your tracked products.',
		Collections: 'Browse your tracked products by retailer.',
		Settings: 'Управляйте профилем и каналами уведомлений.',
	}

	function navigate(next: View) {
		onNavigate(next)
		setStore('')
		setFilter('All Items')
		setPage(0)
		setMobileNav(false)
		setUtilities(null)
	}
	function toggleAlert(id: number) {
		setItems(prev =>
			prev.map(item =>
				item.id === id ? { ...item, alert: !item.alert } : item,
			),
		)
	}
	function refresh(ids: number[]) {
		const queued = ids.filter(id => !syncing.includes(id))
		if (!queued.length) return
		setSyncing(prev => [...new Set([...prev, ...queued])])
		window.setTimeout(() => {
			setSyncing(prev => prev.filter(id => !queued.includes(id)))
			setItems(prev =>
				prev.map(item =>
					queued.includes(item.id) ? { ...item, checked: Date.now() } : item,
				),
			)
			setNotice(
				queued.length > 1
					? 'Demo refresh complete for all trackers.'
					: 'Demo tracker refreshed.',
			)
		}, 850)
	}
	function closeTrack() {
		setTrackOpen(false)
		requestAnimationFrame(() => trackButton.current?.focus())
	}
	function addItem(rule: TrackingRule) {
		const link = rule.url
		const domain = link.hostname.replace(/^www\./, '')
		const slug = link.pathname
			.split('/')
			.filter(Boolean)
			.find(segment => /[a-z][-_][a-z]/i.test(segment))
		const name =
			rule.method === 'ai' && slug
				? slug.replace(/[-_]+/g, ' ').replace(/\b[a-z]/g, c => c.toUpperCase())
				: `New item from ${domain}`
		const item: Item = {
			id: counter.current++,
			name,
			store: domain,
			price: null,
			target: rule.target,
			stock: true,
			art: 'box',
			alert: rule.channels.length > 0,
			rule,
		}
		setItems(prev => [item, ...prev])
		navigate('Dashboard')
		setQuery('')
		setUrl('')
		closeTrack()
		setNotice('Tracker added to your demo watchlist.')
	}

	return (
		<div className='min-h-screen bg-[#090909] text-[#f6f3fa] lg:grid lg:grid-cols-[224px_minmax(0,1fr)]'>
			<aside
				className={`${mobileNav ? 'flex' : 'hidden'} fixed inset-y-0 left-0 z-40 w-[224px] flex-col border-r border-[#232325] bg-[#101011] px-3.5 pb-4 lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-auto`}
			>
				<div className='flex min-h-[77px] items-center gap-2.5 px-2.5'>
					<span className='grid size-[36px] shrink-0 place-items-center rounded-[10px] border border-[#b48aff] bg-[linear-gradient(145deg,#aa76ff,#7540e2)] text-white shadow-[0_0_16px_#834aff45,inset_0_1px_0_#fff5]'>
						<Icon name='pulse' size={22} />
					</span>
					<span className='text-xl font-bold tracking-[-0.055em]'>
						Price<span className='text-[#bd9aff]'>Pulse</span>
					</span>
					<button
						type='button'
						className='ml-auto grid size-11 place-items-center rounded-lg text-muted lg:hidden'
						aria-label='Close navigation'
						onClick={() => setMobileNav(false)}
					>
						<Icon name='close' />
					</button>
				</div>
				<div className='mt-4 px-2.5 text-xs font-bold tracking-[0.13em] text-muted uppercase'>
					Workspace
				</div>
				<nav className='mt-2 flex flex-col gap-1' aria-label='Main navigation'>
					{nav.map(([label, icon]) => (
						<button
							type='button'
							key={label}
							aria-current={label === view ? 'page' : undefined}
							onClick={() => navigate(label)}
							className={`flex min-h-11 w-full items-center gap-3 rounded-[9px] border px-2.5 text-left text-sm font-semibold transition-colors ${label === view ? 'border-[#463557] bg-[linear-gradient(90deg,#2e2042,#201a2a)] text-[#e1ccff]' : 'border-transparent text-muted hover:bg-[#1b191e] hover:text-white'}`}
						>
							<Icon name={icon} size={17} />
							{label}
							{label === view && (
								<span className='ml-auto h-4 w-[3px] rounded-full bg-[#b987ff] shadow-[0_0_8px_#a475ff88]' />
							)}
						</button>
					))}
				</nav>
				<div className='mt-auto pt-4'>
					<div className='rounded-[11px] border border-[#2b2b2e] bg-[#171719] px-2.5 py-3'>
						<div className='flex items-center gap-2 text-sm font-medium'>
							<span
								className={`size-2 shrink-0 rounded-full bg-lime shadow-[0_0_9px_#aee96c66] ${syncing.length ? 'animate-pulse' : ''}`}
							/>
							Queue Workers: <span className='-ml-1 text-lime'>Active</span>
						</div>
						<p className='mt-1 pl-4 text-xs text-muted'>
							{syncing.length
								? `Syncing ${syncing.length} in demo queue`
								: 'Demo worker status'}
						</p>
					</div>
					<button
						type='button'
						onClick={() => navigate('Settings')}
						className='mt-3 flex min-h-12 w-full items-center gap-2.5 rounded-[9px] px-1 text-left hover:bg-[#1b191e]'
					>
						<span className='grid size-9 shrink-0 place-items-center rounded-full border border-[#a67bda70] bg-[linear-gradient(145deg,#8e61bc,#533774)] text-sm font-bold text-white'>
							{session.email.slice(0, 2).toUpperCase()}
						</span>
						<span className='min-w-0'>
							<span className='block truncate text-sm font-semibold'>
								{session.email}
							</span>
							<span className='block text-xs text-muted'>
								Personal workspace
							</span>
						</span>
						<Icon
							name='chevron'
							size={15}
							className='ml-auto shrink-0 text-muted'
						/>
					</button>
				</div>
			</aside>
			{mobileNav && (
				<button
					aria-label='Dismiss navigation'
					className='fixed inset-0 z-30 bg-black/70 lg:hidden'
					onClick={() => setMobileNav(false)}
				/>
			)}
			<div className='min-w-0'>
				<header className='relative z-20 border-b border-[#222224] bg-[#101011]'>
					<div className='mx-auto flex max-w-[1580px] flex-wrap items-center gap-2 px-4 py-3 sm:gap-3 lg:min-h-[77px] lg:flex-nowrap lg:px-7'>
						<IconButton
							name='menu'
							label='Open navigation'
							onClick={() => setMobileNav(true)}
							className='lg:hidden'
						/>
						<span className='mr-auto text-lg font-bold tracking-tight lg:hidden'>
							Price<span className='text-violet-soft'>Pulse</span>
						</span>
						<form
							noValidate
							onSubmit={e => {
								e.preventDefault()
								setTrackOpen(true)
							}}
							className='relative order-last flex min-w-0 flex-[1_0_100%] flex-wrap items-center gap-1.5 rounded-[12px] border border-[#303032] bg-[#151516] p-1.5 sm:flex-nowrap lg:order-none lg:flex-[1_1_620px]'
						>
							<div className='flex min-h-11 min-w-0 flex-[1_0_100%] items-center gap-2 pl-2 sm:flex-[1_1_185px]'>
								<Icon
									name='link'
									size={18}
									className='shrink-0 text-[#ac92ce]'
								/>
								<input
									aria-label='Quick-add product URL'
									inputMode='url'
									value={url}
									onChange={e => setUrl(e.target.value)}
									placeholder='Paste product URL to track...'
									className='min-h-10 w-full min-w-0 rounded-md text-sm text-white placeholder:text-muted'
								/>
							</div>
							<button
								type='button'
								role='switch'
								aria-checked={auto}
								onClick={() => setAuto(!auto)}
								className={`inline-flex min-h-11 items-center gap-1.5 whitespace-nowrap rounded-[9px] border px-2.5 text-sm font-semibold ${auto ? 'border-[#4b3763] bg-[#251b32] text-[#e0c7ff]' : 'border-line bg-[#19191b] text-muted'}`}
							>
								<Icon name='sparkle' size={14} />
								AI Auto-Detect
								<span
									className={`size-1.5 rounded-full ${auto ? 'bg-[#b98cff]' : 'bg-[#7f7988]'}`}
								/>
							</button>
							<button
								ref={trackButton}
								className={`${primary} ml-auto`}
								type='submit'
								aria-haspopup='dialog'
							>
								<Icon name='plus' size={17} />
								Track Item
							</button>
						</form>
						<div className='relative ml-auto flex shrink-0 gap-1.5 sm:gap-2 lg:pl-2'>
							<IconButton
								name='search'
								label='Search and filter tracked items'
								onClick={() =>
									setUtilities(utilities === 'search' ? null : 'search')
								}
								className={query ? 'text-violet-soft' : ''}
							/>
							<IconButton
								name='bell'
								label={`Notifications${unread && alerts.length ? `, ${alerts.length} unread` : ''}`}
								onClick={() =>
									setUtilities(
										utilities === 'notifications' ? null : 'notifications',
									)
								}
							>
								{unread && alerts.length > 0 && (
									<span className='absolute -top-1 -right-1 grid min-h-4 min-w-4 place-items-center rounded-full border border-[#19131f] bg-[#b787ff] px-0.5 text-xs leading-none font-extrabold text-[#201333]'>
										{alerts.length}
									</span>
								)}
							</IconButton>
							<button
								type='button'
								aria-label='Refresh All'
								title='Refresh All'
								onClick={() => refresh(items.map(item => item.id))}
								className={`${iconButton} gap-2 xl:w-auto xl:px-3`}
							>
								<Icon
									name='refresh'
									size={16}
									className={syncing.length ? 'animate-spin' : ''}
								/>
								<span className='hidden text-sm font-semibold xl:inline'>
									Refresh All
								</span>
							</button>
							{utilities && (
								<div
									onKeyDown={e => {
										if (e.key === 'Escape') setUtilities(null)
									}}
									className={`${panel} absolute top-[calc(100%+8px)] right-0 z-30 w-[min(320px,calc(100vw-32px))] p-3`}
								>
									<div className='mb-2 flex items-center justify-between gap-2'>
										<h2 className='text-sm font-semibold'>
											{utilities === 'search'
												? 'Search trackers'
												: 'Notifications'}
										</h2>
										<IconButton
											name='close'
											label='Close panel'
											onClick={() => setUtilities(null)}
										/>
									</div>
									{utilities === 'search' ? (
										<>
											<input
												ref={searchInput}
												aria-label='Filter by product or store'
												placeholder='Product or store…'
												value={query}
												onChange={e => {
													setQuery(e.target.value)
													setPage(0)
													if (view === 'Settings' || view === 'AI Insights')
														onNavigate('Dashboard')
												}}
												className='min-h-11 w-full rounded-lg border border-line bg-[#0c0c0d] px-3 text-sm placeholder:text-muted'
											/>
											<p className='mt-2 text-sm text-muted'>
												Results update in the tracked items list.
											</p>
										</>
									) : (
										<>
											<div className='grid gap-1'>
												{alerts.map(item => (
													<button
														key={item.id}
														type='button'
														onClick={() => {
															setSelection(item.id)
															navigate('Dashboard')
															setUnread(false)
														}}
														className='min-h-11 rounded-lg bg-[#211a2b] px-2 py-1.5 text-left text-sm hover:bg-[#352547]'
													>
														{item.name}{' '}
														<span className='text-lime'>
															· {money(item.price!)}
														</span>
													</button>
												))}
											</div>
											{!alerts.length && (
												<p className='text-sm text-muted'>
													No price drop notifications.
												</p>
											)}
											{unread && alerts.length > 0 && (
												<button
													type='button'
													className='mt-1 min-h-11 text-sm font-semibold text-violet-soft'
													onClick={() => setUnread(false)}
												>
													Mark all as read
												</button>
											)}
										</>
									)}
								</div>
							)}
						</div>
					</div>
				</header>

				<main className='mx-auto max-w-[1580px] px-4 pt-6 pb-8 lg:px-7'>
					<div className='mb-5 flex flex-wrap items-end justify-between gap-x-3 gap-y-2'>
						<div>
							<h1 className='text-[30px] leading-[1.15] font-semibold tracking-[-0.048em] sm:text-[34px]'>
								{view === 'Settings' ? 'Настройки' : view}
							</h1>
							<p className='mt-1.5 text-sm text-muted'>{summary[view]}</p>
						</div>
						<div className='flex items-center gap-2 rounded-[9px] border border-line bg-[#131314] px-3 py-2 text-sm text-muted'>
							<Icon name='calendar' size={16} />
							{new Intl.DateTimeFormat('en-US', {
								month: 'short',
								day: 'numeric',
								year: 'numeric',
							}).format(new Date())}
						</div>
					</div>

					{view === 'Dashboard' && (
						<div className='mb-4 grid gap-3.5 sm:grid-cols-3'>
							{(
								[
									{
										label: 'Active Trackers',
										value: String(items.length),
										icon: 'box',
										foot: 'items monitored',
									},
									{
										label: 'Price Drops Today',
										value: String(drops.length),
										icon: 'down',
										foot: 'items',
									},
									{
										label: 'Potential Savings',
										value: money(saving),
										icon: 'wallet',
										foot: 'across tracked deals',
									},
								] as const
							).map(({ label, value, icon, foot }) => (
								<section key={label} className={`${panel} min-w-0 px-4 py-3.5`}>
									<div className='flex items-center gap-2.5'>
										<span
											className={`grid size-8 shrink-0 place-items-center rounded-lg border ${icon === 'down' ? 'border-[#344328] bg-[#1e2818] text-lime' : 'border-[#412f54] bg-[#261a33] text-violet-soft'}`}
										>
											<Icon name={icon} size={16} />
										</span>
										<h2 className='text-sm font-medium text-[#d2cdd8]'>
											{label}
										</h2>
									</div>
									<div className='mt-2.5 flex flex-wrap items-baseline gap-x-2 gap-y-1'>
										<strong className='text-[32px] leading-none font-semibold tracking-[-0.06em]'>
											{value}
										</strong>
										<span className='text-sm text-muted'>{foot}</span>
										{icon === 'down' && average > 0 && (
											<span className='inline-flex items-center gap-0.5 rounded-full bg-lime px-1.5 py-[3px] text-xs leading-none font-bold text-[#1c2914]'>
												<Icon name='down' size={12} />-{average.toFixed(1)}% avg
											</span>
										)}
									</div>
								</section>
							))}
						</div>
					)}

					{(view === 'Dashboard' || view === 'AI Insights') && focusItem && (
						<>
							{view === 'AI Insights' && (
								<label className='mb-4 flex flex-wrap items-center gap-2 text-sm text-muted'>
									Analyze product{' '}
									<select
										value={focusItem.id}
										onChange={e => setSelection(Number(e.target.value))}
										className='min-h-11 max-w-full rounded-lg border border-line bg-panel px-3 text-white'
									>
										{items.map(item => (
											<option key={item.id} value={item.id}>
												{item.name}
											</option>
										))}
									</select>
								</label>
							)}
							<div className='mb-4 grid gap-3.5 lg:grid-cols-[minmax(0,1.76fr)_minmax(0,1fr)]'>
								<PriceChart
									key={focusItem.id}
									item={focusItem}
									range={range}
									setRange={setRange}
								/>
								<Verdict
									item={focusItem}
									onToggle={() => toggleAlert(focusItem.id)}
								/>
							</div>
						</>
					)}
					{view === 'AI Insights' && !focusItem && (
						<p className={`${panel} p-5 text-sm text-muted`}>
							Add a tracker to explore its price history.
						</p>
					)}

					{view === 'Collections' && (
						<div className='mb-4 flex flex-wrap gap-2'>
							{['', ...new Set(items.map(item => item.store))].map(domain => (
								<button
									key={domain}
									type='button'
									aria-pressed={store === domain}
									onClick={() => {
										setStore(domain)
										setPage(0)
									}}
									className={`flex min-h-11 items-center gap-2 rounded-lg border px-3 text-sm ${store === domain ? 'border-[#674b88] bg-[#2b1e3e] text-[#e5d0ff]' : 'border-line bg-panel text-muted'}`}
								>
									<Icon name='folder' size={16} />
									{domain || 'All stores'}
								</button>
							))}
						</div>
					)}

					{view === 'Dashboard' && !items.length && (
						<section
							lang='ru'
							className={`${panel} flex min-h-[340px] flex-col items-center justify-center bg-[radial-gradient(ellipse_at_50%_0%,#291c3c_0%,#131314_65%)] px-5 py-10 text-center`}
						>
							<span className='mb-5 grid size-16 place-items-center rounded-[17px] border border-[#61457f] bg-[#2c203b] text-violet-soft shadow-[0_0_28px_#9463e12e]'>
								<Icon name='box' size={30} />
							</span>
							<h2 className='text-[26px] leading-tight font-semibold tracking-tight'>
								Добавьте первый товар
							</h2>
							<p className='mt-2 max-w-[44ch] text-sm leading-relaxed text-muted'>
								Вставьте ссылку на товар и задайте целевую цену. Здесь появится
								ваш список отслеживания.
							</p>
							<button
								type='button'
								onClick={() => setTrackOpen(true)}
								aria-haspopup='dialog'
								className={`${primary} mt-5`}
							>
								<Icon name='plus' size={17} />
								Добавить товар
							</button>
							<button
								type='button'
								onClick={() => navigate('Settings')}
								className='mt-2 min-h-11 rounded-md text-sm font-semibold text-violet-soft hover:text-white'
							>
								Настроить уведомления
							</button>
						</section>
					)}

					{((view === 'Dashboard' && items.length > 0) ||
						view === 'Price Alerts' ||
						view === 'Collections') && (
						<section
							className={`${panel} overflow-hidden`}
							aria-labelledby='tracked-heading'
						>
							<div className='flex flex-wrap items-center justify-between gap-2 px-4 py-3.5 sm:px-5'>
								<div>
									<h2
										id='tracked-heading'
										className='text-[19px] font-semibold tracking-[-0.025em]'
									>
										{view === 'Price Alerts'
											? 'Enabled Alert Rules'
											: 'Tracked Items'}
									</h2>
									<p className='mt-0.5 text-sm text-muted'>
										{view === 'Price Alerts'
											? 'Edit a rule to change its target or turn it off.'
											: 'Monitor and manage your product watchlist.'}
									</p>
								</div>
								<div
									role='group'
									aria-label='Filter tracked items'
									className='flex max-w-full flex-wrap gap-0.5 rounded-[10px] border border-line bg-[#0d0d0e] p-[3px]'
								>
									{filters.map((f, i) => (
										<button
											key={f}
											type='button'
											aria-pressed={filter === f}
											onClick={() => {
												setFilter(f)
												setPage(0)
											}}
											className={`flex min-h-11 items-center gap-1.5 rounded-[7px] px-2 text-sm font-semibold sm:px-2.5 ${filter === f ? 'bg-[#292331] text-[#e2caff] shadow-[inset_0_0_0_1px_#443650]' : 'text-muted hover:text-white'}`}
										>
											{f}
											{filter === f && (
												<span className='rounded-md bg-[#48355c] px-1.5 py-px text-xs font-bold text-[#efdcff]'>
													{counts[i]}
												</span>
											)}
										</button>
									))}
								</div>
							</div>
							{query && (
								<div className='flex items-center gap-2 border-t border-line px-5 text-sm text-muted'>
									Search: “{query}”{' '}
									<button
										type='button'
										className='min-h-11 font-semibold text-violet-soft'
										onClick={() => {
											setQuery('')
											setPage(0)
										}}
									>
										Clear
									</button>
								</div>
							)}
							<table className='block w-full text-left text-sm md:table'>
								<thead className='hidden bg-[#19191b] text-xs font-semibold tracking-[0.075em] text-[#c1bbc9] uppercase md:table-header-group'>
									<tr className='border-y border-line'>
										{[
											'Product',
											'Current Price',
											'Target Price',
											'7-Day Trend',
											'Status',
											'Actions',
										].map((label, i) => (
											<th
												key={label}
												scope='col'
												className={`px-2 py-2.5 font-semibold ${i === 0 ? 'pl-5' : i === 5 ? 'pr-5 text-right' : ''}`}
											>
												{label}
											</th>
										))}
									</tr>
								</thead>
								<tbody className='block md:table-row-group'>
									{visible.map(item => (
										<tr
											key={item.id}
											className='grid grid-cols-[1fr_1fr] items-center gap-x-2 gap-y-1 border-b border-line px-4 py-2 last:border-b-0 hover:bg-[#17151b] md:table-row md:px-0 md:py-0'
										>
											<td className='col-span-2 min-w-0 md:w-[33%] md:py-2 md:pr-2 md:pl-5'>
												<button
													type='button'
													aria-label={`View price history for ${item.name}`}
													onClick={() => {
														setSelection(item.id)
														if (view !== 'Dashboard') navigate('AI Insights')
													}}
													className='flex min-h-11 min-w-0 items-center gap-2.5 rounded-md text-left'
												>
													<ProductArt art={item.art} />
													<span className='min-w-0'>
														<span className='block text-sm leading-tight font-semibold hover:text-violet-soft'>
															{item.name}
														</span>
														<span className='mt-1 inline-block max-w-full rounded-[5px] border border-[#313036] bg-[#202024] px-1.5 text-xs leading-[17px] break-all text-[#c9c3d2]'>
															{item.store}
														</span>
													</span>
												</button>
											</td>
											<td className='px-2 font-semibold whitespace-nowrap'>
												<span className='mr-1 text-xs font-normal text-muted md:hidden'>
													Current
												</span>
												<span className={drop(item) ? 'text-lime' : ''}>
													{item.price == null ? '—' : money(item.price)}
												</span>
											</td>
											<td className='px-2 whitespace-nowrap text-[#d4cfdc]'>
												<span className='mr-1 text-xs text-muted md:hidden'>
													Target
												</span>
												{item.target ? money(item.target) : '—'}
											</td>
											<td className='px-2'>
												{item.price != null && <Sparkline item={item} />}
											</td>
											<td className='px-2 md:whitespace-nowrap'>
												<ItemStatus
													item={item}
													syncing={syncing.includes(item.id)}
												/>
											</td>
											<td className='col-span-2 px-2 md:pr-4'>
												<div className='flex justify-end gap-0.5'>
													<IconButton
														name='refresh'
														label={`Force Refresh: ${item.name}`}
														onClick={() => refresh([item.id])}
														className='border-transparent bg-transparent'
													/>
													<IconButton
														name='edit'
														label={`Edit Rule: ${item.name}`}
														onClick={() => setModal({ kind: 'edit', item })}
														className='border-transparent bg-transparent'
													/>
													<IconButton
														name='trash'
														label={`Delete: ${item.name}`}
														onClick={() => setModal({ kind: 'delete', item })}
														className='border-transparent bg-transparent hover:text-[#ffc3ad]'
													/>
												</div>
											</td>
										</tr>
									))}
									{!visible.length && (
										<tr className='block border-t border-line md:table-row'>
											<td
												colSpan={6}
												className='block px-5 py-8 text-center text-sm text-muted md:table-cell'
											>
												No tracked items match this view.
											</td>
										</tr>
									)}
								</tbody>
							</table>
							<div className='flex items-center justify-between gap-2 border-t border-line px-4 py-1.5 sm:px-5'>
								<p className='text-sm text-muted'>
									{filtered.length
										? `${currentPage * pageSize + 1}–${currentPage * pageSize + visible.length} of ${filtered.length} items`
										: '0 items'}
								</p>
								<div className='flex gap-1'>
									<button
										type='button'
										aria-label='Previous page'
										disabled={currentPage === 0}
										onClick={() => setPage(currentPage - 1)}
										className={`${iconButton} disabled:opacity-45`}
									>
										<Icon name='left' size={16} />
									</button>
									<button
										type='button'
										aria-label='Next page'
										disabled={currentPage === maxPage}
										onClick={() => setPage(currentPage + 1)}
										className={`${iconButton} disabled:opacity-45`}
									>
										<Icon name='chevron' size={16} />
									</button>
								</div>
							</div>
						</section>
					)}

					{view === 'Settings' && (
						<div lang='ru' className='grid max-w-4xl gap-4'>
							<section
								className={`${panel} flex flex-wrap items-center justify-between gap-3 p-5`}
							>
								<div className='min-w-0'>
									<h2 className='text-lg font-semibold'>Профиль</h2>
									<p className='mt-1 break-all text-sm text-muted'>
										{session.email}
									</p>
								</div>
								<button type='button' onClick={onExit} className={secondary}>
									Выйти из демо
								</button>
							</section>
							<TelegramSettings
								status={telegram}
								expires={telegramExpiry}
								onConnect={() => {
									setTelegram('pending')
									setTelegramExpiry(Date.now() + 600_000)
									setBotComplete(false)
									setBotOpen(true)
								}}
								onOpen={() => setBotOpen(true)}
								onReset={() => {
									setTelegram('off')
									setBotComplete(false)
								}}
							/>
							<section className={`${panel} p-5`}>
								<h2 className='text-lg font-semibold'>Отслеживание товаров</h2>
								<div className='mt-3 flex items-center justify-between gap-4 rounded-lg border border-line bg-[#171519] px-3 py-2'>
									<div>
										<p className='text-sm font-semibold'>AI Auto-Detect</p>
										<p className='text-sm text-muted'>
											Предлагать название товара на основе ссылки.
										</p>
									</div>
									<Switch
										on={auto}
										label='AI Auto-Detect'
										toggle={() => setAuto(!auto)}
									/>
								</div>
							</section>
						</div>
					)}
				</main>
			</div>
			{notice && (
				<div
					role='status'
					className='fixed right-4 bottom-4 z-30 flex max-w-[calc(100%-2rem)] items-center gap-2 rounded-[11px] border border-[#5a4276] bg-[#241b31] px-4 py-3 text-sm font-medium shadow-xl'
				>
					<Icon name='check' size={17} className='text-lime' />
					{notice}
				</div>
			)}
			{trackOpen && (
				<TrackProductModal
					initialUrl={url}
					auto={auto}
					onClose={closeTrack}
					onSave={addItem}
				/>
			)}
			{botOpen && (
				<Modal
					wide
					title='Telegram · демо-чат'
					onClose={() => setBotOpen(false)}
				>
					<div lang='ru' className='grid gap-4 px-4 py-5 sm:px-6'>
						<div className='flex items-center gap-3'>
							<span className='grid size-11 shrink-0 place-items-center rounded-full border border-[#5e437c] bg-[#2c203b] text-violet-soft'>
								<Icon name='send' size={20} />
							</span>
							<div>
								<p className='font-semibold'>PricePulse Bot</p>
								<p className='text-sm text-muted'>Имитация чата Telegram</p>
							</div>
						</div>
						<p
							role={botComplete ? 'status' : undefined}
							className='rounded-[11px] border border-[#4b3763] bg-[#21182e] p-3 text-sm leading-relaxed'
						>
							{botComplete
								? 'Готово! Telegram подключен. Статус в настройках уже обновился.'
								: telegram === 'off'
									? 'Срок действия ссылки истёк. Вернитесь в настройки и создайте новую.'
									: 'Нажмите /start, чтобы подтвердить привязку этого чата к вашему профилю PricePulse.'}
						</p>
						<div className='flex flex-wrap justify-end gap-2'>
							<button
								type='button'
								className={secondary}
								onClick={() => setBotOpen(false)}
							>
								{botComplete ? 'Вернуться в настройки' : 'Закрыть'}
							</button>
							{!botComplete && telegram === 'pending' && (
								<button
									type='button'
									className={primary}
									onClick={() => {
										if (Date.now() >= telegramExpiry) {
											setTelegram('off')
											return
										}
										setTelegram('connected')
										setBotComplete(true)
									}}
								>
									<Icon name='send' size={16} />
									/start
								</button>
							)}
						</div>
					</div>
				</Modal>
			)}
			{modal && (
				<Modal
					title={modal.kind === 'edit' ? 'Edit Rule' : 'Delete Tracker'}
					onClose={() => setModal(null)}
				>
					{modal.kind === 'edit' ? (
						<form
							onSubmit={e => {
								e.preventDefault()
								const data = new FormData(e.currentTarget)
								const name = String(data.get('name')).trim()
								if (!name) return
								const target = Number(data.get('target'))
								setItems(prev =>
									prev.map(item =>
										item.id === modal.item.id
											? {
													...item,
													name,
													target,
													alert: data.has('alert'),
													rule: item.rule
														? { ...item.rule, target }
														: undefined,
												}
											: item,
									),
								)
								setModal(null)
								setNotice('Tracking rule updated.')
							}}
							className='grid gap-3'
						>
							<label className='grid gap-1 text-sm text-muted'>
								Product name
								<input
									autoFocus
									required
									name='name'
									defaultValue={modal.item.name}
									className='min-h-11 rounded-lg border border-line bg-[#0e0e10] px-3 text-white'
								/>
							</label>
							<label className='grid gap-1 text-sm text-muted'>
								Target price ($)
								<input
									required
									type='number'
									min='0.01'
									step='0.01'
									name='target'
									defaultValue={modal.item.target || undefined}
									className='min-h-11 rounded-lg border border-line bg-[#0e0e10] px-3 text-white'
								/>
							</label>
							<label className='flex min-h-11 items-center gap-2 text-sm'>
								<input
									type='checkbox'
									name='alert'
									defaultChecked={modal.item.alert}
									className='size-5 accent-[#a975ff]'
								/>
								Enable stock and price alert
							</label>
							{modal.item.rule && (
								<p className='break-words text-sm text-muted'>
									{modal.item.rule.method === 'ai'
										? 'AI Smart Extraction'
										: `CSS Selector: ${modal.item.rule.selector}`}{' '}
									·{' '}
									{modal.item.rule.channels.join(', ') ||
										'No notification channels'}
									{modal.item.rule.restock && ' · Restock alerts on'}
								</p>
							)}
							<button type='submit' className={primary}>
								Save Rule
							</button>
						</form>
					) : (
						<>
							<p className='text-sm leading-relaxed text-muted'>
								Remove {modal.item.name} from your watchlist? Its alert rule
								will also be removed.
							</p>
							<div className='mt-5 flex justify-end gap-2'>
								<button
									autoFocus
									type='button'
									onClick={() => setModal(null)}
									className='min-h-11 rounded-lg border border-line px-3 text-sm'
								>
									Cancel
								</button>
								<button
									type='button'
									onClick={() => {
										setItems(prev =>
											prev.filter(item => item.id !== modal.item.id),
										)
										setModal(null)
										setNotice('Tracker deleted.')
									}}
									className='min-h-11 rounded-lg border border-[#a65b61] bg-[#803c46] px-3 text-sm font-semibold text-white'
								>
									Delete Tracker
								</button>
							</div>
						</>
					)}
				</Modal>
			)}
		</div>
	)
}
