import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    const [
      { count: totalCarriers },
      { count: totalInspections },
      { count: totalCrashes },
      { count: totalFraudReports }
    ] = await Promise.all([
      supabase.from('carriers').select('*', { count: 'exact', head: true }),
      supabase.from('inspections').select('*', { count: 'exact', head: true }),
      supabase.from('crashes').select('*', { count: 'exact', head: true }),
      supabase.from('fraud_reports').select('*', { count: 'exact', head: true })
    ]);

    const { data: recentFraud } = await supabase
      .from('fraud_reports')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(5);

    const { data: recentInspections } = await supabase
      .from('inspections')
      .select('*')
      .order('insp_date', { ascending: false })
      .limit(5);

    return res.status(200).json({
      stats: {
        totalCarriers: totalCarriers || 0,
        totalInspections: totalInspections || 0,
        totalCrashes: totalCrashes || 0,
        totalFraudReports: totalFraudReports || 0
      },
      recentFraud: recentFraud || [],
      recentInspections: recentInspections || []
    });
  } catch (err) {
    console.error('API Error /api/analytics:', err);
    return res.status(500).json({ error: err.message });
  }
}
