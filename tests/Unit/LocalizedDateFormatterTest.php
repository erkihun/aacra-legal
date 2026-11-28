<?php

declare(strict_types=1);

use App\Support\LocalizedDateFormatter;
use Tests\TestCase;

uses(TestCase::class);

it('formats ethiopic dates for amharic locale', function (): void {
    $formatted = app(LocalizedDateFormatter::class)->formatDate('2026-05-08', 'am', 'Africa/Addis_Ababa');

    expect($formatted)
        ->toContain('2018')
        ->not->toBe('2026-05-08');
});

it('writes amharic dates in ethiopian government style', function (string $gregorian, string $ethiopian): void {
    expect(app(LocalizedDateFormatter::class)->formatDate($gregorian, 'am', 'Africa/Addis_Ababa'))->toBe($ethiopian);
})->with([
    'new year' => ['2026-09-11', 'መስከረም 1 ቀን 2019 ዓ.ም.'],
    'last day of pagume' => ['2026-09-10', 'ጳጉሜ 5 ቀን 2018 ዓ.ም.'],
    'pagume 6 in a leap year' => ['2027-09-11', 'ጳጉሜ 6 ቀን 2019 ዓ.ም.'],
    'new year after a leap year' => ['2027-09-12', 'መስከረም 1 ቀን 2020 ዓ.ም.'],
    'genna' => ['2026-01-07', 'ታኅሣሥ 29 ቀን 2018 ዓ.ም.'],
    'hidar' => ['2026-11-28', 'ኅዳር 19 ቀን 2019 ዓ.ም.'],
]);

it('converts a utc instant to the local day before taking its ethiopian date', function (): void {
    expect(app(LocalizedDateFormatter::class)->formatDateTime('2026-11-27T22:30:00Z', 'am', 'Africa/Addis_Ababa'))
        ->toBe('ኅዳር 19 ቀን 2019 ዓ.ም. 01:30');
});

it('preserves gregorian dates for english locale', function (): void {
    $formatted = app(LocalizedDateFormatter::class)->formatDate('2026-05-08', 'en', 'Africa/Addis_Ababa');

    expect($formatted)->toBe('2026-05-08');
});

it('returns the provided fallback for null or invalid values', function (): void {
    $formatter = app(LocalizedDateFormatter::class);

    expect($formatter->formatDate(null, 'am', 'Africa/Addis_Ababa', '-'))->toBe('-')
        ->and($formatter->formatDate('not-a-date', 'am', 'Africa/Addis_Ababa', '-'))->toBe('-');
});
