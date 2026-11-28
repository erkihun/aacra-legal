# ACLCMS Amharic style guide

The Amharic interface follows the written usage of Ethiopian federal and city government
institutions (the style of Federal Negarit Gazeta proclamations, ministry and court documents,
and government service portals). Every string in `lang/am.json`, `lang/am/*.php`, seed data and
permission descriptions follows these rules.

## 1. Spelling (ፊደል)

Use the traditional (etymological) spellings that government documents use, never the
simplified forms:

| Use | Not | Meaning |
|---|---|---|
| ሕግ, የሕግ, ሕጋዊ | ህግ, የህግ, ህጋዊ | law, legal |
| ሥራ, የሥራ, ሥራ አስኪያጅ | ስራ, የስራ | work |
| ሠራተኛ | ሰራተኛ | employee |
| ሥርዓት | ስርዓት | system |
| ኃላፊ, ኃላፊነት | ሃላፊ, ሀላፊነት | head, responsibility |
| ፈቃድ | ፍቃድ | permission, licence |
| ጽሕፈት ቤት | ፅህፈት ቤት, ጽህፈት ቤት | office |
| ጽሑፍ | ፅሁፍ, ጽሁፍ | text, writing |
| ሥልጣን | ስልጣን | authority |
| ሥልጠና | ስልጠና | training |
| ሰነድ | — | document |
| ፍትሕ, ፍትሐ ብሔር | ፍትህ, ፍትሃ ብሄር | justice, civil |
| ሂደት | ሒደት | process |
| ማኅበር, ማኅበራዊ | ማህበር | association, social |
| ዐቃቤ ሕግ | አቃቤ ህግ | public prosecutor |
| ኢሜይል | ኢሜል | email |

## 2. Punctuation (ሥርዐተ ነጥብ)

- Full stop: `።` (never `.` or `::` at the end of an Amharic sentence).
- Comma: `፣`. Semicolon: `፤`. Colon / list lead-in: `፦` (or `:` inside times).
- Question mark: `?` is acceptable.
- No space before `።` `፣` `፤`. One space after.
- Abbreviations use `.` as in government writing: `ቁ.` (number), `ዓ.ም.` (Ethiopian calendar year).
- Keep every placeholder exactly as in English: `:name`, `:count`, `{count}`, `%s`, HTML tags.

## 3. Tone and grammatical form

The system addresses the user formally, in the respectful (polite plural) form, as government
services do.

| Kind of text | Form | Example |
|---|---|---|
| Buttons and actions | Polite imperative | ያስቀምጡ, ይሰርዙ, ያስገቡ, ይመልከቱ, ያስተካክሉ, ይላኩ, ይፈልጉ, ይግቡ, ይውጡ, ይመዝገቡ, ይመድቡ, ያጽድቁ, ውድቅ ያድርጉ, ይሰርዙ (cancel: ይቅር) |
| Page titles, menu items, column headers, field labels | Noun phrase | የሕግ ምክር ጥያቄዎች, የተጠቃሚዎች አስተዳደር, ሁኔታ, የተመዘገበበት ቀን |
| Instructions and help text | Polite form, full sentence with `።` | የጥያቄውን ዝርዝር ያስገቡ። |
| Success messages | Past passive, full sentence | ጥያቄው በተሳካ ሁኔታ ተመዝግቧል። |
| Errors and validation | Clear and polite | ይህ መስክ መሞላት አለበት። |
| Empty states | Statement | ምንም የተመዘገበ ጉዳይ የለም። |
| Confirmations | Polite question | ይህን መዝገብ መሰረዝ ይፈልጋሉ? |

Never use the familiar singular (ፈልግ, ተመልከት, እይ, አስቀምጥ, ሰርዝ, አስገባ, ግባ, ውጣ) and never
mix forms within one screen.

## 4. Glossary (ቃላት)

### Institution and people

| English | Amharic |
|---|---|
| Legal Department | የሕግ ጉዳዮች ዳይሬክቶሬት (formal name); የሕግ ሥራ ክፍል (in running text) |
| Legal Department Management System | የሕግ ሥራ ክፍል አስተዳደር ሥርዓት |
| organization / institution | ተቋም |
| department (organizational unit) | የሥራ ክፍል |
| directorate | ዳይሬክቶሬት |
| branch | ቅርንጫፍ |
| team | ቡድን |
| director | ዳይሬክተር |
| legal director | የሕግ ጉዳዮች ዳይሬክተር |
| team leader | የቡድን መሪ |
| legal expert | የሕግ ባለሙያ |
| expert | ባለሙያ |
| officer | ኦፊሰር / ባለሙያ (by context) |
| administrator / system administrator | የሥርዓት አስተዳዳሪ |
| super admin | ዋና የሥርዓት አስተዳዳሪ |
| auditor | ኦዲተር |
| requester | ጠያቂ |
| applicant | አመልካች |
| complainant | ቅሬታ አቅራቢ |
| user | ተጠቃሚ |
| employee | ሠራተኛ |

### Legal work

