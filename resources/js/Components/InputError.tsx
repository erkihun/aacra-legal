import { HTMLAttributes } from 'react';

export default function InputError({ message, className = '', ...props }: HTMLAttributes<HTMLParagraphElement> & { message?: string }) {
    return message ? (
        <p {...props} role="alert" className={'text-xs font-medium text-red-600 dark:text-red-400 ' + className}>
            {message}
        </p>
    ) : null;
}
