import {
  DATASETS,
  socrataSafe,
  normalizeDot,
  normalizeCensusCarrier,
  isOosFlag,
} from './_fmcsa.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const { vin } = req.query;
    if (!vin) return res.status(400).json({ error: 'VIN is required' });
    const cleanVin = String(vin).trim().toUpperCase();

    // 1. NHTSA vPIC VIN Decode
    let nhtsaData = null;
    try {
      const nhtsaRes = await fetch(`https://vpic.nhtsa.dot.gov/api/vehicles/DecodeVinValues/${cleanVin}?format=json`);
      if (nhtsaRes.ok) {
        const json = await nhtsaRes.json();
        nhtsaData = json?.Results?.[0] || null;
      }
    } catch (e) {
      console.error('NHTSA error:', e.message);
    }

    // 2. Fetch live FMCSA inspections across SMS + MCMIS by VIN
    const [smsInsp, mcmisInsp] = await Promise.all([
      socrataSafe(DATASETS.SMS_INSP, [`upper(vin)='${cleanVin}'`, `upper(unit_vin)='${cleanVin}'`], 50),
      socrataSafe(DATASETS.MCMIS_INSP, [`upper(vin)='${cleanVin}'`], 50),
    ]);

    const inspMap = new Map();
    for (const row of [...mcmisInsp, ...smsInsp]) {
      const state = String(row.report_state || 'US').toUpperCase();
      const repNum = String(row.report_number || row.unique_id || row.inspection_id || '').toUpperCase();
      const key = `${state}-${repNum}`;
      if (!inspMap.has(key)) {
        inspMap.set(key, {
          ...row,
          unique_id: String(row.unique_id || row.inspection_id || ''),
          usdot_number: parseInt(normalizeDot(row.dot_number || row.usdot_number) || '0', 10),
          report_state: state,
          report_number: repNum,
          violations: [],
        });
      }
    }
    const inspections = [...inspMap.values()];

    // 3. Join 49 CFR violations
    const uids = [...new Set(inspections.map(i => i.unique_id).filter(Boolean))].slice(0, 25);
    if (uids.length > 0) {
      const uidIn = uids.map(u => `'${u}'`).join(',');
      const [smsViol, mcmisViol] = await Promise.all([
        socrataSafe(DATASETS.SMS_VIOL, [`unique_id in(${uidIn})`, `unique_id in(${uids.join(',')})`], 200),
        socrataSafe(DATASETS.MCMIS_VIOL, [`unique_id in(${uidIn})`, `inspection_id in(${uidIn})`], 200),
      ]);
      const byUid = new Map();
      for (const v of [...smsViol, ...mcmisViol]) {
        const key = String(v.unique_id || v.inspection_id || '');
        if (!byUid.has(key)) byUid.set(key, []);
        byUid.get(key).push({
          viol_code: v.viol_code || v.section || 'N/A',
          basic: v.basic || v.basic_desc || 'General FMCSA',
          description: v.section_desc || v.viol_desc || v.description || 'FMCSA 49 CFR Violation',
          oos: isOosFlag(v),
          severity_weight: parseInt(v.severity_weight || v.viol_weight || 0, 10),
        });
      }
      for (const insp of inspections) {
        insp.violations = byUid.get(insp.unique_id) || [];
      }
    }

    // 4. Resolve associated motor carriers
    const dots = [...new Set(inspections.map(i => normalizeDot(i.usdot_number)).filter(Boolean))];
    let associatedCarriers = [];
    if (dots.length > 0) {
      const dotIn = dots.slice(0, 15).map(d => `'${d}'`).join(',');
      const carrierRows = await socrataSafe(DATASETS.CENSUS, [
        `dot_number in(${dotIn})`,
        `dot_number in(${dots.slice(0, 15).join(',')})`,
      ], 20);
      associatedCarriers = carrierRows.map(normalizeCensusCarrier).filter(Boolean);
    }

    return res.status(200).json({
      vin: cleanVin,
      nhtsa: nhtsaData,
      inspections,
      associatedCarriers,
    });
  } catch (err) {
    console.error('API Error /api/vin-lookup:', err);
    return res.status(500).json({ error: err.message });
  }
}
