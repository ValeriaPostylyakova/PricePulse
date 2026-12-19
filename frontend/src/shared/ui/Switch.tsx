import type { ButtonHTMLAttributes } from 'react'

interface SwitchProps extends Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	'onChange'
> {
	on: boolean
	label: string
	toggle: () => void
}

export function Switch({
	on,
	label,
	toggle,
	className = '',
	...props
}: SwitchProps) {
	return (
		<button
			type='button'
			role='switch'
			aria-label={label}
			aria-checked={on}
			onClick={toggle}
			className={`flex h-11 w-12 shrink-0 items-center rounded-full ${className}`.trim()}
			{...props}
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
