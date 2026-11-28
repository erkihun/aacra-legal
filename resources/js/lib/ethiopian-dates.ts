import { gregorianToEthiopian } from '@/lib/calendar/ethiopianCalendar';

const ISO_DATE_PATTERN = /^\d{4}-\d{2}-\d{2}$/;

export const ETHIOPIAN_MONTHS_AM = ['', 'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታኅሣሥ', 'ጥር', 'የካቲት', 'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ'];
export const ETHIOPIAN_MONTHS_EN = ['', 'Meskerem', 'Tikimt', 'Hidar', 'Tahsas', 'Tir', 'Yekatit', 'Megabit', 'Miyazia', 'Ginbot', 'Sene', 'Hamle', 'Nehase', 'Pagume'];

function pad(value: string | number | undefined) {
    return String(value ?? '').padStart(2, '0');
}

/** The calendar date and clock time of an instant in the given time zone. */
function resolveDateParts(value: Date, timeZone: string) {
    const parts = new Intl.DateTimeFormat('en-CA', {
        timeZone,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        hourCycle: 'h23',
    }).formatToParts(value);
    const part = (type: string) => parts.find((item) => item.type === type)?.value;

    return {
        year: Number(part('year')),
        month: Number(part('month')),
        day: Number(part('day')),
        hour: pad(part('hour')),
        minute: pad(part('minute')),
    };
}

function applyGregorianPattern(parts: ReturnType<typeof resolveDateParts>, pattern: string) {
    return pattern
        .replaceAll('Y', String(parts.year))
        .replaceAll('m', pad(parts.month))
        .replaceAll('d', pad(parts.day))
        .replaceAll('H', parts.hour)
        .replaceAll('i', parts.minute);
}

/**
 * A bare "YYYY-MM-DD" is a calendar date and is kept as is (pinned to noon UTC so
 * no time zone moves it to another day); anything else is parsed as an instant.
 */
function normalizeDateValue(value: string) {
    if (ISO_DATE_PATTERN.test(value)) {
        const [year, month, day] = value.split('-').map((part) => Number(part));

        return { date: new Date(Date.UTC(year, month - 1, day, 12, 0, 0)), dateOnly: true };
    }

    const parsed = new Date(value.includes('T') || value.endsWith('Z') ? value : value.replace(' ', 'T'));

    return Number.isNaN(parsed.getTime()) ? null : { date: parsed, dateOnly: false };
}

/** Ethiopian government style: "ኅዳር 19 ቀን 2019 ዓ.ም." (English: "Hidar 19, 2019 E.C."). */
export function formatEthiopianDate(year: number, month: number, day: number, language: 'am' | 'en' = 'am') {
    const eth = gregorianToEthiopian(year, month, day);

    if (language === 'en') {
        return `${ETHIOPIAN_MONTHS_EN[eth.month]} ${eth.day}, ${eth.year} E.C.`;
    }

    return `${ETHIOPIAN_MONTHS_AM[eth.month]} ${eth.day} ቀን ${eth.year} ዓ.ም.`;
}

export function formatLocalizedDateValue(
    value: string | null | undefined,
    options: {
        locale: string;
        timeZone: string;
        gregorianPattern: string;
        includeTime?: boolean;
        fallback?: string;
    },
) {
    const fallback = options.fallback ?? '';

    if (!value) {
        return fallback;
    }

    const normalized = normalizeDateValue(value);

    if (!normalized) {
        return fallback || value;
    }

    const parts = normalized.dateOnly
        ? { year: normalized.date.getUTCFullYear(), month: normalized.date.getUTCMonth() + 1, day: normalized.date.getUTCDate(), hour: '00', minute: '00' }
        : resolveDateParts(normalized.date, options.timeZone);
    const showTime = options.includeTime && !normalized.dateOnly;

    if (options.locale === 'am') {
        const datePart = formatEthiopianDate(parts.year, parts.month, parts.day, 'am');

        return showTime ? `${datePart} ${parts.hour}:${parts.minute}` : datePart;
    }

    const pattern = showTime ? options.gregorianPattern : options.gregorianPattern.replace(/[\sT,]*H.*$/, '');

    return applyGregorianPattern(parts, pattern || 'Y-m-d');
}

export function formatDocumentDateValue(
    value: string | null | undefined,
    language: string | null | undefined,
    fallback = '',
) {
    return formatLocalizedDateValue(value, {
        locale: language === 'am' ? 'am' : 'en',
        timeZone: 'Africa/Addis_Ababa',
        gregorianPattern: 'Y-m-d',
        includeTime: false,
        fallback,
    });
}

/** Today's date in the given time zone as "YYYY-MM-DD". */
export function todayIso(timeZone = 'Africa/Addis_Ababa') {
    const parts = resolveDateParts(new Date(), timeZone);

    return `${parts.year}-${pad(parts.month)}-${pad(parts.day)}`;
}
