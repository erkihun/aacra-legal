<?php

declare(strict_types=1);

return [
    'feed' => [
        'types' => [
            'general' => 'አጠቃላይ ማሳወቂያ',
            'advisory_assigned' => 'የሕግ ምክር ጥያቄ ምደባ',
            'advisory_overdue' => 'የጊዜ ገደቡ ያለፈ የሕግ ምክር ጥያቄ',
            'case_assigned' => 'የፍርድ ቤት ጉዳይ ምደባ',
            'case_upcoming_hearing' => 'ቀጣይ የችሎት ቀጠሮ',
            'case_appeal_deadline' => 'የይግባኝ ማቅረቢያ ጊዜ ገደብ',
        ],
        'titles' => [
            'advisory_assigned' => 'የሕግ ምክር ጥያቄ ተመድቧል',
            'advisory_overdue' => 'የሕግ ምክር ጥያቄው የጊዜ ገደብ አልፏል',
            'case_assigned' => 'የፍርድ ቤት ጉዳይ ተመድቧል',
            'case_upcoming_hearing' => 'የቀጣይ ችሎት ቀጠሮ ማሳወቂያ',
            'case_appeal_deadline' => 'የይግባኝ ማቅረቢያ ጊዜ ገደብ ማሳወቂያ',
        ],
        'messages' => [
            'advisory_assigned' => ':assigned_by ":subject" የሚል የሕግ ምክር ጥያቄ ለእርስዎ መድቧል።',
            'advisory_overdue' => '":subject" የሚለው የሕግ ምክር ጥያቄ የጊዜ ገደቡ አልፏል። የማብቂያ ቀን፦ :due_date',
            'case_assigned' => ':assigned_by የፍርድ ቤት ጉዳዩን ለእርስዎ መድቧል።',
            'case_upcoming_hearing' => 'ለዚህ ጉዳይ ቀጣይ የችሎት ቀጠሮ ተይዟል። የችሎቱ ቀን፦ :next_hearing_date',
            'case_appeal_deadline' => 'የይግባኝ ማቅረቢያ ጊዜ ገደብ በቅርቡ ያበቃል። የማብቂያ ቀን፦ :appeal_deadline',
        ],
    ],
];
