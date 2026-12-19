// 47 Major & Medium Sri Lankan Tanks, Reservoirs, Rivers & Oyas
// Coordinates (lat/lng), district id, type ('tank' | 'reservoir' | 'river'),
// maxCapacityMcm (for tanks/reservoirs), normalFlowM3s (baseline GloFAS discharge), spillThresholdPct.

export const SRI_LANKA_WATER_BODIES = [
  // --- North Central Major Tanks ---
  { id: 'nachchaduwa', type: 'tank', district: 'anuradhapura', lat: 8.2603, lng: 80.4712, maxCapacityMcm: 55.6, spillLevelPct: 88, normalFlowM3s: 12, name: { si: 'නච්චාදූව වැව', en: 'Nachchaduwa Wewa', ta: 'நாச்சாதூவ குளம்' } },
  { id: 'kala_wewa', type: 'tank', district: 'anuradhapura', lat: 8.0067, lng: 80.5250, maxCapacityMcm: 123.3, spillLevelPct: 85, normalFlowM3s: 18, name: { si: 'කලා වැව', en: 'Kala Wewa', ta: 'கலா குளம்' } },
  { id: 'padaviya', type: 'tank', district: 'anuradhapura', lat: 8.8333, lng: 80.7667, maxCapacityMcm: 104.8, spillLevelPct: 85, normalFlowM3s: 14, name: { si: 'පදවිය වැව', en: 'Padaviya Wewa', ta: 'பதவிய குளம்' } },
  { id: 'rajanganaya', type: 'tank', district: 'anuradhapura', lat: 8.1333, lng: 80.1833, maxCapacityMcm: 100.7, spillLevelPct: 85, normalFlowM3s: 22, name: { si: 'රාජාංගණය ජලාශය', en: 'Rajanganaya Tank', ta: 'ராஜாங்கனய நீர்த்தேக்கம்' } },
  { id: 'nuwara_wewa', type: 'tank', district: 'anuradhapura', lat: 8.3382, lng: 80.4310, maxCapacityMcm: 44.5, spillLevelPct: 88, normalFlowM3s: 8, name: { si: 'නුවර වැව', en: 'Nuwara Wewa', ta: 'நுவர குளம்' } },
  { id: 'tissa_wewa_ap', type: 'tank', district: 'anuradhapura', lat: 8.3338, lng: 80.3865, maxCapacityMcm: 4.3, spillLevelPct: 90, normalFlowM3s: 4, name: { si: 'තිසා වැව (අනුරාධපුර)', en: 'Tisa Wewa (Anuradhapura)', ta: 'திசா குளம் (அனுராதபுரம்)' } },
  { id: 'mahakanadarawa', type: 'tank', district: 'anuradhapura', lat: 8.3833, lng: 80.5500, maxCapacityMcm: 44.7, spillLevelPct: 86, normalFlowM3s: 9, name: { si: 'මහකනදරාව වැව', en: 'Mahakanadarawa Wewa', ta: 'மகாகனதராவ குளம்' } },
  { id: 'hurulu_wewa', type: 'tank', district: 'anuradhapura', lat: 8.2167, lng: 80.7000, maxCapacityMcm: 67.8, spillLevelPct: 85, normalFlowM3s: 11, name: { si: 'හුරුළු වැව', en: 'Hurulu Wewa', ta: 'ஹுருளு குளம்' } },
  { id: 'parakrama_samudra', type: 'tank', district: 'polonnaruwa', lat: 7.9125, lng: 80.9850, maxCapacityMcm: 134.1, spillLevelPct: 85, normalFlowM3s: 28, name: { si: 'පරාක්‍රම සමුද්‍රය', en: 'Parakrama Samudra', ta: 'பராக்கிரம சமுத்திரம்' } },
  { id: 'minneriya', type: 'tank', district: 'polonnaruwa', lat: 8.0333, lng: 80.8333, maxCapacityMcm: 135.7, spillLevelPct: 85, normalFlowM3s: 20, name: { si: 'මින්නේරිය වැව', en: 'Minneriya Tank', ta: 'மின்னேரியா குளம்' } },
  { id: 'kaudulla', type: 'tank', district: 'polonnaruwa', lat: 8.1500, lng: 80.9167, maxCapacityMcm: 128.3, spillLevelPct: 85, normalFlowM3s: 18, name: { si: 'කවුඩුල්ල වැව', en: 'Kaudulla Tank', ta: 'கவுடுல்ல குளம்' } },
  { id: 'giritale', type: 'tank', district: 'polonnaruwa', lat: 7.9917, lng: 80.9250, maxCapacityMcm: 24.1, spillLevelPct: 88, normalFlowM3s: 9, name: { si: 'ගිරිතලේ වැව', en: 'Giritale Tank', ta: 'கிரித்தலை குளம்' } },
  { id: 'moragahakanda', type: 'reservoir', district: 'matale', lat: 7.7028, lng: 80.7850, maxCapacityMcm: 521.0, spillLevelPct: 86, normalFlowM3s: 42, name: { si: 'මොරගහකන්ද ජලාශය', en: 'Moragahakanda Reservoir', ta: 'மொரகஹகந்த நீர்த்தேக்கம்' } },
  { id: 'kalu_ganga_res', type: 'reservoir', district: 'matale', lat: 7.7167, lng: 80.8500, maxCapacityMcm: 248.0, spillLevelPct: 86, normalFlowM3s: 24, name: { si: 'කළු ගඟ ජලාශය (මාතලේ)', en: 'Kalu Ganga Reservoir', ta: 'களுகங்கை நீர்த்தேக்கம் (மாத்தளை)' } },
  { id: 'bowatenna', type: 'reservoir', district: 'matale', lat: 7.6650, lng: 80.6650, maxCapacityMcm: 52.0, spillLevelPct: 86, normalFlowM3s: 26, name: { si: 'බෝවතැන්න ජලාශය', en: 'Bowatenna Reservoir', ta: 'போவத்தென்ன நீர்த்தேக்கம்' } },

  // --- Mahaweli & Central Hydro Reservoirs ---
  { id: 'victoria', type: 'reservoir', district: 'kandy', lat: 7.2414, lng: 80.7850, maxCapacityMcm: 722.0, spillLevelPct: 87, normalFlowM3s: 65, name: { si: 'වික්ටෝරියා ජලාශය', en: 'Victoria Reservoir', ta: 'விக்டோரியா நீர்த்தேக்கம்' } },
  { id: 'randenigala', type: 'reservoir', district: 'badulla', lat: 7.2022, lng: 80.9233, maxCapacityMcm: 861.0, spillLevelPct: 87, normalFlowM3s: 70, name: { si: 'රන්දෙණිගල ජලාශය', en: 'Randenigala Reservoir', ta: 'ரந்தெனிகல நீர்த்தேக்கம்' } },
  { id: 'rantambe', type: 'reservoir', district: 'badulla', lat: 7.2010, lng: 80.9508, maxCapacityMcm: 21.0, spillLevelPct: 88, normalFlowM3s: 68, name: { si: 'රන්ටැඹේ ජලාශය', en: 'Rantambe Reservoir', ta: 'ரன்தெம்பே நீர்த்தேக்கம்' } },
  { id: 'kotmale', type: 'reservoir', district: 'nuwara_eliya', lat: 7.0608, lng: 80.5975, maxCapacityMcm: 174.0, spillLevelPct: 86, normalFlowM3s: 45, name: { si: 'කොත්මලේ ජලාශය', en: 'Kotmale Reservoir', ta: 'கொத்மலை நீர்த்தேக்கம்' } },
  { id: 'castlereagh', type: 'reservoir', district: 'nuwara_eliya', lat: 6.8667, lng: 80.5667, maxCapacityMcm: 54.0, spillLevelPct: 86, normalFlowM3s: 16, name: { si: 'කාසල්රී ජලාශය', en: 'Castlereagh Reservoir', ta: 'காசல்ரீ நீர்த்தேக்கம்' } },
  { id: 'maussakele', type: 'reservoir', district: 'nuwara_eliya', lat: 6.8500, lng: 80.5333, maxCapacityMcm: 123.0, spillLevelPct: 86, normalFlowM3s: 19, name: { si: 'මවුස්සාකැලේ ජලාශය', en: 'Maussakele Reservoir', ta: 'மவுசாகெலே நீர்த்தேக்கம்' } },
  { id: 'polgolla', type: 'reservoir', district: 'kandy', lat: 7.3197, lng: 80.6442, maxCapacityMcm: 4.1, spillLevelPct: 85, normalFlowM3s: 52, name: { si: 'පොල්ගොල්ල වේල්ල', en: 'Polgolla Barrage', ta: 'பொல்கொல்ல அணை' } },
  { id: 'samanalawewa', type: 'reservoir', district: 'ratnapura', lat: 6.6833, lng: 80.7833, maxCapacityMcm: 278.0, spillLevelPct: 86, normalFlowM3s: 28, name: { si: 'සමනලවැව ජලාශය', en: 'Samanalawewa Reservoir', ta: 'சமனலவெவ நீர்த்தேக்கம்' } },
  { id: 'kukule_ganga', type: 'reservoir', district: 'kalutara', lat: 6.5333, lng: 80.2333, maxCapacityMcm: 11.5, spillLevelPct: 85, normalFlowM3s: 36, name: { si: 'කුකුළේ ගඟ ජලාශය', en: 'Kukule Ganga Reservoir', ta: 'குகுலே கங்கை நீர்த்தேக்கம்' } },

  // --- Eastern, Uva & Southern Reservoirs ---
  { id: 'senanayake', type: 'reservoir', district: 'ampara', lat: 7.2044, lng: 81.5339, maxCapacityMcm: 950.0, spillLevelPct: 86, normalFlowM3s: 35, name: { si: 'සේනානායක සමුද්‍රය', en: 'Senanayake Samudraya', ta: 'சேனநாயக்க சமுத்திரம்' } },
  { id: 'maduru_oya', type: 'reservoir', district: 'polonnaruwa', lat: 7.6489, lng: 81.2094, maxCapacityMcm: 596.0, spillLevelPct: 86, normalFlowM3s: 28, name: { si: 'මාදුරු ඔය ජලාශය', en: 'Maduru Oya Reservoir', ta: 'மதுரு ஓயா நீர்த்தேக்கம்' } },
  { id: 'ulhitiya', type: 'reservoir', district: 'badulla', lat: 7.4667, lng: 81.0333, maxCapacityMcm: 146.0, spillLevelPct: 86, normalFlowM3s: 16, name: { si: 'උල්හිටිය - රත්කිඳ ජලාශය', en: 'Ulhitiya-Rathkinda Reservoir', ta: 'உல்ஹிட்டிய நீர்த்தேக்கம்' } },
  { id: 'kantale', type: 'tank', district: 'trincomalee', lat: 8.3667, lng: 80.9833, maxCapacityMcm: 140.0, spillLevelPct: 85, normalFlowM3s: 18, name: { si: 'කන්තලේ වැව', en: 'Kantale Tank', ta: 'கந்தளாய் குளம்' } },
  { id: 'udawalawe', type: 'reservoir', district: 'ratnapura', lat: 6.4258, lng: 80.8483, maxCapacityMcm: 268.6, spillLevelPct: 85, normalFlowM3s: 38, name: { si: 'උඩවලව ජලාශය', en: 'Udawalawe Reservoir', ta: 'உடவளவை நீர்த்தேக்கம்' } },
  { id: 'lunugamvehera', type: 'reservoir', district: 'hambantota', lat: 6.3500, lng: 81.2167, maxCapacityMcm: 225.7, spillLevelPct: 85, normalFlowM3s: 21, name: { si: 'ලුණුගම්වෙහෙර ජලාශය', en: 'Lunugamvehera Reservoir', ta: 'லுணுகம்வெஹெர நீர்த்தேக்கம்' } },
  { id: 'chandrika_wewa', type: 'tank', district: 'ratnapura', lat: 6.3167, lng: 80.8500, maxCapacityMcm: 28.9, spillLevelPct: 86, normalFlowM3s: 10, name: { si: 'චන්ද්‍රිකා වැව', en: 'Chandrika Wewa', ta: 'சந்திரிகா குளம்' } },
  { id: 'tissa_wewa_ham', type: 'tank', district: 'hambantota', lat: 6.2861, lng: 81.2903, maxCapacityMcm: 4.3, spillLevelPct: 88, normalFlowM3s: 5, name: { si: 'තිස්ස වැව (තිස්සමහාරාම)', en: 'Tissa Wewa (Tissamaharama)', ta: 'திஸ்ஸ குளம்' } },

  // --- North Western & Northern ---
  { id: 'deduru_oya_res', type: 'reservoir', district: 'kurunegala', lat: 7.7056, lng: 80.2750, maxCapacityMcm: 75.0, spillLevelPct: 85, normalFlowM3s: 26, name: { si: 'දැදුරු ඔය ජලාශය', en: 'Deduru Oya Reservoir', ta: 'தெதுரு ஓயா நீர்த்தேக்கம்' } },
  { id: 'inginimitiya', type: 'reservoir', district: 'puttalam', lat: 7.9333, lng: 80.1333, maxCapacityMcm: 72.7, spillLevelPct: 85, normalFlowM3s: 14, name: { si: 'ඉඟිනිමිටිය ජලාශය', en: 'Inginimitiya Reservoir', ta: 'இங்கினிமிட்டிய நீர்த்தேக்கம்' } },
  { id: 'iranamadu', type: 'tank', district: 'kilinochchi', lat: 9.3167, lng: 80.4333, maxCapacityMcm: 131.0, spillLevelPct: 85, normalFlowM3s: 16, name: { si: 'ඉරණමඩු වැව', en: 'Iranamadu Tank', ta: 'இரணைமடு குளம்' } },
  { id: 'giants_tank', type: 'tank', district: 'mannar', lat: 8.8667, lng: 80.0333, maxCapacityMcm: 39.2, spillLevelPct: 86, normalFlowM3s: 8, name: { si: 'යෝධ වැව', en: 'Giant\'s Tank (Yodha Wewa)', ta: 'யோத குளம் (கட்டுக்கரை)' } },

  // --- Major Rivers & Oyas (Flood Gauging Points) ---
  { id: 'kelani_ganga', type: 'river', district: 'colombo', lat: 6.9600, lng: 79.8825, maxCapacityMcm: 0, spillLevelPct: 80, normalFlowM3s: 95, name: { si: 'කැලණි ගඟ (නාගලගම් වීදිය)', en: 'Kelani Ganga (Nagalagam St)', ta: 'களனி கங்கை' } },
  { id: 'kalu_ganga', type: 'river', district: 'ratnapura', lat: 6.6780, lng: 80.4020, maxCapacityMcm: 0, spillLevelPct: 80, normalFlowM3s: 110, name: { si: 'කළු ගඟ (රත්නපුර)', en: 'Kalu Ganga (Ratnapura)', ta: 'களு கங்கை (இரத்தினபுரி)' } },
  { id: 'mahaweli_ganga', type: 'river', district: 'kandy', lat: 7.2690, lng: 80.5940, maxCapacityMcm: 0, spillLevelPct: 82, normalFlowM3s: 130, name: { si: 'මහවැලි ගඟ (පේරාදෙණිය)', en: 'Mahaweli Ganga (Peradeniya)', ta: 'மகாவலி கங்கை (பேராதெனிய)' } },
  { id: 'gin_ganga', type: 'river', district: 'galle', lat: 6.1833, lng: 80.2000, maxCapacityMcm: 0, spillLevelPct: 80, normalFlowM3s: 55, name: { si: 'ගිං ගඟ (බද්දේගම)', en: 'Gin Ganga (Baddegama)', ta: 'கிங் கங்கை (பத்தேகம)' } },
  { id: 'nilwala_ganga', type: 'river', district: 'matara', lat: 6.1167, lng: 80.5000, maxCapacityMcm: 0, spillLevelPct: 80, normalFlowM3s: 42, name: { si: 'නිල්වලා ගඟ (පානදුගම)', en: 'Nilwala Ganga (Panadugama)', ta: 'நில்வளா கங்கை' } },
  { id: 'malwathu_oya', type: 'river', district: 'anuradhapura', lat: 8.3300, lng: 80.4150, maxCapacityMcm: 0, spillLevelPct: 82, normalFlowM3s: 24, name: { si: 'මල්වතු ඔය', en: 'Malwathu Oya', ta: 'மல்வத்து ஓயா (அருவி ஆறு)' } },
  { id: 'deduru_oya', type: 'river', district: 'puttalam', lat: 7.6167, lng: 79.8833, maxCapacityMcm: 0, spillLevelPct: 82, normalFlowM3s: 36, name: { si: 'දැදුරු ඔය', en: 'Deduru Oya (River)', ta: 'தெதுரு ஓயா' } },
  { id: 'maha_oya', type: 'river', district: 'gampaha', lat: 7.2583, lng: 79.9667, maxCapacityMcm: 0, spillLevelPct: 80, normalFlowM3s: 44, name: { si: 'මහ ඔය (බඩල්ගම)', en: 'Maha Oya (Badalgama)', ta: 'மகா ஓயா' } },
  { id: 'yan_oya', type: 'river', district: 'trincomalee', lat: 8.8500, lng: 80.9333, maxCapacityMcm: 0, spillLevelPct: 82, normalFlowM3s: 18, name: { si: 'යාන් ඔය', en: 'Yan Oya', ta: 'யான் ஓயா' } },
  { id: 'walawe_ganga', type: 'river', district: 'hambantota', lat: 6.1333, lng: 81.0167, maxCapacityMcm: 0, spillLevelPct: 82, normalFlowM3s: 48, name: { si: 'වලවේ ගඟ', en: 'Walawe Ganga', ta: 'வளவை கங்கை' } },
  { id: 'attanagalu_oya', type: 'river', district: 'gampaha', lat: 7.1100, lng: 80.0200, maxCapacityMcm: 0, spillLevelPct: 80, normalFlowM3s: 28, name: { si: 'අත්තනගලු ඔය', en: 'Attanagalu Oya', ta: 'அத்தனகலு ஓயா' } },
  { id: 'menik_ganga', type: 'river', district: 'monaragala', lat: 6.4167, lng: 81.3333, maxCapacityMcm: 0, spillLevelPct: 82, normalFlowM3s: 16, name: { si: 'මැණික් ගඟ (කතරගම)', en: 'Menik Ganga (Kataragama)', ta: 'மாணிக்க கங்கை (கதிர்காமம்)' } },
];
