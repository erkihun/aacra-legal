import DatePicker from '@/Components/Calendar/DatePicker';

type LocalizedDateInputProps = {
    value: string;
    onChange: (value: string) => void;
    min?: string;
    max?: string;
    disabled?: boolean;
    required?: boolean;
    id?: string;
    name?: string;
    placeholder?: string;
    className?: string;
    invalid?: boolean;
    onBlur?: () => void;
    /** Kept for older callers; the picker shows the date in the active calendar itself. */
    previewClassName?: string;
};

/**
 * The app's date field: the Ethiopian calendar in Amharic, the Gregorian one in
 * English. Values in and out are always Gregorian "YYYY-MM-DD".
 */
export default function LocalizedDateInput({ previewClassName: _previewClassName, ...props }: LocalizedDateInputProps) {
    return <DatePicker {...props} />;
}
