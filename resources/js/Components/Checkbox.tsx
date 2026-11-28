import { InputHTMLAttributes } from 'react';

export default function Checkbox({ className = '', ...props }: InputHTMLAttributes<HTMLInputElement>) {
    return (
        <input
            {...props}
            type="checkbox"
            className={
                'h-4 w-4 rounded-sm border-[color:var(--app-border-strong)] bg-[color:var(--app-surface)] text-primary focus:ring-2 focus:ring-primary/30 focus:ring-offset-0 ' +
                className
            }
        />
    );
}
