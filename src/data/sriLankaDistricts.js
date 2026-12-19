export const SRI_LANKA_DISTRICTS = [
  { id: 'colombo', lat: 6.9271, lng: 79.8612, province: 'Western', name: { si: 'කොළඹ', en: 'Colombo', ta: 'கொழும்பு' } },
  { id: 'gampaha', lat: 7.0917, lng: 79.9999, province: 'Western', name: { si: 'ගම්පහ', en: 'Gampaha', ta: 'கம்பஹா' } },
  { id: 'kalutara', lat: 6.5854, lng: 79.9607, province: 'Western', name: { si: 'කළුතර', en: 'Kalutara', ta: 'களுத்துறை' } },
  { id: 'kandy', lat: 7.2906, lng: 80.6337, province: 'Central', name: { si: 'මහනුවර', en: 'Kandy', ta: 'கண்டி' } },
  { id: 'matale', lat: 7.4675, lng: 80.6234, province: 'Central', name: { si: 'මාතලේ', en: 'Matale', ta: 'மாத்தளை' } },
  { id: 'nuwara_eliya', lat: 6.9497, lng: 80.7891, province: 'Central', name: { si: 'නුවරඑළිය', en: 'Nuwara Eliya', ta: 'நுவரெலியா' } },
  { id: 'galle', lat: 6.0535, lng: 80.2210, province: 'Southern', name: { si: 'ගාල්ල', en: 'Galle', ta: 'காலி' } },
  { id: 'matara', lat: 5.9549, lng: 80.5550, province: 'Southern', name: { si: 'මාතර', en: 'Matara', ta: 'மாத்தறை' } },
  { id: 'hambantota', lat: 6.1429, lng: 81.1212, province: 'Southern', name: { si: 'හම්බන්තොට', en: 'Hambantota', ta: 'அம்பாந்தோட்டை' } },
  { id: 'jaffna', lat: 9.6615, lng: 80.0255, province: 'Northern', name: { si: 'යාපනය', en: 'Jaffna', ta: 'யாழ்ப்பாணம்' } },
  { id: 'kilinochchi', lat: 9.3803, lng: 80.3770, province: 'Northern', name: { si: 'කිලිනොච්චි', en: 'Kilinochchi', ta: 'கிளிநொச்சி' } },
  { id: 'mannar', lat: 8.9810, lng: 79.9044, province: 'Northern', name: { si: 'මන්නාරම', en: 'Mannar', ta: 'மன்னார்' } },
  { id: 'vavuniya', lat: 8.7542, lng: 80.4982, province: 'Northern', name: { si: 'වවුනියාව', en: 'Vavuniya', ta: 'வவுனியா' } },
  { id: 'mullaitivu', lat: 9.2671, lng: 80.8142, province: 'Northern', name: { si: 'මුලතිව්', en: 'Mullaitivu', ta: 'முல்லைத்தீவு' } },
  { id: 'batticaloa', lat: 7.7310, lng: 81.6747, province: 'Eastern', name: { si: 'මඩකලපුව', en: 'Batticaloa', ta: 'மட்டக்களப்பு' } },
  { id: 'ampara', lat: 7.2975, lng: 81.6720, province: 'Eastern', name: { si: 'අම්පාර', en: 'Ampara', ta: 'அம்பாறை' } },
  { id: 'trincomalee', lat: 8.5874, lng: 81.2152, province: 'Eastern', name: { si: 'ත්‍රිකුණාමලය', en: 'Trincomalee', ta: 'திருகோணமலை' } },
  { id: 'kurunegala', lat: 7.4863, lng: 80.3647, province: 'North Western', name: { si: 'කුරුණෑගල', en: 'Kurunegala', ta: 'குருநாகல்' } },
  { id: 'puttalam', lat: 8.0362, lng: 79.8283, province: 'North Western', name: { si: 'පුත්තලම', en: 'Puttalam', ta: 'புத்தளம்' } },
  { id: 'anuradhapura', lat: 8.3114, lng: 80.4037, province: 'North Central', name: { si: 'අනුරාධපුරය', en: 'Anuradhapura', ta: 'அனுராதபுரம்' } },
  { id: 'polonnaruwa', lat: 7.9403, lng: 81.0188, province: 'North Central', name: { si: 'පොළොන්නරුව', en: 'Polonnaruwa', ta: 'பொலன்னறுவை' } },
  { id: 'badulla', lat: 6.9934, lng: 81.0550, province: 'Uva', name: { si: 'බදුල්ල', en: 'Badulla', ta: 'பதுளை' } },
  { id: 'monaragala', lat: 6.8728, lng: 81.3507, province: 'Uva', name: { si: 'මොණරාගල', en: 'Monaragala', ta: 'மொணராகலை' } },
  { id: 'ratnapura', lat: 6.6828, lng: 80.3992, province: 'Sabaragamuwa', name: { si: 'රත්නපුර', en: 'Ratnapura', ta: 'இரத்தினபுரி' } },
  { id: 'kegalle', lat: 7.2513, lng: 80.3464, province: 'Sabaragamuwa', name: { si: 'කෑගල්ල', en: 'Kegalle', ta: 'கேகாலை' } },
];

export function getDistrictById(id) {
  return SRI_LANKA_DISTRICTS.find((d) => d.id === id) || SRI_LANKA_DISTRICTS[0];
}
