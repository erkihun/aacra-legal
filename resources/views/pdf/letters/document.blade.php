<!DOCTYPE html>
<html lang="{{ $documentLanguage }}">
<head>
    <meta charset="utf-8">
    <title>{{ $documentTitle }}</title>
    <style>
        {!! $embeddedFontCss !!}

        @page {
            size: A4 {{ $orientation }};
            margin: {{ $pageTopMarginMm }}mm {{ $rightMarginMm }}mm {{ $pageBottomMarginMm }}mm {{ $leftMarginMm }}mm;
        }

        body {
            font-family: {{ $usesNyalaTypography ? "'Nyala', serif" : "'DejaVu Sans', sans-serif" }};
            font-size: {{ $bodyFontSizePx }}px;
            line-height: {{ $bodyLineHeight }};
            word-spacing: {{ $bodyWordSpacingEm }}em;
            letter-spacing: {{ $bodyLetterSpacingEm }}em;
            color: #0f172a;
            margin: 0;
            padding: 0;
            -dompdf-font-family: {{ $usesNyalaTypography ? "'Nyala'" : "'DejaVu Sans'" }};
        }

        header {
            position: fixed;
            top: -{{ $pageTopMarginMm }}mm;
            left: 0;
            right: 0;
            height: {{ $headerSlotHeightMm }}mm;
        }

        header .header-inner {
            box-sizing: border-box;
            height: 100%;
            padding-top: {{ $headerTopMarginMm }}mm;
            padding-bottom: {{ $headerBottomSpacingMm }}mm;
        }

        header img {
            display: block;
            width: {{ $headerImageSize['width'] }}mm;
            height: {{ $headerImageSize['height'] }}mm;
            margin-left: {{ $headerImageSize['left'] }}mm;
        }

        footer {
            position: fixed;
            bottom: -{{ $pageBottomMarginMm }}mm;
            left: -{{ $leftMarginMm }}mm;
            right: -{{ $rightMarginMm }}mm;
            height: {{ $footerSlotHeightMm }}mm;
        }

        footer .footer-inner {
            box-sizing: border-box;
            height: 100%;
            padding-top: {{ $footerTopSpacingMm }}mm;
            padding-right: {{ $footerRightMarginMm }}mm;
            padding-bottom: {{ $footerBottomMarginMm }}mm;
            padding-left: {{ $footerLeftMarginMm }}mm;
        }

        footer img {
            display: block;
            width: {{ $footerImageSize['width'] }}mm;
            height: {{ $footerImageSize['height'] }}mm;
            margin-top: {{ $footerHeightMm - $footerImageSize['height'] }}mm;
            margin-left: {{ $footerImageSize['left'] }}mm;
        }

        .reference-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 24px;
        }

        .reference-table td {
            vertical-align: top;
            font-size: 12px;
        }

        .reference-table td:last-child {
            text-align: right;
        }

        .meta-label {
            margin: 0;
            font-weight: 700;
            color: #0f172a;
        }

        .recipient-block,
        .subject-block,
        .salutation-block,
        .body-block,
        .closing-block,
        .signature-block,
        .cc-block,
        .enclosure-block {
            margin-bottom: 18px;
        }

        .subject-block {
            text-align: center;
        }

        .subject-block .subject-value {
            margin: 0;
            font-size: 14px;
            font-weight: 700;
            color: #020617;
            text-decoration: underline;
        }

        .body-block p,
        .closing-block p,
        .signature-note p,
        .enclosure-block p {
            margin: 0 0 12px;
        }

        .body-block ul,
        .body-block ol,
        .cc-block ul,
        .enclosure-block ul,
        .signature-note ul {
            margin-top: 0;
        }

        .signature-block {
            margin-top: 24px;
            page-break-inside: avoid;
        }

        .signature-box {
            width: 240px;
            margin-left: auto;
            text-align: right;
        }

        .signature-image {
            display: block;
            max-width: 140px;
            max-height: 88px;
            margin: 0 0 12px auto;
        }

        .signer-name {
            margin: 0;
            font-weight: 700;
            color: #020617;
        }

        .signer-title {
            margin: 4px 0 0;
            color: #334155;
        }

        .signature-note {
            margin-top: 12px;
        }

        .section-label {
            margin: 0 0 6px;
            font-size: 12px;
            font-weight: 700;
            letter-spacing: {{ $usesNyalaTypography ? 0.04 : 0.04 }}em;
            text-transform: none;
            color: #0f172a;
        }

        .cc-list {
            margin: 0;
            padding-left: 20px;
            line-height: 1.25;
        }

        .cc-list li {
            margin-bottom: 2px;
        }

        .recipient-list {
            margin: 0;
            padding-left: 20px;
            line-height: 1.25;
        }

        .recipient-list li {
            margin-bottom: 2px;
        }

        body.pdf-nyala .meta-label,
        body.pdf-nyala .section-label {
            font-family: 'Nyala', serif;
        }

        body.pdf-nyala .meta-value,
        body.pdf-nyala .recipient-block,
        body.pdf-nyala .salutation-block,
        body.pdf-nyala .body-block,
        body.pdf-nyala .closing-block,
        body.pdf-nyala .signature-note,
        body.pdf-nyala .signer-name,
        body.pdf-nyala .signer-title,
        body.pdf-nyala .cc-list,
        body.pdf-nyala .enclosure-block {
            font-family: 'Nyala', serif;
            line-height: {{ $bodyLineHeight }};
        }
    </style>
