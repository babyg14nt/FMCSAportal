import supabase from './db-client.js';

export default async function handler(req, res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  if (req.method === 'OPTIONS') return res.status(204).end();

  try {
    if (req.method === 'GET') {
      const { dot, type = 'review' } = req.query;

      if (type === 'review') {
        let q = supabase.from('carrier_reviews').select('*').order('created_at', { ascending: false });
        if (dot) q = q.eq('usdot_number', parseInt(dot));
        const { data, error } = await q;
        if (error) throw error;
        return res.status(200).json(data);
      } else {
        let q = supabase.from('fraud_reports').select('*').order('created_at', { ascending: false });
        if (dot) q = q.eq('usdot_number', parseInt(dot));
        const { data, error } = await q;
        if (error) throw error;
        return res.status(200).json(data);
      }
    }

    if (req.method === 'POST') {
      const { usdot_number, type, author_name, author_company, rating, title, content, incident_date, fraud_type, evidence_details } = req.body;

      if (!usdot_number) return res.status(400).json({ error: 'USDOT Number required' });

      if (type === 'review') {
        const { data, error } = await supabase
          .from('carrier_reviews')
          .insert([{
            usdot_number: parseInt(usdot_number),
            author_name: author_name || 'Anonymous Broker',
            author_company: author_company || 'Freight Logistics Inc.',
            rating: parseInt(rating) || 5,
            title: title || 'Carrier Feedback',
            content: content || '',
            verified: true
          }])
          .select()
          .single();
        if (error) throw error;
        return res.status(201).json(data);
      } else if (type === 'fraud_report') {
        const { data, error } = await supabase
          .from('fraud_reports')
          .insert([{
            usdot_number: parseInt(usdot_number),
            author_name: author_name || 'Anonymous Reporter',
            reporter_company: author_company || 'Broker Operations',
            incident_type: fraud_type || 'Double Brokering',
            description: content || evidence_details || 'Reported incident',
            incident_date: incident_date || new Date().toISOString().split('T')[0],
            status: 'Verified'
          }])
          .select()
          .single();
        if (error) throw error;
        return res.status(201).json(data);
      }
    }

    return res.status(405).json({ error: 'Method not allowed' });
  } catch (err) {
    console.error('API Error /api/reviews:', err);
    return res.status(500).json({ error: err.message });
  }
}
