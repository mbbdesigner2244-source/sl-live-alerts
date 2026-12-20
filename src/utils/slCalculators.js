// Verified Official 2026 Sri Lanka Calculators (Single Source of Truth)
// Used by BOTH UI components and scripts/verify-tools.mjs

// 1. CEB / EDL & LECO Domestic Tariff (Effective May 11, 2026 — PUCSL Official)
export function calculateCeb2026(unitsRaw, days = 30) {
  const units = Math.max(0, Math.round(Number(unitsRaw) || 0));
  const d = Math.max(1, Number(days) || 30);
  const scale = d / 30;
  const u30 = units / scale;

  let energy = 0;
  let fixed = 0;
  let band = 'Band 1 (0–60)';
  const breakdown = [];

  if (u30 <= 30) {
    energy = units * 5.0;
    fixed = 80 * scale;
    breakdown.push({ label: '0–30 kWh', units, rate: 5.0, amount: energy });
  } else if (u30 <= 60) {
    const b1 = Math.round(30 * scale);
    const b2 = units - b1;
    energy = b1 * 5.0 + b2 * 9.0;
    fixed = 210 * scale;
    breakdown.push({ label: '0–30 kWh', units: b1, rate: 5.0, amount: b1 * 5.0 });
    breakdown.push({ label: '31–60 kWh', units: b2, rate: 9.0, amount: b2 * 9.0 });
  } else if (u30 <= 180) {
    band = 'Band 2 (61–180)';
    const b1 = Math.round(60 * scale);
    const b2 = Math.min(Math.round(30 * scale), Math.max(0, units - b1));
    const b3 = Math.min(Math.round(30 * scale), Math.max(0, units - b1 - b2));
    const b4 = Math.max(0, units - b1 - b2 - b3);
    energy = b1 * 14.0 + b2 * 20.0 + b3 * 28.0 + b4 * 44.0;
    fixed = (u30 <= 90 ? 400 : u30 <= 120 ? 1000 : 1500) * scale;
    breakdown.push({ label: '0–60 kWh', units: b1, rate: 14.0, amount: b1 * 14.0 });
    if (b2 > 0) breakdown.push({ label: '61–90 kWh', units: b2, rate: 20.0, amount: b2 * 20.0 });
    if (b3 > 0) breakdown.push({ label: '91–120 kWh', units: b3, rate: 28.0, amount: b3 * 28.0 });
    if (b4 > 0) breakdown.push({ label: '121–180 kWh', units: b4, rate: 44.0, amount: b4 * 44.0 });
  } else {
    band = 'Band 3 (180+)';
    const b1 = Math.round(180 * scale);
    const b2 = Math.max(0, units - b1);
    energy = b1 * 32.5 + b2 * 100.0;
    fixed = 2500 * scale;
    breakdown.push({ label: '0–180 kWh', units: b1, rate: 32.5, amount: b1 * 32.5 });
    if (b2 > 0) breakdown.push({ label: '180+ kWh', units: b2, rate: 100.0, amount: b2 * 100.0 });
  }

  const subtotal = energy + fixed;
  // Grossed-up 2.5% SSCL: subtotal / 97.5 * 2.5
  const sscl = (subtotal / 97.5) * 2.5;
  const total = subtotal + sscl;
  const isCliff = (u30 >= 55 && u30 <= 60) || (u30 >= 175 && u30 <= 180);

  return {
    units,
    band,
    energy: Number(energy.toFixed(2)),
    fixed: Number(fixed.toFixed(2)),
    subtotal: Number(subtotal.toFixed(2)),
    sscl: Number(sscl.toFixed(2)),
    total: Number(total.toFixed(2)),
    isCliff,
    breakdown,
  };
}

// 2. NWSDB Water Bill (Official Gazette 2398/19 Cascading Blocks)
export function calculateWater2026(unitsRaw, hasSewerage = false) {
  const u = Math.max(0, Math.round(Number(unitsRaw) || 0));
  const tiers = [
    { label: '0–5', size: 5, rate: 50 },
    { label: '6–10', size: 5, rate: 70 },
    { label: '11–15', size: 5, rate: 90 },
    { label: '16–20', size: 5, rate: 100 },
    { label: '21–25', size: 5, rate: 120 },
    { label: '26–30', size: 5, rate: 150 },
    { label: '31–40', size: 10, rate: 170 },
    { label: '41–50', size: 10, rate: 195 },
    { label: '51–75', size: 25, rate: 225 },
    { label: '75+', size: Infinity, rate: 270 },
  ];

  let rem = u;
  let usageCharge = 0;
  const breakdown = [];
  for (const t of tiers) {
    if (rem <= 0) break;
    const take = Math.min(rem, t.size);
    const amt = take * t.rate;
    usageCharge += amt;
    breakdown.push({ label: `${t.label} units`, units: take, rate: t.rate, amount: amt });
    rem -= take;
  }

  let serviceCharge = 300;
  if (u <= 15) serviceCharge = 300;
  else if (u <= 20) serviceCharge = 400;
  else if (u <= 25) serviceCharge = 500;
  else if (u <= 30) serviceCharge = 600;
  else if (u <= 40) serviceCharge = 1500;
  else if (u <= 50) serviceCharge = 3000;
  else if (u <= 75) serviceCharge = 3500;
  else serviceCharge = 4500;

  const sewerage = hasSewerage ? Math.round((usageCharge + serviceCharge) * 0.25) : 0;
  const total = usageCharge + serviceCharge + sewerage;
  return { units: u, usageCharge, serviceCharge, sewerage, total, breakdown };
}