</head>
<body class="{{ $pdfBodyClass }}">
@if ($headerImage)
    <header>
        <div class="header-inner">
            <img src="{{ $headerImage }}" alt="">
        </div>
    </header>
@endif

@if ($footerImage)
    <footer>
        <div class="footer-inner">
            <img src="{{ $footerImage }}" alt="">
        </div>
    </footer>
@endif

<main>
    <table class="reference-table">
        <tr>
            <td>
                <p class="meta-label">{{ $referenceLabel }}: {{ $referenceNumber ?: '-' }}</p>
            </td>
            <td>
                <p class="meta-label">{{ $dateLabel }}: {{ $letterDate ?: '-' }}</p>
            </td>
        </tr>
    </table>

    @if ($recipientItems !== [])
        <section class="recipient-block">
            <ul class="recipient-list">
                @foreach ($recipientItems as $recipientItem)
                    <li>{{ $recipientItem }}</li>
                @endforeach
            </ul>
        </section>
    @elseif ($recipientBlock !== '')
        <section class="recipient-block">
            {!! nl2br(e($recipientBlock)) !!}
        </section>
    @endif

    @if (filled($subject))
        <section class="subject-block">
            <p class="subject-value">{{ $subject }}</p>
        </section>
    @endif

    @if ($salutationHtml)
        <section class="salutation-block">{!! $salutationHtml !!}</section>
    @endif

    <section class="body-block">{!! $bodyHtml !!}</section>

    @if ($closingHtml)
        <section class="closing-block">{!! $closingHtml !!}</section>
    @endif

    @if ($signatureImage || filled($signerName) || filled($signerTitle) || $signatureBlockHtml)
        <section class="signature-block">
            <div class="signature-box">
                @if ($signatureImage)
                    <img class="signature-image" src="{{ $signatureImage }}" alt="">
                @endif

                @if (filled($signerName))
                    <p class="signer-name">{{ $signerName }}</p>
                @endif

                @if (filled($signerTitle))
                    <p class="signer-title">{{ $signerTitle }}</p>
                @endif

                @if ($signatureBlockHtml)
                    <div class="signature-note">{!! $signatureBlockHtml !!}</div>
                @endif
            </div>
        </section>
    @endif

    @if ($ccItems !== [])
        <section class="cc-block">
            <p class="section-label">{{ $ccLabel }}</p>
            <ul class="cc-list">
                @foreach ($ccItems as $ccItem)
                    <li>{{ $ccItem }}</li>
                @endforeach
            </ul>
        </section>
    @endif

    @if ($enclosureHtml)
        <section class="enclosure-block">
            <p class="section-label">{{ $enclosureLabel }}</p>
            {!! $enclosureHtml !!}
        </section>
    @endif
</main>
</body>
</html>
