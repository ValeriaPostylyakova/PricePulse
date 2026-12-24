import { useId } from 'react';
import type { Item } from '../constants';
import { drop } from '../lib/hasPriceDrop';
import { smooth } from '../lib/smoothPath';

interface SparklineProps {
    item: Item;
}

export function Sparkline({ item }: SparklineProps) {
    const uid = useId();
    const values = drop(item)
        ? [8, 9, 7, 15, 13, 19, 18, 23, 22]
        : !item.stock
          ? [16, 13, 16, 10, 14, 13, 15, 14, 17]
          : [19, 12, 15, 9, 10, 17, 13, 15, 11];
    const pts = values.map((v, i) => [i * 9, v]);
    const d = smooth(pts);
    const color = drop(item) ? '#b6ed79' : !item.stock ? '#a09ba9' : '#ad89ff';
    return (
        <svg aria-hidden="true" width="74" height="28" viewBox="0 0 74 28">
            <defs>
                <linearGradient id={uid} x2="0" y2="1">
                    <stop stopColor={color} stopOpacity=".27" />
                    <stop offset="1" stopColor={color} stopOpacity="0" />
                </linearGradient>
            </defs>
            <path d={`${d} V27 H0Z`} fill={`url(#${uid})`} />
            <path d={d} stroke={color} strokeWidth="1.5" fill="none" />
        </svg>
    );
}
