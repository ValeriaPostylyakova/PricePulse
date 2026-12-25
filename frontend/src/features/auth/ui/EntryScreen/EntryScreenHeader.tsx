import type { FC } from 'react';
import { Icon } from '../../../../shared/ui';

export const EntryScreenHeader: FC = () => {
    return (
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
    );
};