| English | Amharic |
|---|---|
| legal advice / advisory | የሕግ ምክር |
| advisory request | የሕግ ምክር ጥያቄ |
| advisory response / legal opinion | የሕግ ምክር ምላሽ / የሕግ አስተያየት |
| court case | የፍርድ ቤት ጉዳይ |
| case file / case record | መዝገብ |
| case number | የመዝገብ ቁጥር |
| case type | የጉዳይ ዓይነት |
| civil case | የፍትሐ ብሔር ጉዳይ |
| criminal case | የወንጀል ጉዳይ |
| labour dispute | የሥራ ክርክር |
| litigation | ክርክር |
| lawsuit | ክስ |
| lawsuit filing request | የክስ ማቅረቢያ ጥያቄ |
| plaintiff | ከሳሽ |
| defendant | ተከሳሽ |
| appellant / respondent | ይግባኝ ባይ / መልስ ሰጭ |
| appeal | ይግባኝ |
| appeal deadline | የይግባኝ ማቅረቢያ ጊዜ ገደብ |
| court | ፍርድ ቤት |
| bench / hearing | ችሎት |
| hearing date / adjournment | የችሎት ቀጠሮ |
| judgment | ፍርድ |
| decision / ruling | ውሳኔ |
| outcome | ውጤት |
| evidence | ማስረጃ |
| statement of claim | የክስ ማመልከቻ |
| complaint | ቅሬታ |
| complaint category | የቅሬታ ዓይነት |
| escalation | ለበላይ አካል ማስተላለፍ |
| letter | ደብዳቤ |
| letter template | የደብዳቤ አብነት |
| reference number | የማጣቀሻ ቁጥር |
| subject (of a letter) | ጉዳይ |
| carbon copy (cc) | ግልባጭ |
| enclosure / attachment | አባሪ |
| signature / stamp | ፊርማ / ማኅተም |
| policy | ፖሊሲ |
| contract | ውል |
| procurement | ግዥ |
| compliance | ተገዢነት |

### Workflow and status

| English | Amharic |
|---|---|
| status | ሁኔታ |
| draft | ረቂቅ |
| submitted | ቀርቧል |
| pending | በመጠባበቅ ላይ |
| under review | በግምገማ ላይ |
| in progress | በሂደት ላይ |
| assigned | ተመድቧል |
| unassigned | ያልተመደበ |
| approved | ጸድቋል |
| rejected | ውድቅ ተደርጓል |
| returned (for correction) | ለማስተካከያ ተመልሷል |
| resubmitted | እንደገና ቀርቧል |
| closed | ተዘግቷል |
| resolved | ተፈትቷል |
| completed | ተጠናቋል |
| overdue | የጊዜ ገደቡ አልፏል |
| active / inactive | ንቁ / ንቁ ያልሆነ |
| priority (high / medium / low) | ቅድሚያ (ከፍተኛ / መካከለኛ / ዝቅተኛ) |
| deadline / due date | የጊዜ ገደብ / የማብቂያ ቀን |
| assign / reassign | መመደብ / እንደገና መመደብ |
| review | ግምገማ |
| approve / reject | ማጽደቅ / ውድቅ ማድረግ |

### System

| English | Amharic |
|---|---|
| dashboard | ዳሽቦርድ |
| home | መነሻ ገጽ |
| settings | ቅንብሮች |
| system settings | የሥርዓት ቅንብሮች |
| profile | መገለጫ |
| account | መለያ |
| role | ሚና |
| permission | ፈቃድ |
| notification | ማሳወቂያ |
| report | ሪፖርት |
| audit log | የኦዲት መዝገብ |
| record (database row) | መረጃ |
| template | አብነት |
| attachment / file | አባሪ / ፋይል |
| document | ሰነድ |
| search / filter | ፍለጋ / ማጣሪያ |
| sign in / sign out | መግቢያ / መውጫ (buttons: ይግቡ / ይውጡ) |
| register (an account, yourself) | ምዝገባ (button: ይመዝገቡ) |
| register / record (a case, court, department …) | ምዝገባ (button: አዲስ … ይመዝግቡ) |
| update (a record) | ማሻሻያ (button: ያሻሽሉ; done: ተሻሽሏል) |
| password | የይለፍ ቃል |
| email | ኢሜይል |
| phone number | ስልክ ቁጥር |
| language | ቋንቋ |
| theme (light / dark) | ገጽታ (ብሩህ / ጨለማ) |
| maintenance | ጥገና |
| upload / download | መጫን / ማውረድ (buttons: ይጫኑ / ያውርዱ) |
| print | ማተም (button: ያትሙ) |
| export | ወደ ውጭ መላክ (button: ወደ ውጭ ይላኩ) |
| create / new | አዲስ … (button: አዲስ … ይፍጠሩ / ይመዝገቡ) |
| edit | ማስተካከያ (button: ያስተካክሉ) |
| delete | መሰረዝ (button: ይሰርዙ) |
| save / save changes | ያስቀምጡ / ለውጦችን ያስቀምጡ |
| cancel | ይቅር |
| back | ይመለሱ |
| view / view all | ይመልከቱ / ሁሉንም ይመልከቱ |
| actions | ተግባራት |
| page / of | ገጽ / ከ … ውስጥ |
| previous / next | ቀዳሚ / ቀጣይ |
| yes / no | አዎ / አይ |
| not provided / not available | አልተገለጸም / የለም |
