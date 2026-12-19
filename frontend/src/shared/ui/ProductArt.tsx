import { useId } from 'react'

type Art = 'headphones' | 'mouse' | 'console' | 'buds' | 'camera' | 'box'

interface ProductArtProps {
	art: Art
}

export function ProductArt({ art }: ProductArtProps) {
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
