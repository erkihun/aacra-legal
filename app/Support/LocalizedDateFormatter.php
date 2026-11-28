<?php

declare(strict_types=1);

namespace App\Support;

use Carbon\CarbonImmutable;
use DateTimeInterface;
use Throwable;

class LocalizedDateFormatter
{
    public function formatDate(
        DateTimeInterface|string|null $value,
        ?string $locale = null,
        ?string $timezone = null,
        string $fallback = '',
    ): string {
        return $this->format($value, $locale, $timezone, false, $fallback);
    }

    public function formatDateTime(
        DateTimeInterface|string|null $value,
        ?string $locale = null,
        ?string $timezone = null,
        string $fallback = '',
    ): string {
        return $this->format($value, $locale, $timezone, true, $fallback);
    }

    private function format(
        DateTimeInterface|string|null $value,
        ?string $locale,
        ?string $timezone,
        bool $includeTime,
        string $fallback,
    ): string {
        if ($value === null || $value === '') {
            return $fallback;
        }

        $resolvedLocale = $locale ?: app()->getLocale();
        $resolvedTimezone = $timezone ?: (string) config('app.timezone', 'Africa/Addis_Ababa');
        $dateTime = $this->normalizeValue($value, $resolvedTimezone, $includeTime);

        if ($dateTime === null) {
            return is_string($value) && $fallback === '' ? $value : $fallback;
        }

        if ($resolvedLocale === 'am') {
            return $this->formatEthiopic($dateTime, $resolvedTimezone, $includeTime, $fallback);
        }

        return $includeTime
            ? $dateTime->setTimezone($resolvedTimezone)->format('Y-m-d H:i')
            : $dateTime->setTimezone($resolvedTimezone)->format('Y-m-d');
    }

    private function normalizeValue(
        DateTimeInterface|string $value,
        string $timezone,
        bool $includeTime,
    ): ?CarbonImmutable {
        try {
            if ($value instanceof DateTimeInterface) {
                return CarbonImmutable::instance($value)->setTimezone($timezone);
            }

            if (preg_match('/^\d{4}-\d{2}-\d{2}$/', $value) === 1) {
                return CarbonImmutable::createFromFormat('Y-m-d H:i:s', "{$value} 12:00:00", $timezone);
            }

            $parsed = CarbonImmutable::parse($value);

            return $includeTime
                ? $parsed->setTimezone($timezone)
                : $parsed->setTimezone($timezone);
        } catch (Throwable) {
            return null;
        }
    }

    public const ETHIOPIAN_MONTHS = [
        1 => 'መስከረም', 'ጥቅምት', 'ኅዳር', 'ታኅሣሥ', 'ጥር', 'የካቲት',
        'መጋቢት', 'ሚያዝያ', 'ግንቦት', 'ሰኔ', 'ሐምሌ', 'ነሐሴ', 'ጳጉሜ',
    ];

    /**
     * Ethiopian government style, "ኅዳር 19 ቀን 2019 ዓ.ም.", with "HH:mm" after it when
     * a time is asked for. The conversion matches the date picker on screen.
     */
    private function formatEthiopic(
        CarbonImmutable $value,
        string $timezone,
        bool $includeTime,
        string $fallback,
    ): string {
        $local = $value->setTimezone($timezone);
        [$year, $month, $day] = self::gregorianToEthiopian((int) $local->format('Y'), (int) $local->format('n'), (int) $local->format('j'));

        $date = sprintf('%s %d ቀን %d ዓ.ም.', self::ETHIOPIAN_MONTHS[$month] ?? '', $day, $year);

        return $includeTime ? $date.' '.$local->format('H:i') : $date;
    }

    /**
     * Ethiopian (Amete Mihret) to Gregorian through the Julian Day Number.
     *
     * @return array{0: int, 1: int, 2: int} year, month, day
     */
    public static function ethiopianToGregorian(int $year, int $month, int $day): array
    {
        $jdn = 1724221 + 365 * ($year - 1) + intdiv($year, 4) + 30 * ($month - 1) + ($day - 1);

        $a = $jdn + 32044;
        $b = intdiv(4 * $a + 3, 146097);
        $c = $a - intdiv(146097 * $b, 4);
        $d = intdiv(4 * $c + 3, 1461);
        $e = $c - intdiv(1461 * $d, 4);
        $m = intdiv(5 * $e + 2, 153);

        return [
            100 * $b + $d - 4800 + intdiv($m, 10),
            $m + 3 - 12 * intdiv($m, 10),
            $e - intdiv(153 * $m + 2, 5) + 1,
        ];
    }

    /**
     * Gregorian to Ethiopian (Amete Mihret) through the Julian Day Number.
     *
     * @return array{0: int, 1: int, 2: int} year, month (1-13), day
     */
    public static function gregorianToEthiopian(int $year, int $month, int $day): array
    {
        $a = intdiv(14 - $month, 12);
        $y = $year + 4800 - $a;
        $m = $month + 12 * $a - 3;
        $jdn = $day + intdiv(153 * $m + 2, 5) + 365 * $y + intdiv($y, 4) - intdiv($y, 100) + intdiv($y, 400) - 32045;

        $days = $jdn - (1724221 - 365);
        $r = (($days % 1461) + 1461) % 1461;
        $n = ($r % 365) + 365 * intdiv($r, 1460);

        return [
            4 * (int) floor($days / 1461) + intdiv($r, 365) - intdiv($r, 1460),
            intdiv($n, 30) + 1,
            ($n % 30) + 1,
        ];
    }
}
