const hoursAgo = (h) => new Date(Date.now() - h * 3600 * 1000).toISOString();

export const FALLBACK_NEWS = {
  updatedAt: new Date().toISOString(),
  local: [
    {
      id: 'news-lk-1',
      region: 'local',
      category: 'Weather & Infrastructure',
      source: 'Sri Lanka Civic Desk',
      timestamp: hoursAgo(0.6),
      link: 'https://www.meteo.gov.lk/',
      title: {
        si: 'දිවයිනේ ප්‍රදේශ කිහිපයකට ඉදිරි පැය 48 තුළ වැසි තත්ත්වයේ වැඩිවීමක්',
        en: 'Rainfall Expected to Intensify Across Several Provinces Over Next 48 Hours',
        ta: 'அடுத்த 48 மணிநேரத்தில் பல மாகாணங்களில் மழை அதிகரிக்கும் என எதிர்பார்ப்பு',
      },
      summary: {
        si: 'බස්නාහිර, සබරගමුව සහ මධ්‍යම පළාත්වල සවස් කාලයේදී වැසි හෝ ගිගුරුම් සහිත වැසි ඇති විය හැකි බව කාලගුණ විද්‍යා දෙපාර්තමේන්තුව නිවේදනය කරයි.',
        en: 'The Department of Meteorology forecasts evening showers and thundershowers in Western, Sabaragamuwa, and Central provinces.',
        ta: 'மேல், சபரகமுவ மற்றும் மத்திய மாகாணங்களில் மாலை வேளையில் மழை அல்லது இடியுடன் கூடிய மழை பெய்யக்கூடும் என வளிமண்டலவியல் திணைக்களம் தெரிவித்துள்ளது.',
      },
      body: {
        si: 'බස්නාහිර, සබරගමුව, මධ්‍යම සහ දකුණු පළාත්වල ඉදිරි පැය 48 තුළ වැසි තත්ත්වය තරමක් ඉහළ යා හැකි බව කාලගුණ විද්‍යා දෙපාර්තමේන්තුව දැනුම් දෙයි.\n\nවිශේෂයෙන් කඳුකර ප්‍රදේශවල රිය පදවන රියැදුරන් මීදුම් සහ ලිස්සනසුළු මාර්ග පිළිබඳව සැලකිලිමත් විය යුතු අතර, ප්‍රධාන ජලාශවල ජල මට්ටම් නිරීක්ෂණය කිරීමට වාරිමාර්ග දෙපාර්තමේන්තුව පියවර ගෙන ඇත.\n\nහදිසි ආපදා තත්ත්වයන්හිදී 117 අංකය ඔස්සේ ආපදා කළමනාකරණ මධ්‍යස්ථානය අමතන ලෙස මහජනතාවගෙන් ඉල්ලා සිටී.',
        en: 'The Department of Meteorology has advised that atmospheric conditions favor increased afternoon and evening rainfall across the Western, Sabaragamuwa, Central, and Southern provinces over the next 48 hours.\n\nMotorists travelling along upcountry highways are urged to exercise caution due to mist and wet road surfaces, while the Irrigation Department continues round-the-clock monitoring of major reservoirs and river basins.\n\nResidents in low-lying and slope areas can contact the Disaster Management Centre via 117 for verified local assistance.',
        ta: 'அடுத்த 48 மணிநேரத்தில் மேல், சபரகமுவ, மத்திய மற்றும் தென் மாகாணங்களில் மாலை நேர மழை சற்று அதிகரிக்கக்கூடும் என வளிமண்டலவியல் திணைக்களம் அறிவித்துள்ளது.\n\nமலைப்பகுதி சாலைகளில் பயணிக்கும் சாரதிகள் மூடுபனி மற்றும் வழுக்கும் சாலைகள் குறித்து கவனமாக இருக்க வேண்டும். பிரதான நீர்த்தேக்கங்களின் நீர்மட்டம் தொடர்ந்து கண்காணிக்கப்பட்டு வருகிறது.\n\nஅவசர நிலைகளில் 117 என்ற இலக்கத்தில் அனர்த்த முகாமைத்துவ நிலையத்தைத் தொடர்பு கொள்ளவும்.',
      },
    },
    {
      id: 'news-lk-2',
      region: 'local',
      category: 'Transport & Rail',
      source: 'Transport & Highway Desk',
      timestamp: hoursAgo(1.4),
      link: 'https://www.rda.gov.lk/',
      title: {
        si: 'අධිවේගී මාර්ග සහ දුම්රිය සේවා නවීකරණ තොරතුරු නිකුත් කෙරේ',
        en: 'Expressway Traffic Advisory & Upcountry Rail Timing Update',
        ta: 'அதிவேக நெடுஞ்சாலை மற்றும் மலையக ரயில் நேர அட்டவணை அறிவிப்பு',
      },
      summary: {
        si: 'සති අන්තයේ අධිවේගී මාර්ගවල රථවාහන තදබදය අවම කිරීමට අමතර පිටවීමේ කවුළු විවෘත කිරීමට මාර්ග සංවර්ධන අධිකාරිය පියවර ගනී.',
        en: 'Road Development Authority opens additional toll lanes at key interchanges to ease peak weekend traffic.',
        ta: 'வார இறுதி போக்குவரத்து நெரிசலைக் குறைக்க முக்கிய அதிவேக நெடுஞ்சாலை வெளியேற்றங்களில் கூடுதல் கவுன்ட்டர்கள் திறக்கப்பட்டுள்ளன.',
      },
      body: {
        si: 'දක්ෂිණ අධිවේගී මාර්ගයේ සහ කොළඹ - කටුනායක අධිවේගී මාර්ගයේ කාර්යබහුල වේලාවන්හිදී පිටවීමේ පිවිසුම්වල පවතින තදබදය අවම කිරීම සඳහා අමතර මුදල් අයකිරීමේ කවුළු සහ ETC මංතීරු සක්‍රීය කර ඇත.\n\nවැසි පවතින අවස්ථාවලදී අධිවේගී මාර්ගයේ උපරිම වේග සීමාව පැයට කිලෝමීටර 60-80 අතර පවත්වා ගන්නා ලෙසත්, හදිසි සහාය සඳහා 1969 අමතන ලෙසත් දන්වා සිටී.',
        en: 'To reduce congestion at busy interchanges on the Southern Expressway and Colombo–Katunayake Expressway, additional exit toll lanes and electronic toll collection (ETC) gates are operating during peak hours.\n\nDrivers are reminded to keep within wet-weather speed limits and keep safe braking distances during rainfall. For expressway assistance, dial 1969.',
        ta: 'தெற்கு அதிவேக நெடுஞ்சாலை மற்றும் கொழும்பு - கட்டுநாயக்க நெடுஞ்சாலைகளில் நெரிசலைக் குறைக்க கூடுதல் கட்டண கவுன்ட்டர்கள் மற்றும் ETC பாதைகள் திறக்கப்பட்டுள்ளன.\n\nமழை நேரங்களில் வேகக் கட்டுப்பாட்டைப் பேணவும்; அவசர உதவிக்கு 1969-ஐ அழைக்கவும்.',
      },
    },
    {
      id: 'news-lk-3',
      region: 'local',
      category: 'Digital & Security',
      source: 'Sri Lanka CERT',
      timestamp: hoursAgo(2.8),
      link: 'https://www.cert.gov.lk/',
      title: {
        si: 'මූල්‍ය ආයතන නමින් එන ව්‍යාජ Links සහ OTP වංචාවලින් ප්‍රවේශම් වන්න',
        en: 'Public Advisory: Stay Alert Against Fake Financial Links & OTP Phishing',
        ta: 'பொதுமக்கள் எச்சரிக்கை: போலி வங்கி இணைப்புகள் & OTP மோசடிகளில் கவனம்',
      },
      summary: {
        si: 'නාඳුනන SMS හෝ WhatsApp පණිවිඩ හරහා එන links ක්ලික් කිරීමෙන් වළකින ලෙස Sri Lanka CERT මහජනතාවට දැනුම් දෙයි.',
        en: 'Sri Lanka CERT urges citizens to verify official domains and never disclose one-time passwords to third parties.',
        ta: 'தெரியாத SMS அல்லது WhatsApp இணைப்புகளைத் திறக்க வேண்டாம் என Sri Lanka CERT அறிவுறுத்தியுள்ளது.',
      },
      body: {
        si: 'බැංකු සහ කුරියර් සේවා ආයතනවල නම් භාවිතා කරමින් SMS සහ WhatsApp මඟින් ව්‍යාජ වෙබ් ලිපින (Phishing Links) යැවීමේ ප්‍රවණතාවක් වාර්තා වී ඇති බව Sri Lanka CERT ආයතනය පවසයි.\n\nකිසිදු බැංකුවක් හෝ රාජ්‍ය ආයතනයක් දුරකථනයෙන් හෝ පණිවිඩ මඟින් ඔබගේ OTP, PIN හෝ මුරපද ඉල්ලා නොසිටින බව මතක තබා ගන්න. සැක කටයුතු සිදුවීම් 011-2691692 ඔස්සේ වාර්තා කළ හැක.',
        en: 'Sri Lanka CERT has highlighted a rise in phishing messages impersonating local banks and parcel delivery services via SMS and messaging apps.\n\nOfficial banks and government institutions never request OTP codes, card PINs, or account passwords over chat or phone calls. Always type your bank URL directly and report suspicious links to 011-2691692.',
        ta: 'உள்ளூர் வங்கிகள் மற்றும் கூரியர் சேவைகளின் பெயரில் போலி SMS மற்றும் WhatsApp இணைப்புகள் அனுப்பப்படுவதாக Sri Lanka CERT தெரிவித்துள்ளது.\n\nஎந்தவொரு வங்கியும் உங்கள் OTP அல்லது PIN எண்ணைக் கேட்காது. சந்தேகத்திற்கிடமான இணைப்புகளை 011-2691692 என்ற எண்ணில் புகாரளிக்கவும்.',
      },
    },
  ],
  international: [
    {
      id: 'news-world-1',
      region: 'international',
      category: 'Global Climate',
      source: 'BBC World / WMO',
      timestamp: hoursAgo(1.2),
      link: 'https://www.bbc.com/news/world',
      title: {
        si: 'ඉන්දියන් සාගර කලාපයේ මෝසම් රටාවන් නිරීක්ෂණයට නව කාලගුණ චන්ද්‍රිකා දත්ත',
        en: 'Enhanced Satellite Early-Warning Data Expands Across Indian Ocean Region',
        ta: 'இந்தியப் பெருங்கடல் பிராந்தியத்தில் மேம்பட்ட வானிலை செயற்கைக்கோள் எச்சரிக்கை தரவு',
      },
      summary: {
        si: 'දකුණු ආසියානු සහ ඉන්දියන් සාගර රටවල් සඳහා අධික වර්ෂාපතන හා සුළි කුණාටු පූර්ව අනතුරු ඇඟවීම් වේගවත් කිරීමට ජාත්‍යන්තර කාලගුණ ජාලය පියවර ගනී.',
        en: 'Global meteorological agencies roll out higher-frequency satellite rainfall and flood tracking for South Asian coastal nations.',
        ta: 'தெற்காசிய நாடுகளுக்கான மழை மற்றும் வெள்ள முன்னெச்சரிக்கைகளை விரைவுபடுத்த புதிய செயற்கைக்கோள் தரவு அறிமுகப்படுத்தப்பட்டுள்ளது.',
      },
      body: {
        si: 'ලෝක කාලගුණ විද්‍යා සංවිධානය (WMO) සහ කලාපීය කාලගුණ මධ්‍යස්ථාන එක්ව ඉන්දියන් සාගර කලාපයේ වර්ෂාපතන, සුළං සහ ගංගා ජල ප්‍රවාහ දත්ත සෑම මිනිත්තු 15කට වරක් යාවත්කාලීන කිරීමේ වැඩපිළිවෙළ පුළුල් කර ඇත.\n\nමෙමඟින් ශ්‍රී ලංකාව ඇතුළු දූපත් රාජ්‍යයන්ට හදිසි කාලගුණ විපර්යාස කල්තියා හඳුනාගැනීමට වැඩි කාලයක් හිමි වේ.',
        en: 'International meteorological agencies partnering with South Asian weather centers have expanded high-frequency satellite telemetry and GloFAS river discharge modeling across the Indian Ocean.\n\nFaster updates help coastal and island nations—including Sri Lanka—issue timely flood and storm advisories before severe weather peaks.',
        ta: 'உலக வானிலை அமைப்பு மற்றும் பிராந்திய மையங்கள் இணைந்து இந்தியப் பெருங்கடல் பகுதியில் மழை மற்றும் ஆற்று நீர்வரத்துத் தரவுகளை விரைவாகப் புதுப்பிக்கின்றன.\n\nஇதனால் இலங்கை உள்ளிட்ட தீவு நாடுகளுக்கு முன்கூட்டியே வெள்ள எச்சரிக்கை வழங்குவது எளிதாகிறது.',
      },
    },
    {
      id: 'news-world-2',
      region: 'international',
      category: 'World Tech & Safety',
      source: 'Al Jazeera / Global Tech',
      timestamp: hoursAgo(2.5),
      link: 'https://www.aljazeera.com/news/',
      title: {
        si: 'ගෝලීය හදිසි සන්නිවේදන පද්ධති සඳහා Offline PWA සහ AI පරිවර්තන තාක්ෂණය',
        en: 'Cities Worldwide Adopt Offline-First Web Apps & AI Multilingual Alerts',
        ta: 'உலகெங்கிலும் உள்ள நகரங்கள் ஆஃப்லைன் PWA & AI பன்மொழி எச்சரிக்கைகளைப் பயன்படுத்துகின்றன',
      },
      summary: {
        si: 'ආපදා අවස්ථාවලදී අන්තර්ජාල සබඳතා දුර්වල වුවද ක්‍රියාත්මක වන Progressive Web Apps (PWA) ජාත්‍යන්තරව ජනප්‍රිය වෙමින් පවතී.',
        en: 'Public safety agencies are adopting lightweight offline-ready PWAs to deliver critical updates in multiple local languages.',
        ta: 'இணையம் இல்லாத நேரத்திலும் இயங்கும் PWA தளங்களைப் பொதுப் பாதுகாப்பு அமைப்புகள் ஏற்றுக்கொள்கின்றன.',
      },
      body: {
        si: 'ස්වාභාවික ආපදා හෝ විදුලි බිඳවැටීම් අතරතුර ජංගම දුරකථන ජාල කාර්යබහුල වන විට, App Store හරහා විශාල ගොනු බාගත කිරීමකින් තොරව browser එකෙන් කෙලින්ම install කළ හැකි PWA වේදිකා ලොව පුරා භාවිතයට ගැනේ.\n\nමෙම පද්ධතිවල ප්‍රධාන වාසිය වන්නේ හදිසි ඇමතුම් අංක සහ SOS මෙවලම් Offline පවා ක්‍රියාත්මක වීමයි.',
        en: 'During storms and power disruptions when mobile networks face congestion, civic agencies worldwide are turning to lightweight Progressive Web Apps (PWAs) that install directly from the browser without app store bottlenecks.\n\nOffline caching ensures emergency hotlines, SOS tools, and latest cached advisories remain accessible even when connectivity drops.',
        ta: 'புயல் மற்றும் மின் தடை நேரங்களில் மொபைல் நெட்வொர்க் பாதிக்கப்படும்போது, எளிதாக நிறுவக்கூடிய PWA செயலிகள் உலகெங்கிலும் பயன்படுத்தப்படுகின்றன.\n\nஇதன் மூலம் அவசர எண்கள் மற்றும் SOS கருவிகள் இணையம் இல்லாமலும் தொடர்ந்து இயங்கும்.',
      },
    },
    {
      id: 'news-world-3',
      region: 'international',
      category: 'Global Economy & Travel',
      source: 'Reuters World',
      timestamp: hoursAgo(4.0),
      link: 'https://www.reuters.com/world/',
      title: {
        si: 'ආසියානු ගුවන් ගමන් සහ නාවික මාර්ගවල කාලගුණික ප්‍රමාදයන් අවම කිරීමට නව පියවර',
        en: 'Asian Aviation & Maritime Corridors Upgrade Real-Time Weather Routing',
        ta: 'ஆசிய விமான மற்றும் கடல் வழித்தடங்களில் நேரலை வானிலை கண்காணிப்பு மேம்படுத்தல்',
      },
      summary: {
        si: 'කලාපීය ගුවන් තොටුපළ සහ වරාය මෙහෙයුම් සඳහා සජීවී සුළං සහ කුණාටු දත්ත හුවමාරුව ශක්තිමත් කෙරේ.',
        en: 'Regional aviation and shipping hubs expand real-time turbulence and wind-shear sharing across South and Southeast Asia.',
        ta: 'தெற்கு மற்றும் தென்கிழக்கு ஆசிய விமான, கப்பல் போக்குவரத்துகளில் நேரலை வானிலை தரவுப் பகிர்வு அதிகரிக்கப்பட்டுள்ளது.',
      },
      body: {
        si: 'දකුණු සහ අග්නිදිග ආසියාවේ ප්‍රධාන ගුවන් ගමන් සහ නාවික මාර්ගවල කාලගුණික ප්‍රමාදයන් අවම කර ගැනීම සඳහා නව සජීවී රේඩාර් දත්ත හුවමාරු පද්ධති හඳුන්වා දී තිබේ.\n\nමෙමඟින් ගුවන් මගීන්ට සහ භාණ්ඩ ප්‍රවාහන යාත්‍රාවලට වඩාත් ආරක්ෂිත සහ කාලානුරූපී ගමන් මාර්ග තෝරාගැනීමට හැකියාව ලැබේ.',
        en: 'Aviation authorities and maritime hubs across South and Southeast Asia have strengthened real-time storm and wind-shear data sharing.\n\nThe upgrade helps flight dispatchers and vessels select safer routing corridors and reduce weather-related scheduling disruptions.',
        ta: 'தெற்கு மற்றும் தென்கிழக்கு ஆசியாவின் முக்கிய விமான மற்றும் கடல் பாதைகளில் வானிலை தாமதங்களைக் குறைக்க நேரலை ரேடார் தரவுப் பகிர்வு விரிவுபடுத்தப்பட்டுள்ளது.',
      },
    },
  ],
};