// 3. IRD APIT Tax Table No. 01 (2025/2026 — Rs. 150,000 monthly tax-free) + EPF/ETF
export function calculateApit2026(grossRaw) {
  const gross = Math.max(0, Number(grossRaw) || 0);
  let apit = 0;
  if (gross <= 150000) apit = 0;
  else if (gross <= 233333) apit = gross * 0.06 - 9000;
  else if (gross <= 275000) apit = gross * 0.18 - 37000;
  else if (gross <= 316667) apit = gross * 0.24 - 53500;
  else if (gross <= 358333) apit = gross * 0.30 - 72500;
  else apit = gross * 0.36 - 94000;

  apit = Math.max(0, Math.round(apit));
  const epfEmployee = Math.round(gross * 0.08);
  const epfEmployer = Math.round(gross * 0.12);
  const etfEmployer = Math.round(gross * 0.03);
  const netPay = gross - epfEmployee - apit;
  return {
    gross,
    apit,
    annualTax: apit * 12,
    epfEmployee,
    epfEmployer,
    etfEmployer,
    netPay,
  };
}

// 4. Sri Lanka NIC Decoder (Old 9+V/X & New 12-digit)
const SL_MONTH_DAYS = [
  { name: 'January', days: 31 },
  { name: 'February', days: 29 }, // SL NIC always uses 366-day calendar
  { name: 'March', days: 31 },
  { name: 'April', days: 30 },
  { name: 'May', days: 31 },
  { name: 'June', days: 30 },
  { name: 'July', days: 31 },
  { name: 'August', days: 31 },
  { name: 'September', days: 30 },
  { name: 'October', days: 31 },
  { name: 'November', days: 30 },
  { name: 'December', days: 31 },
];

export function decodeSlNic(nicRaw = '') {
  const clean = String(nicRaw || '').trim().toUpperCase();
  let year = 0;
  let dayCode = 0;
  let format = '';
  let oldNic = '';
  let newNic = '';

  if (/^\d{9}[VX]$/.test(clean)) {
    format = 'old';
    year = 1900 + Number(clean.slice(0, 2));
    dayCode = Number(clean.slice(2, 5));
    oldNic = clean;
    newNic = `${year}${clean.slice(2, 5)}0${clean.slice(5, 9)}`;
  } else if (/^\d{12}$/.test(clean)) {
    format = 'new';
    year = Number(clean.slice(0, 4));
    dayCode = Number(clean.slice(4, 7));
    newNic = clean;
    if (year >= 1900 && year < 2000) {
      oldNic = `${String(year).slice(2)}${clean.slice(4, 7)}${clean.slice(8, 12)}V`;
    }
  } else {
    return null;
  }

  const gender = dayCode > 500 ? 'Female' : 'Male';
  let dayOfYear = dayCode > 500 ? dayCode - 500 : dayCode;
  if (dayOfYear < 1 || dayOfYear > 366) return null;

  let monthIdx = 0;
  let day = dayOfYear;
  for (let i = 0; i < SL_MONTH_DAYS.length; i++) {
    if (day <= SL_MONTH_DAYS[i].days) {
      monthIdx = i;
      break;
    }
    day -= SL_MONTH_DAYS[i].days;
  }

  const isoDate = `${year}-${String(monthIdx + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  const weekday = new Intl.DateTimeFormat('en-GB', { weekday: 'long' }).format(new Date(Date.UTC(year, monthIdx, day)));
  const now = new Date();
  let age = now.getFullYear() - year;
  const mDiff = now.getMonth() - monthIdx;
  if (mDiff < 0 || (mDiff === 0 && now.getDate() < day)) age--;

  return {
    nic: clean,
    format,
    year,
    month: SL_MONTH_DAYS[monthIdx].name,
    monthNum: monthIdx + 1,
    day,
    birthday: isoDate,
    weekday,
    gender,
    age,
    oldNic,
    newNic,
  };
}
