import {
  DATASETS,
  socrataSafe,
  socrataQuery,
  normalizeDot,
  normalizeCensusCarrier,
  formatAuthorityAge,
  isOosFlag,
} from './_fmcsa.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const { dot } = req.query;
    const dotStr = normalizeDot(dot);
    if (!dotStr) return res.status(400).json({ error: 'Valid USDOT number is required' });
    const dotPadded = dotStr.padStart(8, '0');

    // Run all official FMCSA Socrata queries in parallel
    const [
      censusRows,
      motusCarrierRows,
      authHistoryRows,
      revocationRows,
      activeInsRows,
      legacyInsRows,
      histInsRows,
      boc3Rows,
      smsInspRows,
      mcmisInspRows,
      crashRows,
    ] = await Promise.all([
      socrataSafe(DATASETS.CENSUS, [`dot_number='${dotStr}'`, `dot_number=${dotStr}`, `dot_number='${dotPadded}'`], 1),
      socrataSafe(DATASETS.MOTUS_CARRIER, [`dot_number='${dotStr}'`, `dot_number='${dotPadded}'`], 5),
      socrataSafe(DATASETS.AUTH_HISTORY, [`dot_number='${dotStr}'`, `dot_number='${dotPadded}'`], 50),
      socrataSafe(DATASETS.REVOCATIONS, [`dot_number='${dotStr}'`, `dot_number='${dotPadded}'`], 30),
      socrataSafe(DATASETS.ACTIVE_INS, [`dot_number='${dotStr}'`, `dot_number='${dotPadded}'`], 25),
      socrataSafe(DATASETS.LEGACY_INS, [`dot_number='${dotStr}'`, `dot_number='${dotPadded}'`], 25),
      socrataSafe(DATASETS.HIST_INS, [`dot_number='${dotStr}'`, `dot_number='${dotPadded}'`], 30),
      socrataSafe(DATASETS.BOC3, [`dot_number='${dotStr}'`, `dot_number='${dotPadded}'`], 5),
      socrataSafe(DATASETS.SMS_INSP, [`dot_number='${dotStr}'`, `dot_number=${dotStr}`], 50),
      socrataSafe(DATASETS.MCMIS_INSP, [`dot_number='${dotStr}'`, `dot_number=${dotStr}`, `dot_number='${dotPadded}'`], 50),
      socrataSafe(DATASETS.CRASHES, [`dot_number='${dotStr}'`, `dot_number=${dotStr}`], 30),
    ]);

    const censusItem = censusRows[0] || null;
    const motusItem = motusCarrierRows[0] || null;
    const carrier = normalizeCensusCarrier(censusItem || motusItem || { dot_number: dotStr });

    // Merge inspections from both SMS and MCMIS feeds and deduplicate by report_state + report_number
    const inspMap = new Map();
    for (const row of [...mcmisInspRows, ...smsInspRows]) {
      const state = String(row.report_state || 'US').toUpperCase();
      const repNum = String(row.report_number || row.unique_id || row.inspection_id || '').toUpperCase();
      const key = `${state}-${repNum}`;
      if (!inspMap.has(key)) {
        inspMap.set(key, {
          ...row,
          unique_id: String(row.unique_id || row.inspection_id || ''),
          report_state: state,
          report_number: repNum,
          insp_date: row.insp_date || '',
          insp_level_id: row.insp_level_id ? `Level ${row.insp_level_id}` : 'Level 3',
          viol_total: parseInt(row.viol_total || 0, 10),
          oos_total: parseInt(row.oos_total || 0, 10),
          driver_oos_total: parseInt(row.driver_oos_total || 0, 10),
          vehicle_oos_total: parseInt(row.vehicle_oos_total || 0, 10),
          vin: row.vin || row.unit_vin || null,
          violations: [],
        });
      }
    }
    const mergedInspections = [...inspMap.values()].sort((a, b) =>
      String(b.insp_date || '').localeCompare(String(a.insp_date || ''))
    );

    // Join detailed 49 CFR violation lines from 8mt8-2mdr and 876r-jsdb
    const uids = [...new Set(mergedInspections.map(i => i.unique_id).filter(Boolean))].slice(0, 25);
    let violations = [];
    if (uids.length > 0) {
      const uidIn = uids.map(u => `'${u}'`).join(',');
      const [smsViol, mcmisViol] = await Promise.all([
        socrataSafe(DATASETS.SMS_VIOL, [`unique_id in(${uidIn})`, `unique_id in(${uids.join(',')})`], 200),
        socrataSafe(DATASETS.MCMIS_VIOL, [`unique_id in(${uidIn})`, `inspection_id in(${uidIn})`], 200),
      ]);
      violations = [...smsViol, ...mcmisViol];
      const byUid = new Map();
      for (const v of violations) {
        const key = String(v.unique_id || v.inspection_id || '');
        if (!byUid.has(key)) byUid.set(key, []);
        byUid.get(key).push({
          viol_code: v.viol_code || v.section || v.code || 'N/A',
          basic: v.basic || v.basic_desc || 'General FMCSA',
          description: v.section_desc || v.viol_desc || v.description || 'FMCSA 49 CFR Violation',
          oos: isOosFlag(v),
          severity_weight: parseInt(v.severity_weight || v.viol_weight || 0, 10),
          unit: v.viol_unit || v.viol_unit_desc || 'Vehicle/Driver',
        });
      }
      for (const insp of mergedInspections) {
        insp.violations = byUid.get(insp.unique_id) || [];
      }
    }

    // Authority grant date & age calculation
    const grantDates = authHistoryRows
      .map(r => r.orig_served_date || r.final_authority_date || r.grant_date || r.disp_served_date)
      .filter(Boolean)
      .sort();
    const earliestGrant = grantDates[0] || carrier.add_date || null;
    const authorityAge = formatAuthorityAge(earliestGrant);

    const activePolicies = [...activeInsRows, ...legacyInsRows];

    return res.status(200).json({
      carrier,
      authority: {
        usdot_number: parseInt(dotStr, 10),
        common_authority: motusItem?.common_stat || motusItem?.common_authority_status || (carrier.status === 'ACTIVE' ? 'ACTIVE' : 'INACTIVE'),
        contract_authority: motusItem?.contract_stat || 'NONE',
        broker_authority: motusItem?.broker_stat || 'NONE',
        authority_granted_date: earliestGrant,
        authority_age: authorityAge,
        bipd_required: activePolicies[0]?.bipd_req_amt || motusItem?.bipd_req || '$750,000',
        bipd_on_file: activePolicies[0]?.bipd_file_amt || motusItem?.bipd_file || '$0',
        insurance_provider: activePolicies[0]?.name_company || activePolicies[0]?.ins_name || 'On File / Check L&I',
        policy_number: activePolicies[0]?.policy_no || null,
        revocations: revocationRows,
        history: authHistoryRows,
      },
      insurance: {
        active: activePolicies,
        history: histInsRows,
      },
      boc3: boc3Rows,
      inspections: mergedInspections,
      violationsTotal: violations.length,
      crashes: crashRows,
      safety: {
        usdot_number: parseInt(dotStr, 10),
        safety_rating: carrier.safety_rating,
        safety_rating_date: carrier.safety_rating_date,
        total_inspections: mergedInspections.length,
        total_violations: mergedInspections.reduce((s, i) => s + (i.viol_total || 0), 0),
        total_oos: mergedInspections.reduce((s, i) => s + (i.oos_total || 0), 0),
      },
      dataSourceNote: 'Live FMCSA Open Data (Census + Motus L&I + SMS/MCMIS + Crashes)',
    });
  } catch (err) {
    console.error('API Error /api/carrier-detail:', err);
    return res.status(500).json({ error: err.message });
  }
}
