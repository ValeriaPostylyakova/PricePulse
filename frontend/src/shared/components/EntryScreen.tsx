import { useRef, useState } from "react"
import { Icon } from "../ui/icon";
import { ProductArt } from "../ui/ProductArt";

type DemoSession = { email: string; samples: boolean }

export function EntryScreen({ onEnter }: { onEnter: (session: DemoSession) => void }) {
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
						className={`rounded-[17px] border border-line bg-panel shadow-[0_2px_9px_#0004] mx-auto w-full max-w-[440px] p-5 sm:p-8`}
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
							<button className={`inline-flex min-h-11 items-center justify-center gap-2 whitespace-nowrap rounded-[10px] border border-[#b997ff] bg-[linear-gradient(180deg,#a975ff,#8650e7)] px-3.5 text-sm font-bold text-[#160b27] shadow-[inset_0_1px_0_#f1e1ff70,0_2px_12px_#8548ed40] transition-colors hover:border-[#e0c7ff] hover:brightness-110 mt-1 w-full`} type='submit'>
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
							className={`rounded-[17px] border border-line bg-panel shadow-[0_2px_9px_#0004] mt-8 flex max-w-[360px] flex-wrap items-center gap-3 p-3.5`}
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