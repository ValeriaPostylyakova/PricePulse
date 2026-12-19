import { useEffect, useId, useRef, type ReactNode } from 'react'
import { IconButton } from './IconButton'

interface ModalProps {
	title: string
	children: ReactNode
	onClose: () => void
	wide?: boolean
}

export function Modal({ title, children, onClose, wide = false }: ModalProps) {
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
