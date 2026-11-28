import {
    ethiopianMonthLength,
    ethiopianToGregorianIso,
    ethiopianToJdn,
    gregorianIsoToEthiopian,
    gregorianToJdn,
    normalizeGregorianIso,
} from '@/lib/calendar/ethiopianCalendar';
import { useDateFormatter } from '@/lib/dates';
import { ETHIOPIAN_MONTHS_AM, ETHIOPIAN_MONTHS_EN, todayIso } from '@/lib/ethiopian-dates';
import { useI18n } from '@/lib/i18n';
import { PageProps } from '@/types';
import { usePage } from '@inertiajs/react';
import { useEffect, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';

export type CalendarSystem = 'ethiopian' | 'gregorian';

type YMD = { year: number; month: number; day: number };

/*
 * One picker, two calendars. Amharic shows the Ethiopian calendar (13 months,
 * Pagume of 5 or 6 days) and English the Gregorian one. Whatever is shown, the
 * value in and out is always a Gregorian "YYYY-MM-DD" string, which is what the
 * server stores and validates.
 */
const CALENDARS = {
    ethiopian: {
        monthCount: 13,
        monthLength: (year: number, month: number) => ethiopianMonthLength(year, month),
        toIso: (year: number, month: number, day: number) => ethiopianToGregorianIso(year, month, day),
        fromIso: (iso: string): YMD | null => gregorianIsoToEthiopian(iso),
        jdn: (year: number, month: number, day: number) => ethiopianToJdn(year, month, day),
    },
    gregorian: {
        monthCount: 12,
        monthLength: (year: number, month: number) => new Date(Date.UTC(year, month, 0)).getUTCDate(),
        toIso: (year: number, month: number, day: number) =>
            normalizeGregorianIso(`${String(year).padStart(4, '0')}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`),
        fromIso: (iso: string): YMD | null => {
            const valid = normalizeGregorianIso(iso);
            if (!valid) return null;
            const [year, month, day] = valid.split('-').map(Number);
            return { year, month, day };
        },
        jdn: (year: number, month: number, day: number) => gregorianToJdn(year, month, day),
    },
} as const;

const GREGORIAN_MONTHS = {
    am: ['', 'ጃንዩወሪ', 'ፌብሩወሪ', 'ማርች', 'ኤፕሪል', 'ሜይ', 'ጁን', 'ጁላይ', 'ኦገስት', 'ሴፕቴምበር', 'ኦክቶበር', 'ኖቬምበር', 'ዲሴምበር'],
    en: ['', 'January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'],
};
/* Monday first, as on Ethiopian office calendars. */
const WEEKDAYS = {
    am: ['ሰኞ', 'ማክ', 'ረቡ', 'ሐሙ', 'ዓርብ', 'ቅዳ', 'እሁ'],
    en: ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'],
};

export function useCalendarSystem(): CalendarSystem {
    const { locale } = useI18n();

    return locale === 'am' ? 'ethiopian' : 'gregorian';
}

export type DatePickerProps = {
    value: string;
    onChange: (gregorianIso: string) => void;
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
    'aria-describedby'?: string;
};

export default function DatePicker({
    value,
    onChange,
    min,
    max,
    disabled = false,
    required = false,
    id,
    name,
    placeholder,
    className = '',
    invalid = false,
    onBlur,
    'aria-describedby': describedBy,
}: DatePickerProps) {
    const { t, locale } = useI18n();
    const { formatDate } = useDateFormatter();
    const timeZone = usePage<PageProps>().props.appMeta?.localization?.timezone ?? 'Africa/Addis_Ababa';
    const system = useCalendarSystem();
    const calendar = CALENDARS[system];
    const language = locale === 'am' ? 'am' : 'en';
    const monthNames = system === 'ethiopian' ? (language === 'am' ? ETHIOPIAN_MONTHS_AM : ETHIOPIAN_MONTHS_EN) : GREGORIAN_MONTHS[language];

    const isoValue = normalizeGregorianIso(value ?? '') ?? '';
    const selected = isoValue ? calendar.fromIso(isoValue) : null;
    const today = calendar.fromIso(todayIso(timeZone))!;
    const todayValue = todayIso(timeZone);

    const [open, setOpen] = useState(false);
    const [view, setView] = useState<{ year: number; month: number }>({ year: (selected ?? today).year, month: (selected ?? today).month });
    const [position, setPosition] = useState({ top: 0, left: 0 });
    const triggerRef = useRef<HTMLButtonElement>(null);
    const popupRef = useRef<HTMLDivElement>(null);

    // Follow the value (and the calendar, when the language changes) while closed.
    useEffect(() => {
        if (!open) {
            const anchor = selected ?? today;
            setView({ year: anchor.year, month: anchor.month });
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [isoValue, system, open]);

    useLayoutEffect(() => {
        if (!open) return;

        const place = () => {
            if (!triggerRef.current || !popupRef.current) return;
            const anchor = triggerRef.current.getBoundingClientRect();
            const popup = popupRef.current.getBoundingClientRect();
            const gutter = 8;
            const below = window.innerHeight - anchor.bottom - 4 - gutter;
            const above = anchor.top - 4 - gutter;
            const top = below < popup.height && above > below ? anchor.top - popup.height - 4 : anchor.bottom + 4;

            setPosition({
                top: Math.max(gutter, Math.min(top, window.innerHeight - popup.height - gutter)),
                left: Math.max(gutter, Math.min(anchor.left, window.innerWidth - popup.width - gutter)),
            });
        };

        place();
        window.addEventListener('resize', place);
        window.addEventListener('scroll', place, true);

        return () => {
            window.removeEventListener('resize', place);
            window.removeEventListener('scroll', place, true);
        };
    }, [open, view]);

    useEffect(() => {
        if (!open) return;

        const closeOnOutside = (event: MouseEvent) => {
            const target = event.target as Node;
            if (!triggerRef.current?.contains(target) && !popupRef.current?.contains(target)) {
                close();
            }
        };
        const closeOnEscape = (event: globalThis.KeyboardEvent) => {
            if (event.key === 'Escape') {
                event.stopPropagation();
                close(true);
            }
        };
        document.addEventListener('mousedown', closeOnOutside);
        document.addEventListener('keydown', closeOnEscape);

        // Keyboard users land on the chosen day, else today, else the first day.
        const focusTimer = window.setTimeout(() => {
            const popup = popupRef.current;
            const target = ['button[aria-pressed="true"]', 'button[aria-current="date"]:not(:disabled)', 'button[data-day]:not(:disabled)']
                .map((selector) => popup?.querySelector<HTMLButtonElement>(selector))
                .find(Boolean);
            target?.focus();
        }, 0);

        return () => {
            window.clearTimeout(focusTimer);
            document.removeEventListener('mousedown', closeOnOutside);
            document.removeEventListener('keydown', closeOnEscape);
        };
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [open]);

    const close = (returnFocus = false) => {
        setOpen(false);
        onBlur?.();
        if (returnFocus) triggerRef.current?.focus();
    };

    const outOfRange = (iso: string | null) => !iso || (!!min && iso < min) || (!!max && iso > max);

    const choose = (iso: string | null) => {
        if (outOfRange(iso)) return;
        onChange(iso!);
        close(true);
    };

    const shiftMonth = (step: number) => {
        setView(({ year, month }) => {
            let nextMonth = month + step;
            let nextYear = year;
            if (nextMonth < 1) {
                nextMonth = calendar.monthCount;
                nextYear -= 1;
            } else if (nextMonth > calendar.monthCount) {
                nextMonth = 1;
                nextYear += 1;
            }
            return { year: nextYear, month: nextMonth };
        });
    };

    const days = calendar.monthLength(view.year, view.month);
    // (JDN + 1) % 7 is 0 on Sunday; the grid starts on Monday.
    const leadingBlanks = (((calendar.jdn(view.year, view.month, 1) + 1) % 7) + 6) % 7;
    const years = useMemo(() => {
        const span: number[] = [];
        for (let year = today.year + 10; year >= today.year - 100; year--) span.push(year);
        if (!span.includes(view.year)) span.push(view.year);
        return span.sort((a, b) => b - a);
    }, [today.year, view.year]);

    const display = isoValue ? formatDate(isoValue) : '';
    const todayDisabled = outOfRange(todayValue);

    return (
        <div className="relative w-full">
            {name ? <input type="hidden" name={name} value={isoValue} /> : null}
            <button
                ref={triggerRef}
                type="button"
                id={id}
                disabled={disabled}
                aria-haspopup="dialog"
                aria-expanded={open}
                aria-required={required || undefined}
                aria-invalid={invalid || undefined}
                aria-describedby={describedBy}
                onClick={() => setOpen((current) => !current)}
                onKeyDown={(event) => {
                    if (event.key === 'ArrowDown' && !open) {
                        event.preventDefault();
                        setOpen(true);
                    }
                }}
                className={`input-ui flex items-center justify-between gap-2 text-left ${disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'} ${invalid ? 'border-red-500' : ''} ${className.replace('input-ui', '')}`}
            >
                <span className={`truncate ${display ? 'text-[color:var(--app-foreground)]' : 'text-[color:var(--app-muted-foreground)]'}`}>
                    {display || placeholder || t('calendar.select_date')}
                </span>
                <svg className="h-4 w-4 shrink-0 text-[color:var(--app-muted-foreground)]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 3.5v3M16 3.5v3M4.5 9.5h15M6 5.5h12A1.5 1.5 0 0 1 19.5 7v11a1.5 1.5 0 0 1-1.5 1.5H6A1.5 1.5 0 0 1 4.5 18V7A1.5 1.5 0 0 1 6 5.5Z" />
                </svg>
            </button>

            {open
                ? createPortal(
                      <div
                          ref={popupRef}
                          role="dialog"
                          aria-label={t('calendar.select_date')}
                          lang={locale}
                          className="fixed z-[1000] w-[18.5rem] max-w-[calc(100vw-16px)] overflow-hidden rounded-panel border border-[color:var(--app-border)] bg-[color:var(--app-surface)] text-[color:var(--app-foreground)] shadow-lg"
                          style={position}
                      >
                          <div className="flex items-center gap-1 border-b border-[color:var(--app-border)] px-2 py-2">
                              <button type="button" onClick={() => shiftMonth(-1)} aria-label={t('calendar.previous_month')} className="grid h-8 w-8 place-items-center rounded-md hover:bg-[color:var(--app-surface-muted)]">
                                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" /></svg>
                              </button>
                              <select
                                  aria-label={t('calendar.month')}
                                  value={view.month}
                                  onChange={(event) => setView((current) => ({ ...current, month: Number(event.target.value) }))}
                                  className="h-8 min-w-0 flex-1 rounded-md border border-[color:var(--app-border)] bg-[color:var(--app-surface)] px-2 text-sm font-medium"
                              >
                                  {monthNames.slice(1).map((label, index) => (
                                      <option key={label} value={index + 1}>
                                          {label}
                                      </option>
                                  ))}
                              </select>
                              <select
                                  aria-label={t('calendar.year')}
                                  value={view.year}
                                  onChange={(event) => setView((current) => ({ ...current, year: Number(event.target.value) }))}
                                  className="h-8 w-[5.5rem] rounded-md border border-[color:var(--app-border)] bg-[color:var(--app-surface)] px-2 text-sm font-medium tabular-nums"
                              >
                                  {years.map((year) => (
                                      <option key={year} value={year}>
                                          {year}
                                      </option>
                                  ))}
                              </select>
                              <button type="button" onClick={() => shiftMonth(1)} aria-label={t('calendar.next_month')} className="grid h-8 w-8 place-items-center rounded-md hover:bg-[color:var(--app-surface-muted)]">
                                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2} aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
                              </button>
                          </div>

                          <div className="grid grid-cols-7 px-2 pt-2" aria-hidden="true">
                              {WEEKDAYS[language].map((weekday) => (
                                  <div key={weekday} className="py-1 text-center text-[11px] font-medium text-[color:var(--app-muted-foreground)]">
                                      {weekday}
                                  </div>
                              ))}
                          </div>

                          <div className="grid grid-cols-7 gap-0.5 px-2 pb-2">
                              {Array.from({ length: leadingBlanks }).map((_, index) => (
                                  <div key={`blank-${index}`} />
                              ))}
                              {Array.from({ length: days }).map((_, index) => {
                                  const day = index + 1;
                                  const iso = calendar.toIso(view.year, view.month, day);
                                  const isSelected = iso !== null && iso === isoValue;
                                  const isToday = iso === todayValue;
                                  const blocked = outOfRange(iso);

                                  return (
                                      <button
                                          key={day}
                                          data-day={day}
                                          type="button"
                                          disabled={blocked}
                                          onClick={() => choose(iso)}
                                          aria-pressed={isSelected}
                                          aria-current={isToday ? 'date' : undefined}
                                          className={`h-9 rounded-md text-sm tabular-nums transition-colors ${
                                              isSelected
                                                  ? 'bg-primary font-semibold text-[color:var(--color-on-primary)]'
                                                  : isToday
                                                    ? 'font-semibold text-primary ring-1 ring-inset ring-primary/60 hover:bg-primary/10'
                                                    : blocked
                                                      ? 'cursor-not-allowed text-[color:var(--app-muted-foreground)] opacity-40'
                                                      : 'hover:bg-[color:var(--app-surface-muted)]'
                                          }`}
                                      >
                                          {day}
                                      </button>
                                  );
                              })}
                          </div>

                          <div className="flex items-center justify-between border-t border-[color:var(--app-border)] px-3 py-2">
                              <button type="button" disabled={todayDisabled} onClick={() => choose(todayValue)} className="text-xs font-semibold text-primary hover:underline disabled:opacity-40 disabled:hover:no-underline">
                                  {t('calendar.today')}
                              </button>
                              {isoValue && !required ? (
                                  <button
                                      type="button"
                                      onClick={() => {
                                          onChange('');
                                          close(true);
                                      }}
                                      className="text-xs text-[color:var(--app-muted-foreground)] hover:underline"
                                  >
                                      {t('calendar.clear')}
                                  </button>
                              ) : null}
                          </div>
                      </div>,
                      document.body,
                  )
                : null}
        </div>
    );
}

/** Date and time together, for "YYYY-MM-DDTHH:mm" values (the datetime-local format). */
export function DateTimePicker({
    value,
    onChange,
    disabled,
    id,
    invalid,
}: {
    value: string;
    onChange: (value: string) => void;
    disabled?: boolean;
    id?: string;
    invalid?: boolean;
}) {
    const { t } = useI18n();
    const [datePart = '', timePart = ''] = (value ?? '').split('T');
    const time = timePart.slice(0, 5);

    return (
        <div className="grid grid-cols-[minmax(0,1fr),7.5rem] gap-2">
            <DatePicker
                id={id}
                value={datePart}
                disabled={disabled}
                invalid={invalid}
                onChange={(nextDate) => onChange(nextDate ? `${nextDate}T${time || '09:00'}` : '')}
            />
            <input
                type="time"
                aria-label={t('calendar.time')}
                value={time}
                disabled={disabled || !datePart}
                onChange={(event) => onChange(datePart ? `${datePart}T${event.target.value || '00:00'}` : '')}
                className={`input-ui tabular-nums ${invalid ? 'border-red-500' : ''}`}
            />
        </div>
    );
}
