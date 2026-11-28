import FieldRow, { ChoiceChips, Switch } from '@/Components/Settings/FieldRow';
import { cn } from '@/lib/cn';
import { useId } from 'react';

/*
 * Form-bound settings rows, after EUISIS SettingField: each one renders a
 * FieldRow with the control for its type, reads its value from an Inertia
 * form and writes edits back with setData.
 */

type Form = {
    data: Record<string, any>;
    errors: Record<string, string | undefined>;
    processing: boolean;
    setData: (key: string, value: any) => void;
};

type Common = {
    form: Form;
    name: string;
    label: string;
    description?: string | null;
    required?: boolean;
};

function useIds(error?: string) {
    const id = useId();
    return { id, labelId: `${id}-label`, errorId: error ? `${id}-error` : undefined };
}

/** A single-line text, email, URL or phone setting. */
export function TextSetting({ form, name, label, description, required, type = 'text', placeholder }: Common & { type?: string; placeholder?: string }) {
    const error = form.errors[name];
    const { id, errorId } = useIds(error);
    return (
        <FieldRow htmlFor={id} label={label} description={description} required={required} error={error} errorId={errorId}>
            <input
                id={id}
                type={type}
                inputMode={type === 'tel' ? 'tel' : undefined}
                placeholder={placeholder}
                value={form.data[name] ?? ''}
                disabled={form.processing}
                aria-describedby={errorId}
                aria-invalid={Boolean(error)}
                onChange={(event) => form.setData(name, event.target.value)}
                className="input-ui"
            />
        </FieldRow>
    );
}

/** A whole-number setting, kept as typed text as the form stores it. */
export function NumberSetting({ form, name, label, description, required, min, max }: Common & { min?: number; max?: number }) {
    const error = form.errors[name];
    const { id, errorId } = useIds(error);
    return (
        <FieldRow htmlFor={id} label={label} description={description} required={required} error={error} errorId={errorId}>
            <input
                id={id}
                type="number"
                inputMode="numeric"
                min={min}
                max={max}
                value={form.data[name] ?? ''}
                disabled={form.processing}
                aria-describedby={errorId}
                aria-invalid={Boolean(error)}
                onChange={(event) => form.setData(name, event.target.value)}
                className="input-ui max-w-48 tabular-nums"
            />
        </FieldRow>
    );
}

/** A multi-line text setting. */
export function TextareaSetting({ form, name, label, description, required, rows = 3, mono = false }: Common & { rows?: number; mono?: boolean }) {
    const error = form.errors[name];
    const { id, errorId } = useIds(error);
    return (
        <FieldRow htmlFor={id} label={label} description={description} required={required} error={error} errorId={errorId}>
            <textarea
                id={id}
                rows={rows}
                value={form.data[name] ?? ''}
                disabled={form.processing}
                aria-describedby={errorId}
                aria-invalid={Boolean(error)}
                onChange={(event) => form.setData(name, event.target.value)}
                className={cn('textarea-ui', mono && 'font-mono text-xs')}
            />
        </FieldRow>
    );
}

/** A choice from a fixed list. */
export function SelectSetting({ form, name, label, description, required, options }: Common & { options: Array<{ value: string; label: string }> }) {
    const error = form.errors[name];
    const { id, errorId } = useIds(error);
    return (
        <FieldRow htmlFor={id} label={label} description={description} required={required} error={error} errorId={errorId}>
            <select
                id={id}
                value={form.data[name] ?? ''}
                disabled={form.processing}
                aria-describedby={errorId}
                aria-invalid={Boolean(error)}
                onChange={(event) => form.setData(name, event.target.value)}
                className="select-ui"
            >
                {options.map((option) => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                ))}
            </select>
        </FieldRow>
    );
}

/** An on/off setting: label on the left, switch on the right. */
export function SwitchSetting({ form, name, label, description, compact }: Common & { compact?: boolean }) {
    const error = form.errors[name];
    const { id, labelId, errorId } = useIds(error);
    return (
        <FieldRow inline compact={compact} labelId={labelId} label={label} description={description} error={error} errorId={errorId}>
            <Switch
                id={id}
                checked={Boolean(form.data[name])}
                disabled={form.processing}
                labelledBy={labelId}
                describedBy={errorId}
                onChange={(checked) => form.setData(name, checked)}
            />
        </FieldRow>
    );
}

/** Several values from known options, shown as chips. */
export function ChipsSetting({ form, name, label, description, required, options }: Common & { options: Array<{ value: string; label: string }> }) {
    const error = form.errors[name];
    const { labelId, errorId } = useIds(error);
    const value = Array.isArray(form.data[name]) ? (form.data[name] as string[]) : [];
    return (
        <FieldRow labelId={labelId} label={label} description={description} required={required} error={error} errorId={errorId}>
            <ChoiceChips
                options={options}
                value={value}
                disabled={form.processing}
                labelledBy={labelId}
                describedBy={errorId}
                onChange={(next) => form.setData(name, next)}
            />
        </FieldRow>
    );
}
