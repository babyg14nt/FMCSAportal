import {
  DATASETS,
  socrataSafe,
  socrataQuery,
  buildDocketVariants,
  normalizeDot,
  normalizeCensusCarrier,
} from './_fmcsa.js';

const apiCache = new Map();
const CACHE_TTL = 1000 * 60 * 10; // 10 minutes

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const { query = '', state = '', status = '', type = '', limit = 25, page = 1 } = req.query;
    const cleanQ = String(query || '').trim();

    let results = [];
    let searchMode = 'ALL';
    let dataSource = 'Live FMCSA Open Data (data.transportation.gov)';

    if (!cleanQ) {
      // Return recent active carriers from Census if no query given
      const rows = await socrataSafe(
        DATASETS.CENSUS,
        [state ? `phy_state='${state.toUpperCase()}'` : `status_code='A'`],
        25
      );
      results = rows.map(normalizeCensusCarrier).filter(Boolean);
    } else {
      const cacheKey = `q_${cleanQ.toUpperCase()}_${state}_${status}_${type}`;
      const cached = apiCache.get(cacheKey);
      if (cached && Date.now() - cached.ts < CACHE_TTL) {
        results = cached.data;
        searchMode = cached.mode;
        dataSource = 'Cached Live FMCSA Open Data';
      } else {
        const upperQ = cleanQ.toUpperCase();

        // 1. EMAIL ADDRESS SEARCH
        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanQ)) {
          searchMode = 'EMAIL';
          const emailRows = await socrataSafe(DATASETS.CENSUS, [
            `upper(email_address)='${upperQ}'`,
            `upper(email_address) like '%${upperQ}%'`,
          ], 25);
          results = emailRows.map(normalizeCensusCarrier).filter(Boolean);
          if (results.length === 0) {
            const qRes = await socrataQuery(DATASETS.CENSUS, { '$q': cleanQ, '$limit': 20 });
            results = qRes.data.map(normalizeCensusCarrier).filter(Boolean);
          }
        }
        // 2. 17-CHARACTER VIN SEARCH
        else if (/^[A-HJ-NPR-Z0-9]{17}$/i.test(upperQ)) {
          searchMode = 'VIN';
          const [smsInsp, mcmisInsp] = await Promise.all([
            socrataSafe(DATASETS.SMS_INSP, [`upper(vin)='${upperQ}'`, `upper(unit_vin)='${upperQ}'`], 25),
            socrataSafe(DATASETS.MCMIS_INSP, [`upper(vin)='${upperQ}'`], 25),
          ]);
          const dots = [...new Set(
            [...smsInsp, ...mcmisInsp]
              .map(i => normalizeDot(i.dot_number || i.usdot_number))
              .filter(Boolean)
          )];
          if (dots.length > 0) {
            const inList = dots.slice(0, 15).map(d => `'${d}'`).join(',');
            const carrierRows = await socrataSafe(DATASETS.CENSUS, [
              `dot_number in(${inList})`,
              `dot_number in(${dots.slice(0, 15).join(',')})`,
            ], 20);
            results = carrierRows.map(normalizeCensusCarrier).filter(Boolean);
          }
        }
        // 3. MC / MX / FF DOCKET SEARCH
        else if (/^(MC|MX|FF)[-\s]?\d{3,8}$/i.test(cleanQ) || (/^\d{5,7}$/.test(cleanQ) && upperQ.startsWith('MC'))) {
          searchMode = 'MC';
          const variants = buildDocketVariants(cleanQ);
          const inList = variants.map(v => `'${v}'`).join(',');
          const [motusRows, legacyRows] = await Promise.all([
            socrataSafe(DATASETS.MOTUS_CARRIER, [`docket_number in(${inList})`], 15),
            socrataSafe(DATASETS.LEGACY_CARRIER, [`docket_number in(${inList})`], 15),
          ]);
          const dots = [...new Set(
            [...motusRows, ...legacyRows].map(r => normalizeDot(r.dot_number)).filter(Boolean)
          )];
          if (dots.length > 0) {
            const dotIn = dots.map(d => `'${d}'`).join(',');
            const censusRows = await socrataSafe(DATASETS.CENSUS, [
              `dot_number in(${dotIn})`,
              `dot_number in(${dots.join(',')})`,
            ], 20);
            results = censusRows.map(normalizeCensusCarrier).filter(Boolean);
          }
        }
        // 4. NUMERIC USDOT (or fallback MC check if not found as DOT)
        else if (/^\d{3,9}$/.test(cleanQ)) {
          searchMode = 'USDOT';
          const dot = normalizeDot(cleanQ);
          const censusRows = await socrataSafe(DATASETS.CENSUS, [
            `dot_number='${dot}'`,
            `dot_number=${dot}`,
            `dot_number='${dot.padStart(8, '0')}'`,
          ], 10);
          results = censusRows.map(normalizeCensusCarrier).filter(Boolean);

          // If not found as USDOT, automatically try as MC docket number
          if (results.length === 0) {
            const variants = buildDocketVariants(`MC${dot}`);
            const inList = variants.map(v => `'${v}'`).join(',');
            const [motusRows, legacyRows] = await Promise.all([
              socrataSafe(DATASETS.MOTUS_CARRIER, [`docket_number in(${inList})`], 10),
              socrataSafe(DATASETS.LEGACY_CARRIER, [`docket_number in(${inList})`], 10),
            ]);
            const dots = [...new Set(
              [...motusRows, ...legacyRows].map(r => normalizeDot(r.dot_number)).filter(Boolean)
            )];
            if (dots.length > 0) {
              searchMode = 'MC';
              const dotIn = dots.map(d => `'${d}'`).join(',');
              const mcCensus = await socrataSafe(DATASETS.CENSUS, [
                `dot_number in(${dotIn})`,
                `dot_number in(${dots.join(',')})`,
              ], 15);
              results = mcCensus.map(normalizeCensusCarrier).filter(Boolean);
            }
          }
        }
        // 5. PHONE NUMBER SEARCH
        else if (/^[\d\s()+\-.]{10,}$/.test(cleanQ) && cleanQ.replace(/\D/g, '').length >= 10) {
          searchMode = 'PHONE';
          const digits = cleanQ.replace(/\D/g, '').slice(-10);
          const pRows = await socrataSafe(DATASETS.CENSUS, [
            `phone like '%${digits}%'`,
            `cell_phone like '%${digits}%'`,
          ], 25);
          results = pRows.map(normalizeCensusCarrier).filter(Boolean);
        }
        // 6. LEGAL NAME / DBA / CITY SEARCH
        else {
          searchMode = 'NAME';
          const escaped = upperQ.replace(/'/g, "''");
          const nameRows = await socrataSafe(DATASETS.CENSUS, [
            `upper(legal_name) like '%${escaped}%' OR upper(dba_name) like '%${escaped}%'`,
            `upper(phy_city) like '%${escaped}%'`,
          ], 25);
          results = nameRows.map(normalizeCensusCarrier).filter(Boolean);
        }

        apiCache.set(cacheKey, { ts: Date.now(), data: results, mode: searchMode });
      }
    }

    // Apply optional filters
    if (state) {
      results = results.filter(c => (c.phy_state || '').toUpperCase() === state.toUpperCase());
    }
    if (status) {
      results = results.filter(c => (c.safety_rating || '').toLowerCase().includes(status.toLowerCase()));
    }
    if (type) {
      results = results.filter(c => (c.carrier_operation || '').toLowerCase().includes(type.toLowerCase()));
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 25));
    const paginated = results.slice((pageNum - 1) * limitNum, pageNum * limitNum);

    return res.status(200).json({
      carriers: paginated,
      total: results.length,
      page: pageNum,
      limit: limitNum,
      searchMode,
      apiStatus: {
        source: dataSource,
        mode: searchMode,
        warning: null,
        hasAppToken: !!process.env.SOCRATA_APP_TOKEN,
      },
    });
  } catch (err) {
    console.error('API Error /api/carriers:', err);
    return res.status(500).json({ error: err.message, carriers: [], total: 0 });
  }
}
