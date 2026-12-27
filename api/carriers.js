import {
  DATASETS,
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

  const errors = [];

  async function tryQuery(datasetId, params) {
    const r = await socrataQuery(datasetId, params, 12000);
    if (!r.ok) {
      errors.push(`${datasetId}: HTTP ${r.status}${r.error ? ' ' + r.error : ''}`);
      return [];
    }
    return r.data;
  }

  try {
    const { query = '', state = '', status = '', type = '', limit = 25, page = 1 } = req.query;
    const cleanQ = String(query || '').trim();

    let results = [];
    let searchMode = 'ALL';
    let dataSource = 'Live FMCSA Open Data (data.transportation.gov)';

    if (!cleanQ) {
      const rows = await tryQuery(DATASETS.CENSUS, {
        ...(state ? { phy_state: state.toUpperCase() } : { status_code: 'A' }),
        '$limit': 25,
      });
      results = rows.map(normalizeCensusCarrier).filter(Boolean);
    } else {
      const cacheKey = `q_${cleanQ.toUpperCase()}_${state}_${status}_${type}`;
      const cached = apiCache.get(cacheKey);
      if (cached && cached.data.length > 0 && Date.now() - cached.ts < CACHE_TTL) {
        results = cached.data;
        searchMode = cached.mode;
        dataSource = 'Cached Live FMCSA Open Data';
      } else {
        const upperQ = cleanQ.toUpperCase();

        // 1. EMAIL ADDRESS SEARCH
        if (/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanQ)) {
          searchMode = 'EMAIL';
          let rows = await tryQuery(DATASETS.CENSUS, {
            '$where': `upper(email_address)='${upperQ}'`,
            '$limit': 25,
          });
          if (rows.length === 0) {
            rows = await tryQuery(DATASETS.CENSUS, { '$q': cleanQ, '$limit': 20 });
          }
          results = rows.map(normalizeCensusCarrier).filter(Boolean);
        }
        // 2. 17-CHARACTER VIN SEARCH
        else if (/^[A-HJ-NPR-Z0-9]{17}$/i.test(upperQ)) {
          searchMode = 'VIN';
          const [smsInsp, mcmisInsp] = await Promise.all([
            tryQuery(DATASETS.SMS_INSP, { '$where': `upper(vin)='${upperQ}'`, '$limit': 25 }),
            tryQuery(DATASETS.MCMIS_INSP, { '$where': `upper(vin)='${upperQ}'`, '$limit': 25 }),
          ]);
          const dots = [...new Set(
            [...smsInsp, ...mcmisInsp]
              .map(i => normalizeDot(i.dot_number || i.usdot_number))
              .filter(Boolean)
          )];
          if (dots.length > 0) {
            const inList = dots.slice(0, 15).map(d => `'${d}'`).join(',');
            const rows = await tryQuery(DATASETS.CENSUS, {
              '$where': `dot_number in(${inList})`,
              '$limit': 20,
            });
            results = rows.map(normalizeCensusCarrier).filter(Boolean);
          }
        }
        // 3. MC / MX / FF DOCKET SEARCH
        else if (/^(MC|MX|FF)[-\s]?\d{3,8}$/i.test(cleanQ)) {
          searchMode = 'MC';
          const variants = buildDocketVariants(cleanQ);
          const inList = variants.map(v => `'${v}'`).join(',');
          const [motusRows, legacyRows] = await Promise.all([
            tryQuery(DATASETS.MOTUS_CARRIER, { '$where': `docket_number in(${inList})`, '$limit': 15 }),
            tryQuery(DATASETS.LEGACY_CARRIER, { '$where': `docket_number in(${inList})`, '$limit': 15 }),
          ]);
          const dots = [...new Set(
            [...motusRows, ...legacyRows].map(r => normalizeDot(r.dot_number)).filter(Boolean)
          )];
          if (dots.length > 0) {
            const dotIn = dots.map(d => `'${d}'`).join(',');
            const rows = await tryQuery(DATASETS.CENSUS, {
              '$where': `dot_number in(${dotIn})`,
              '$limit': 20,
            });
            results = rows.map(normalizeCensusCarrier).filter(Boolean);
          }
        }
        // 4. NUMERIC USDOT (with automatic MC fallback)
        else if (/^\d{3,9}$/.test(cleanQ)) {
          searchMode = 'USDOT';
          const dot = normalizeDot(cleanQ);

          // Direct field match first (works regardless of text/number column type)
          let rows = await tryQuery(DATASETS.CENSUS, { dot_number: dot, '$limit': 10 });
          if (rows.length === 0) {
            rows = await tryQuery(DATASETS.CENSUS, { dot_number: dot.padStart(8, '0'), '$limit': 10 });
          }
          if (rows.length === 0) {
            rows = await tryQuery(DATASETS.CENSUS, { '$q': dot, '$limit': 10 });
            rows = rows.filter(r => normalizeDot(r.dot_number) === dot);
          }
          results = rows.map(normalizeCensusCarrier).filter(Boolean);

          // Fallback to MC docket lookup if not found as USDOT
          if (results.length === 0) {
            const variants = buildDocketVariants(`MC${dot}`);
            const inList = variants.map(v => `'${v}'`).join(',');
            const [motusRows, legacyRows] = await Promise.all([
              tryQuery(DATASETS.MOTUS_CARRIER, { '$where': `docket_number in(${inList})`, '$limit': 10 }),
              tryQuery(DATASETS.LEGACY_CARRIER, { '$where': `docket_number in(${inList})`, '$limit': 10 }),
            ]);
            const dots = [...new Set(
              [...motusRows, ...legacyRows].map(r => normalizeDot(r.dot_number)).filter(Boolean)
            )];
            if (dots.length > 0) {
              searchMode = 'MC';
              const mcRows = await tryQuery(DATASETS.CENSUS, {
                dot_number: dots[0],
                '$limit': 15,
              });
              results = mcRows.map(normalizeCensusCarrier).filter(Boolean);
            }
          }
        }
        // 5. PHONE NUMBER SEARCH
        else if (/^[\d\s()+\-.]{10,}$/.test(cleanQ) && cleanQ.replace(/\D/g, '').length >= 10) {
          searchMode = 'PHONE';
          const digits = cleanQ.replace(/\D/g, '').slice(-10);
          const rows = await tryQuery(DATASETS.CENSUS, {
            '$where': `phone like '%${digits}%' OR cell_phone like '%${digits}%'`,
            '$limit': 25,
          });
          results = rows.map(normalizeCensusCarrier).filter(Boolean);
        }
        // 6. LEGAL NAME / DBA / CITY SEARCH
        else {
          searchMode = 'NAME';
          const escaped = upperQ.replace(/'/g, "''");
          let rows = await tryQuery(DATASETS.CENSUS, {
            '$where': `upper(legal_name) like '%${escaped}%' OR upper(dba_name) like '%${escaped}%'`,
            '$limit': 25,
          });
          if (rows.length === 0) {
            rows = await tryQuery(DATASETS.CENSUS, { '$q': cleanQ, '$limit': 25 });
          }
          results = rows.map(normalizeCensusCarrier).filter(Boolean);
        }

        // Only cache non-empty results!
        if (results.length > 0) {
          apiCache.set(cacheKey, { ts: Date.now(), data: results, mode: searchMode });
        }
      }
    }

    if (state) results = results.filter(c => (c.phy_state || '').toUpperCase() === state.toUpperCase());
    if (status) results = results.filter(c => (c.safety_rating || '').toLowerCase().includes(status.toLowerCase()));
    if (type) results = results.filter(c => (c.carrier_operation || '').toLowerCase().includes(type.toLowerCase()));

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
        warning: errors.length > 0 ? errors.join(' | ') : null,
        hasAppToken: !!process.env.SOCRATA_APP_TOKEN,
      },
    });
  } catch (err) {
    console.error('API Error /api/carriers:', err);
    return res.status(500).json({ error: err.message, carriers: [], total: 0 });
  }
}
