import React, { useState, useEffect } from 'react';
import { AlertTriangle, Shield, PlusCircle, Link as LinkIcon } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function FraudReports() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/reviews?type=fraud')
      .then(res => res.json())
      .then(data => {
        setReports(data || []);
        setLoading(false);
      })
      .catch(e => {
        console.error(e);
        setLoading(false);
      });
  }, []);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
              <AlertTriangle className="w-8 h-8 text-rose-500" />
              Double Brokering & Freight Fraud Registry
            </h1>
            <p className="text-slate-400 text-sm mt-1">
              Crowdsourced broker alert system tracking unauthorized load re-assignment and identity theft.
            </p>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 bg-slate-900/40 rounded-xl border border-slate-800">
            <div className="w-10 h-10 border-4 border-rose-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-400 text-sm">Querying Fraud Registry...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {reports.map((r) => (
              <div key={r.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 text-xs shadow-md">
                <div className="flex justify-between items-center mb-2">
                  <span className="font-bold text-rose-400 text-sm">{r.incident_type}</span>
                  <span className="text-slate-500 font-mono">{r.incident_date}</span>
                </div>

                <p className="text-slate-300 leading-relaxed mb-3">{r.description}</p>

                <div className="flex justify-between items-center text-slate-500 pt-2 border-t border-slate-800">
                  <span>Target Carrier: <strong className="text-white">USDOT #{r.usdot_number}</strong></span>
                  <Link to={`/carrier/${r.usdot_number}`} className="text-blue-400 hover:underline">
                    View Full Audit Snapshot →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
}
