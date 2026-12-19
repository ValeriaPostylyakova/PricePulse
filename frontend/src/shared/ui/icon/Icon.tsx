import type { SVGProps } from 'react'
import { icons } from './icon-paths'

export type IconName = keyof typeof icons

interface IconProps extends SVGProps<SVGSVGElement> {
	name: IconName
	size?: number
}

export function Icon({ name, size = 20, ...props }: IconProps) {
	return (
		<svg
			width={size}
			height={size}
			viewBox='0 0 24 24'
			fill='none'
			stroke='currentColor'
			strokeWidth={2}
			strokeLinecap='round'
			strokeLinejoin='round'
			{...props}
		>
			<path d={icons[name]} />
		</svg>
	)
}
