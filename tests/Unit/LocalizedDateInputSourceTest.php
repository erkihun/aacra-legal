<?php

declare(strict_types=1);

it('renders every date field through the shared two-calendar picker', function (): void {
    $root = dirname(__DIR__, 2).'/resources/js';
    $input = file_get_contents($root.'/Components/Ui/LocalizedDateInput.tsx');
    $picker = file_get_contents($root.'/Components/Calendar/DatePicker.tsx');

    expect($input)
        ->toBeString()
        ->toContain("import DatePicker from '@/Components/Calendar/DatePicker';");

    expect($picker)
        ->toBeString()
        ->toContain("locale === 'am' ? 'ethiopian' : 'gregorian'")
        ->toContain('ethiopianToGregorianIso')
        ->toContain('monthCount: 13');
});

it('leaves no raw browser date inputs in the pages', function (): void {
    $pages = new RecursiveIteratorIterator(new RecursiveDirectoryIterator(dirname(__DIR__, 2).'/resources/js/Pages'));

    foreach ($pages as $file) {
        if ($file->getExtension() !== 'tsx') {
            continue;
        }

        expect(preg_match('/<input\b[^>]*type="(date|datetime-local)"/s', (string) file_get_contents($file->getPathname())))
            ->toBe(0, $file->getFilename().' still has a raw browser date input');
    }
});
