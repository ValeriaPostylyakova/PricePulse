import type { ReactNode, SVGProps } from 'react';
import { Icon, type IconName } from './icon';

interface IconButtonProps extends SVGProps<SVGSVGElement> {
    name: IconName;
    label?: string;
    onClick?: () => void;
    className?: string;
    children?: ReactNode;
}

export function IconButton({ name, label, onClick, className = '', children }: IconButtonProps) {
    return (
        <button
            type="button"
            aria-label={label}
            title={label}
            onClick={onClick}
            className={`relative inline-flex size-11 shrink-0 items-center justify-center rounded-[10px] border border-line bg-[#161618] text-muted transition-colors hover:border-[#504464] hover:bg-[#24202d] hover:text-white ${className}`}
        >
            <Icon name={name} size={17} />
            {children}
        </button>
    );
}
