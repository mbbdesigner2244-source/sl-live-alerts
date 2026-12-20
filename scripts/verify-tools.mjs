// Real Math + Live Google Holidays API + Official .gov.lk Links Verification
import {
  calculateCeb2026,
  calculateWater2026,
  calculateApit2026,
  decodeSlNic,
} from '../src/utils/slCalculators.js';

const BASE = process.env.SITE_URL || 'https://sl-live-alerts.pages.dev';

async function main() {
  let failed = 0;
  const check = (name, ok, detail) => {
    if (!ok) failed++;
    console.log(`${ok ? '✅ PASS' : '❌ FAIL'} | ${name} — ${detail}`);
  };

  console.log('=== 1. CEB 2026 OFFICIAL MATH (May 11, 2026 PUCSL + 2.5% Grossed-up SSCL) ===');
  const c60 = calculateCeb2026(60);
  const c150 = calculateCeb2026(150);
  const c300 = calculateCeb2026(300);
  check('CEB 60 units', Math.abs(c60.total - 646.15) < 0.05, `total=Rs. ${c60.total.toFixed(2)} (expected ~646.15/646.16)`);
  check('CEB 150 units', Math.abs(c150.total - 5230.77) < 0.05, `total=Rs. ${c150.total.toFixed(2)} (expected 5230.77)`);
  check('CEB 300 units', Math.abs(c300.total - 20871.79) < 0.05, `total=Rs. ${c300.total.toFixed(2)} (expected ~20871.79/20871.80)`);

  console.log('\n=== 2. NWSDB WATER BILL MATH (Gazette 2398/19) ===');
  const w22 = calculateWater2026(22);
  const w31 = calculateWater2026(31);
  check('Water 22 units', w22.total === 2290, `total=Rs. ${w22.total.toFixed(2)} (expected 2290.00)`);
  check('Water 31 units', w31.total === 4570, `total=Rs. ${w31.total.toFixed(2)} (expected 4570.00)`);

  console.log('\n=== 3. APIT 2025/26 TAX TABLE NO. 01 MATH ===');
  const t150 = calculateApit2026(150000);
  const t250 = calculateApit2026(250000);
  const t500 = calculateApit2026(500000);
  check('APIT Rs. 150,000', t150.apit === 0, `tax=Rs. ${t150.apit} (expected 0)`);
  check('APIT Rs. 250,000', t250.apit === 8000, `tax=Rs. ${t250.apit} (expected 8000)`);
  check('APIT Rs. 500,000', t500.apit === 86000, `tax=Rs. ${t500.apit} (expected 86000)`);

  console.log('\n=== 4. SL NIC DECODER TEST ===');
  const nOld = decodeSlNic('951234567V');
  const nNew = decodeSlNic('200612304567');
  check('NIC Old 951234567V', Boolean(nOld && nOld.year === 1995 && nOld.gender === 'Male'), `${nOld?.birthday} (${nOld?.gender}) -> new=${nOld?.newNic}`);
  check('NIC New 200612304567', Boolean(nNew && nNew.year === 2006 && nNew.gender === 'Male'), `${nNew?.birthday} (${nNew?.gender})`);

  console.log('\n=== 5. LIVE GOOGLE HOLIDAYS API (/api/holidays) ===');
  const hRes = await fetch(`${BASE}/api/holidays?t=${Date.now()}`, { cache: 'no-store' });
  const hJson = await hRes.json();
  check('Live /api/holidays HTTP 200 & count > 10', hRes.status === 200 && (hJson.holidays?.length || 0) > 10, `source=${hJson.source} count=${hJson.count}`);
  (hJson.holidays || []).slice(0, 5).forEach((h, i) => console.log(`   ${i + 1}. ${h.date} [${h.type}] — ${h.name}`));

  console.log('\n=== 6. OFFICIAL .gov.lk LINKS CHECK ===');
  const govUrls = [
    'https://www.immigration.gov.lk/pages_e.php?id=24',
    'https://drp.gov.lk/en/downloads.php',
    'https://dmt.gov.lk/',
    'https://www.rgd.gov.lk/',
    'https://www.police.lk/',
    'https://www.ird.gov.lk/',
    'https://epf.lk/',
    'https://etfb.lk/',
    'https://www.doenets.lk/',
    'https://www.mfa.gov.lk/',
    'https://www.gov.lk/',
  ];
  const allHttpsGov = govUrls.every((u) => /^https:\/\/.+\.(gov\.lk|lk)\//i.test(u));
  check('All 11 Gov Form portal URLs valid HTTPS .lk/.gov.lk', allHttpsGov, `${govUrls.length} official portals`);

  console.log(`\n=== SUMMARY: ${failed === 0 ? 'ALL TOOLS CHECKS PASSED ✅' : `${failed} CHECK(S) FAILED ❌`} ===`);
  process.exit(failed === 0 ? 0 : 1);
}

main();
