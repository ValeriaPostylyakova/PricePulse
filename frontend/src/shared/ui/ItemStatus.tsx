import type { Item } from '../constants';
import { drop } from '../lib/hasPriceDrop';

interface ItemStatusProps {
    item: Item;
    syncing: boolean;
}

export function ItemStatus({ item, syncing }: ItemStatusProps) {
    const label = syncing
        ? 'Syncing…'
        : item.price == null
          ? 'Pending'
          : !item.stock
            ? 'Out of Stock'
            : drop(item)
              ? 'Price Drop'
              : 'In Stock';
    const color =
        syncing || item.price == null
            ? 'border-[#493763] bg-[#251a37] text-[#dbc4ff]'
            : !item.stock
              ? 'border-[#543a33] bg-[#2d211e] text-[#ffc3ad]'
              : 'border-[#34452a] bg-[#202b19] text-lime';
    return (
        <span
            className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2 py-1 text-xs font-semibold ${color}`}
        >
            <span
                className={`size-1.5 rounded-full bg-current ${syncing ? 'animate-pulse' : ''}`}
            />
            {label}
        </span>
    );
}
