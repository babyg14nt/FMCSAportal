// Shared FMCSA Socrata Open Data Helper for Vercel Serverless Functions
// Uses official data.transportation.gov Socrata endpoints (no Supabase required)

const SOCRATA_BASE = 'https://data.transportation.gov/resource';

export const DATASETS = {
  CENSUS: 'az4n-8mr2',            // Company Census File (MCS-150)
  MOTUS_CARRIER: 'inys-ebih',     // Motus L&I Carrier (2026)
  LEGACY_CARRIER: '6eyk-hxee',    // Legacy L&I Carrier
  AUTH_HISTORY: 'yu5v-wbh6',      // Motus Authority History
  LEGACY_AUTH: '9mw4-x3tu',       // Legacy Authority History
  REVOCATIONS: 'wb4f-neki',       // Revocations / Suspensions
  ACTIVE_INS: 'c5y8-a4uz',        // Motus Active Insurance
  LEGACY_INS: 'qh9u-swkp',        // Legacy Active Insurance
  HIST_INS: '6sqe-dvqs',          // Motus Insurance History
  BOC3: '6snj-ed7q',              // BOC-3 Process Agents
  SMS_INSP: 'rbkj-cgst',          // SMS Input - Inspection
  MCMIS_INSP: 'fx4q-ay7w',        // MCMIS Vehicle Inspection File (newer)
  SMS_VIOL: '8mt8-2mdr',          // SMS Input - Violation
  MCMIS_VIOL: '876r-jsdb',        // Vehicle Inspections & Violations
  CITATIONS: 'qbt8-7vic',         // Inspections & Citations
  CRASHES: 'aayw-vxb3',           // FMCSA Crash File
};

function getHeaders() {
  const headers = { 'Accept': 'application/json' };
  if (process.env.SOCRATA_APP_TOKEN) {
    headers['X-App-Token'] = process.env.SOCRATA_APP_TOKEN;
  }
  return headers;
}

export async function socrataQuery(datasetId, params = {}, timeoutMs = 9000) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== null && v !== '') qs.set(k, String(v));
  });
  const url = `${SOCRATA_BASE}/${datasetId}.json?${qs.toString()}`;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { headers: getHeaders(), signal: controller.signal });
    if (!res.ok) return { ok: false, status: res.status, data: [] };
    const data = await res.json();
    return { ok: true, status: 200, data: Array.isArray(data) ? data : [] };
  } catch (err) {
    return { ok: false, status: 0, error: err.message, data: [] };
  } finally {
    clearTimeout(timer);
  }
}

export async function socrataSafe(datasetId, whereCandidates = [], limit = 25, orderBy = null) {
  for (const where of whereCandidates) {
    const params = { '$where': where, '$limit': limit };
    if (orderBy) params['$order'] = orderBy;
    const res = await socrataQuery(datasetId, params);
    if (res.ok && res.data.length > 0) return res.data;
  }
  return [];
}

export function buildDocketVariants(raw) {
  const clean = String(raw || '').toUpperCase().replace(/[^A-Z0-9]/g, '');
  const prefixMatch = clean.match(/^(MC|MX|FF)/);
  const prefix = prefixMatch ? prefixMatch[1] : 'MC';
  const digits = clean.replace(/^(MC|MX|FF)/, '').replace(/^0+/, '') || '0';
  const variants = new Set([
    `${prefix}${digits}`,
    `${prefix}-${digits}`,
    `${prefix}${digits.padStart(6, '0')}`,
    `${prefix}${digits.padStart(7, '0')}`,
    `${prefix}${digits.padStart(8, '0')}`,
    digits,
    digits.padStart(7, '0'),
    digits.padStart(8, '0'),
  ]);
  return [...variants];
}

export function normalizeDot(val) {
  return String(val || '').replace(/\D/g, '').replace(/^0+/, '') || '';
}

