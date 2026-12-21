export const SERVICE_CATEGORIES = [
  { id: 'all', label: { si: 'සියල්ල', en: 'All', ta: 'அனைத்தும்' } },
  { id: 'gov', label: { si: '🏛️ රාජ්‍ය අයදුම්පත්', en: '🏛️ Gov Forms', ta: '🏛️ அரசு படிவங்கள்' } },
  { id: 'money', label: { si: '💰 මුදල් & බිල්පත්', en: '💰 Money & Bills', ta: '💰 பணம் & கட்டணங்கள்' } },
  { id: 'docs', label: { si: '📄 ලියකියවිලි', en: '📄 Docs & Print', ta: '📄 ஆவணங்கள்' } },
  { id: 'smart', label: { si: '🇱🇰 දෛනික සේවා', en: '🇱🇰 Daily Tools', ta: '🇱🇰 தினசரி சேவைகள்' } },
  { id: 'ai', label: { si: '⚡ AI & ජීවිතය', en: '⚡ AI & Life', ta: '⚡ AI & வாழ்க்கை' } },
];

export const SERVICES_META = {
  livetvradio: {
    title: { si: 'සජීවී TV සහ ගුවන්විදුලි', en: 'Live TV & Radio Hub', ta: 'நேரலை TV & வானொலி' },
    sub: { si: 'ශ්‍රී ලංකා සහ විදෙස් TV · Headphone රහිත Radio', en: 'SL & Global TV · Headphone-free Radio', ta: 'இலங்கை & உலக TV · நேரலை FM' },
    keywords: 'tv live television radio fm hiru derana sirasa swarnavahini itn rupavahini shakthi sooriyan newsfirst aljazeera sky dw nasa ගුවන්විදුලි රූපවාහිනී',
  },
  dictionary: {
    title: { si: '📖 ශබ්දකෝෂය (සිං / En / தமி)', en: '📖 Dictionary (Si / En / Ta)', ta: '📖 அகராதி (சிங் / En / தமி)' },
    sub: { si: 'සිංහල ↔ English ↔ தமிழ் අර්ථ සහ උච්චාරණය', en: 'Meanings, definitions & pronunciation', ta: 'அர்த்தங்கள் & உச்சரிப்பு' },
    keywords: 'dictionary translate sinhala english tamil words meaning pronunciation ශබ්දකෝෂය වචන අර්ථ පරිවර්තන அகராதி',
  },
  govforms: {
    title: { si: 'රාජ්‍ය ආයතන අයදුම්පත්', en: 'SL Gov Forms Hub', ta: 'இலங்கை அரசு படிவங்கள்' },
    sub: { si: 'පාස්පෝට්, හැඳුනුම්පත්, රියදුරු බලපත්‍ර, EPF', en: 'Passport, NIC, Driving Licence, EPF', ta: 'கடவுச்சீட்டு, NIC, உரிமம், EPF' },
    keywords: 'gov government passport nic dmt epf rgd ird forms application පාස්පෝට් හැඳුනුම්පත් අයදුම්පත්',
  },
  ceb: {
    title: { si: 'විදුලි බිල් ගණනය (2026)', en: 'CEB/LECO Electricity Bill (2026)', ta: 'மின்சாரக் கட்டணக் கணிப்பு (2026)' },
    sub: { si: 'නව විදුලි ගාස්තු සහ බදු සමඟ', en: 'Updated 2026 tariff & SSCL tax', ta: 'புதிய மின் கட்டணம் & வரி' },
    keywords: 'ceb leco electricity bill power units light බිල් විදුලි ලයිට්',
  },
  waterbill: {
    title: { si: 'ජල බිල්පත් ගණනය', en: 'Water Bill Calculator', ta: 'நீர் கட்டணக் கணிப்பு' },
    sub: { si: 'නව ජල ගාස්තු ක්‍රමයට අනුව', en: 'NWSDB updated slab tariff', ta: 'புதிய நீர் கட்டண முறை' },
    keywords: 'water bill nwsdb units ජල බිල් වතුර',
  },
  salary: {
    title: { si: 'වැටුප් බදු සහ EPF ගණනය', en: 'Salary Tax & EPF/ETF', ta: 'சம்பள வரி & EPF/ETF' },
    sub: { si: 'මාසික ආදායම් බදු සහ අර්ථසාධක', en: 'Monthly APIT income tax & EPF', ta: 'மாதாந்திர வருமான வரி & EPF' },
    keywords: 'salary tax apit epf etf paye ird income වැටුප් බදු',
  },
  leasing: {
    title: { si: 'ලීසිං සහ ණය වාරික', en: 'Leasing & Loan EMI', ta: 'லீசிங் & கடன் தவணை' },
    sub: { si: 'මාසික වාරික සහ පොලී සටහන', en: 'Monthly EMI & interest schedule', ta: 'மாதாந்திர தவணை & வட்டி' },
    keywords: 'loan leasing emi interest bank vehicle ණය ලීසිං වාරික',
  },
  fueltrip: {
    title: { si: 'ගමන් ඉන්ධන වියදම', en: 'Fuel Trip Cost', ta: 'பயண எரிபொருள் செலவு' },
    sub: { si: 'අද ඉන්ධන මිලට අනුව ගණනය', en: 'Uses today’s live fuel price', ta: 'இன்றைய எரிபொருள் விலையில்' },
    keywords: 'fuel petrol diesel trip km mileage cost ඉන්ධන පෙට්‍රල් ඩීසල් ගමන්',
  },
  goldpawum: {
    title: { si: 'රන් පවුම් සහ උකස් ගණනය', en: 'Gold Pawum & Pawn', ta: 'தங்கம் & அடகு கணிப்பு' },
    sub: { si: 'අද කැරට් 24/22/21/18 රන් මිල', en: 'Live 24K/22K/21K/18K gold rates', ta: 'இன்றைய 24K/22K/21K/18K விலை' },
    keywords: 'gold pawum pawn 24k 22k karat රන් පවුම් උකස්',
  },
  rates: {
    title: { si: 'දෛනික මිල ගණන්', en: 'Daily Live Rates', ta: 'இன்றைய விலைகள்' },
    sub: { si: 'ඩොලර්, ඉන්ධන, ගෑස්, රන් මිල', en: 'USD, Fuel, Gas & Gold prices', ta: 'டாலர், எரிபொருள், எரிவாயு, தங்கம்' },
    keywords: 'rates dollar usd lkr fuel gas gold ceypetco litro laugfs මිල ඩොලර් ගෑස් ඉන්ධන රන්',
  },
  cv: {
    title: { si: 'නොමිලේ CV සාදන්නා', en: 'Free CV Builder', ta: 'இலவச CV உருவாக்கி' },
    sub: { si: 'ආකෘති 16ක් · පැහැදිලි A4 PDF', en: '16 layouts · crisp A4 PDF export', ta: '16 வடிவங்கள் · தெளிவான A4 PDF' },
    keywords: 'cv resume pdf job template maker නොමිලේ රැකියා',
  },
  singlish: {
    title: { si: 'සිංග්ලිෂ් → සිංහල යතුරුලියනය', en: 'Singlish → Sinhala Typing', ta: 'சிங்கிலிஷ் → சிங்களம்' },
    sub: { si: 'ඉංග්‍රීසි අකුරෙන් සිංහල ටයිප් කරන්න', en: 'Type Sinhala using English letters', ta: 'ஆங்கில எழுத்துகளில் சிங்களம்' },
    keywords: 'singlish unicode sinhala typing converter සිංග්ලිෂ් සිංහල ටයිප්',
  },
  letter: {
    title: { si: 'නිල ලිපි සාදන්නා', en: 'Official Letter Maker', ta: 'அதிகாரப்பூர்வ கடிதம்' },
    sub: { si: 'නිවාඩු, ග්‍රාම නිලධාරී සහ රැකියා ලිපි', en: 'Leave, GN & job letters · A4 PDF', ta: 'விடுமுறை, GN & வேலை கடிதம்' },
    keywords: 'letter pdf leave cover gn official ලිපි නිල',
  },
  invoice: {
    title: { si: 'බිල්පත් සහ මිල ගණන් (Invoice)', en: 'Invoice & Quotation Maker', ta: 'விலைப்பட்டியல் (Invoice)' },
    sub: { si: 'A4 PDF සහ WhatsApp මඟින් යවන්න', en: 'A4 PDF & WhatsApp summary', ta: 'A4 PDF & WhatsApp பகிர்வு' },
    keywords: 'invoice quotation bill pdf receipt whatsapp බිල්පත්',
  },
  idphoto: {
    title: { si: 'පාස්පෝට් / හැඳුනුම්පත් ඡායාරූප', en: 'Passport / NIC ID Photo', ta: 'கடவுச்சீட்டு / NIC புகைப்படம்' },
    sub: { si: 'ප්‍රින්ට් කිරීමට සුදුසු 4×6 ඡායාරූප', en: 'Print-ready 4×6 photo sheet', ta: 'அச்சிடத் தயாரான 4×6 தாள்' },
    keywords: 'passport nic id photo print 4x6 ඡායාරූප පාස්පෝට්',
  },
  imgopt: {
    title: { si: 'ඡායාරූප ප්‍රමාණය අඩු කිරීම', en: 'Image Compress & Resize', ta: 'பட அளவு குறைப்பு' },
    sub: { si: 'MB ගණන අඩු කර පැහැදිලිව සුරකින්න', en: 'Shrink MB size privately in browser', ta: 'தெளிவாக அளவு குறைக்க' },
    keywords: 'image compress resize kb mb jpg webp ඡායාරූප',
  },
  nic: {
    title: { si: 'ජාතික හැඳුනුම්පත් විස්තර', en: 'SL NIC Decoder', ta: 'இலங்கை NIC விவரம்' },
    sub: { si: 'පැරණි සහ නව අංකයෙන් උපන්දින/වයස', en: 'Birthdate, gender & age from NIC', ta: 'பிறந்த தேதி, பாலினம் & வயது' },
    keywords: 'nic id birthday age decoder හැඳුනුම්පත් උපන්දින',
  },
  postal: {
    title: { si: 'තැපැල් කේත සොයන්නා', en: 'SL Postal Code Finder', ta: 'அஞ்சல் குறியீடு தேடல்' },
    sub: { si: 'දිස්ත්‍රික්ක 25ම · එක ක්ලික් එකෙන් කොපි', en: 'All 25 districts · 1-tap copy', ta: '25 மாவட்டங்கள் · 1-தட்டு நகல்' },
    keywords: 'postal zip code town post තැපැල් කේත',
  },
  land: {
    title: { si: 'ඉඩම් මිනුම් සහ මුද්දර ගාස්තු', en: 'Land Unit & Stamp Duty', ta: 'நில அளவு & முத்திரைக் கட்டணம்' },
    sub: { si: 'පර්චස්/අක්කර පරිවර්තනය සහ බදු', en: 'Perch/acre converter & stamp duty', ta: 'பேர்ச்/ஏக்கர் மாற்றம் & வரி' },
    keywords: 'land perch acre sqft stamp duty deed ඉඩම් මිනුම් මුද්දර',
  },
  age: {
    title: { si: 'නිශ්චිත වයස් ගණනය', en: 'Exact Age Calculator', ta: 'துல்லிய வயது கணிப்பு' },
    sub: { si: 'විභාග සහ අයදුම්පත් සඳහා නිවැරදි වයස', en: 'Years, months & days for exams', ta: 'தேர்வுகளுக்கான துல்லிய வயது' },
    keywords: 'age birthday exam date calculator වයස් උපන්දින',
  },
  qr: {
    title: { si: 'QR කේත සහ WhatsApp ලින්ක්', en: 'QR & WhatsApp Link', ta: 'QR & WhatsApp இணைப்பு' },
    sub: { si: 'QR සාදා ඩවුන්ලෝඩ් කරගන්න', en: 'Generate & download QR + wa.me', ta: 'QR உருவாக்கி பதிவிறக்க' },
    keywords: 'qr code whatsapp wa.me link download කේත',
  },
  gpa: {
    title: { si: 'GPA සහ විභාග දින ගණනය', en: 'GPA & Exam Countdown', ta: 'GPA & தேர்வு எண்ணிக்கை' },
    sub: { si: 'O/L, A/L සහ විශ්වවිද්‍යාල GPA', en: 'University GPA & O/L A/L timer', ta: 'பல்கலை GPA & O/L A/L' },
    keywords: 'gpa exam ol al university countdown විභාග',
  },
  holidays: {
    title: { si: 'නිවාඩු දින සහ රාහු කාලය', en: 'Holidays & Rahu Kalaya', ta: 'விடுமுறை & ராகு காலம்' },
    sub: { si: '2026/27 රජයේ නිවාඩු සහ සුබ වේලාවන්', en: '2026/27 SL public holidays & auspicious', ta: '2026/27 அரசு விடுமுறை நாட்கள்' },
    keywords: 'holidays poya rahu kalaya 2026 2027 නිවාඩු පෝය රාහු',
  },
  transport: {
    title: { si: 'දුම්රිය සහ අධිවේගී බස්', en: 'Train & Highway Bus', ta: 'ரயில் & அதிவேக பேருந்து' },
    sub: { si: 'කාලසටහන් සහ ගමන් තත්ත්වය', en: 'Schedules & route updates', ta: 'நேர அட்டவணை & வழித்தடங்கள்' },
    keywords: 'train bus highway expressway schedule දුම්රිය බස්',
  },
  calc: {
    title: { si: 'කැල්කියුලේටරය', en: 'Calculator', ta: 'கணிப்பான்' },
    sub: { si: 'සාමාන්‍ය ගණනය සහ ඉතිහාසය', en: 'Standard math with history', ta: 'எளிய கணிதம் & வரலாறு' },
    keywords: 'calculator math ගණක කැල්කියුලේටර්',
  },
  recipes: {
    title: { si: 'ඉවුම් පිහුම් සහ බීම වට්ටෝරු', en: 'Recipes & Drinks', ta: 'சமையல் & பானங்கள்' },
    sub: { si: 'දේශීය, විදේශීය සහ AI කෝකියා', en: 'Sri Lankan, world & AI chef', ta: 'இலங்கை, உலக & AI சமையல்' },
    keywords: 'recipes food cooking drinks kottu chef ඉවුම් පිහුම් කෑම',
  },
  stations: {
    title: { si: 'ඉන්ධන සහ EV ආරෝපණ සිතියම', en: 'Fuel & EV Charging Map', ta: 'எரிபொருள் & EV வரைபடம்' },
    sub: { si: 'ළඟම ඉන්ධන හල් සහ ආරෝපණ මධ්‍යස්ථාන', en: 'Nearby petrol & EV stations', ta: 'அருகிலுள்ள எரிபொருள் நிலையம்' },
    keywords: 'fuel shed petrol ev charging map station ඉන්ධන සිතියම',
  },
  health: {
    title: { si: 'රෝහල් සහ ෆාමසි සොයන්නා', en: 'Hospitals & Pharmacies', ta: 'மருத்துவமனை & மருந்தகம்' },
    sub: { si: 'ළඟම රෝහල් සජීවී සිතියමෙන්', en: 'Nearby hospitals on live map', ta: 'அருகிலுள்ள மருத்துவமனைகள்' },
    keywords: 'hospital pharmacy clinic doctor health රෝහල් ෆාමසි',
  },
  sports: {
    title: { si: 'සියලුම ක්‍රීඩා මධ්‍යස්ථානය', en: 'Multi-Sports Hub', ta: 'அனைத்து விளையாட்டு மையம்' },
    sub: { si: 'ක්‍රිකට්, පාපන්දු, රග්බි සහ තවත්', en: 'Cricket, Football, Rugby & more', ta: 'கிரிக்கெட், கால்பந்து, ரக்பி' },
    keywords: 'sports cricket football rugby tennis f1 nba ක්‍රීඩා ක්‍රිකට්',
  },
  veg: {
    title: { si: 'දඹුල්ල එළවළු මිල', en: 'Dambulla Vegetable Prices', ta: 'தம்புள்ளை காய்கறி விலை' },
    sub: { si: 'ආර්ථික මධ්‍යස්ථාන දෛනික තොග මිල', en: 'Daily wholesale market prices', ta: 'தினசரி மொத்த சந்தை விலை' },
    keywords: 'dambulla vegetable wholesale market price එළවළු දඹුල්ල මිල',
  },
  lottery: {
    title: { si: 'ලොතරැයි ප්‍රතිඵල', en: 'Lottery Results', ta: 'லாட்டரி முடிவுகள்' },
    sub: { si: 'NLB සහ DLB නවතම දිනුම් අංක', en: 'Latest NLB & DLB winning numbers', ta: 'NLB & DLB சமீபத்திய முடிவுகள்' },
    keywords: 'lottery nlb dlb draw results ticket ලොතරැයි දිනුම්',
  },
  blood: {
    title: { si: 'හදිසි ලේ අවශ්‍යතා', en: 'Emergency Blood Requests', ta: 'அவசர இரத்தத் தேவைகள்' },
    sub: { si: 'ඉල්ලීම් පළ කිරීම සහ WhatsApp Share', en: 'Post requests & share on WhatsApp', ta: 'இரத்தத் தேவை & WhatsApp பகிர்வு' },
    keywords: 'blood donation donor emergency whatsapp ලේ',
  },
  docs: {
    title: { si: 'ලියකියවිලි පිරික්සුම් ලැයිස්තුව', en: 'Document Checklist', ta: 'ஆவண சரிபார்ப்பு பட்டியல்' },
    sub: { si: 'පාස්පෝට්, ලයිසන්, හැඳුනුම්පත් සඳහා', en: 'For Passport, Licence & NIC visits', ta: 'கடவுச்சீட்டு, உரிமம், NIC' },
    keywords: 'docs checklist passport license nic ලියකියවිලි පාස්පෝට්',
  },
};