export function normalizeCensusCarrier(item) {
  if (!item) return null;
  const dot = normalizeDot(item.dot_number || item.usdot_number);
  const docket =
    item.mc_mx_ff_number ||
    item.mc_mx_number ||
    (item.docket_number ? (String(item.docket_number).match(/^(MC|MX|FF)/i) ? item.docket_number : `MC-${item.docket_number}`) : null);

  return {
    usdot_number: parseInt(dot || '0', 10),
    dot_number: dot,
    legal_name: item.legal_name || item.dba_name || 'UNKNOWN CARRIER',
    dba_name: item.dba_name || null,
    mc_mx_number: docket || null,
    owner_name: item.company_officer_1 || item.company_officer_2 || item.company_officer || null,
    company_officer_1: item.company_officer_1 || null,
    company_officer_2: item.company_officer_2 || null,
    phy_street: item.phy_street || '',
    phy_city: item.phy_city || '',
    phy_state: item.phy_state || '',
    phy_zip: item.phy_zip || '',
    mailing_street: item.carrier_mailing_street || item.mailing_street || '',
    mailing_city: item.carrier_mailing_city || item.mailing_city || '',
    mailing_state: item.carrier_mailing_state || item.mailing_state || '',
    mailing_zip: item.carrier_mailing_zip || item.mailing_zip || '',
    telephone: item.phone || item.telephone || item.cell_phone || null,
    cell_phone: item.cell_phone || null,
    fax: item.fax || null,
    email: item.email_address || item.email || null,
    power_units: parseInt(item.power_units || item.nbr_power_unit || 0, 10),
    drivers: parseInt(item.total_drivers || item.driver_total || 0, 10),
    carrier_operation: item.carrier_operation || 'Interstate',
    classdef: item.classdef || item.entity_type || 'CARRIER',
    entity_type: item.classdef || item.entity_type || 'CARRIER',
    safety_rating: item.safety_rating || item.rating || 'None / Not Rated',
    safety_rating_date: item.safety_rating_date || item.rating_date || null,
    status: item.status_code === 'A' ? 'ACTIVE' : (item.status_code === 'I' ? 'INACTIVE' : (item.status_code || 'UNKNOWN')),
    hm_flag: item.hm_ind || item.hm_flag || 'N',
    mcs150_date: item.mcs150_date || null,
    mcs150_mileage: item.mcs150_mileage || null,
    mcs150_mileage_year: item.mcs150_mileage_year || null,
    add_date: item.add_date || null,
    census_date: item.add_date || null,
    // LLC / Entity details
    entity_structure: inferEntityStructure(item.legal_name),
  };
}

function inferEntityStructure(name = '') {
  const u = String(name).toUpperCase();
  if (/\bLLC\b|L\.L\.C\./.test(u)) return 'LLC (Limited Liability Company)';
  if (/\bINC\b|\bCORP\b|CORPORATION/.test(u)) return 'Corporation (INC / CORP)';
  if (/\bLTD\b/.test(u)) return 'Limited Company (LTD)';
  if (/\bLP\b|\bLLP\b/.test(u)) return 'Partnership (LP / LLP)';
  return 'Sole Proprietorship / Other';
}

export function formatAuthorityAge(grantDateStr) {
  if (!grantDateStr) return null;
  const parsed = new Date(grantDateStr);
  if (Number.isNaN(parsed.getTime())) return null;
  const now = new Date();
  let years = now.getFullYear() - parsed.getFullYear();
  let months = now.getMonth() - parsed.getMonth();
  let days = now.getDate() - parsed.getDate();
  if (days < 0) {
    months -= 1;
    const prevMonth = new Date(now.getFullYear(), now.getMonth(), 0);
    days += prevMonth.getDate();
  }
  if (months < 0) {
    years -= 1;
    months += 12;
  }
  const totalDays = Math.floor((now - parsed) / (1000 * 60 * 60 * 24));
  return { years, months, days, totalDays, label: `${years}y ${months}m ${days}d`, grantDate: parsed.toISOString().split('T')[0] };
}

export function isOosFlag(row = {}) {
  for (const [k, v] of Object.entries(row)) {
    if (!/oos|out_of_service/i.test(k)) continue;
    const s = String(v ?? '').trim().toUpperCase();
    if (s === 'Y' || s === 'YES' || s === '1' || s === 'TRUE' || s === 'OOS') return true;
  }
  return false;
}
