import React, { useState, useEffect } from 'react';
import { FileText, Search, Filter, Shield, AlertTriangle } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Inspections() {
  const [inspections, setInspections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    // Fetch recent inspections from carrier detail or analytics
    fetch('/api/analytics')
      .then(res => res.json())
      .then(data => {
        setInspections(data.recentInspections || []);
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
        
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
            <FileText className="w-8 h-8 text-amber-500" />
            Federal Roadside Vehicle & Driver Inspections
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Query roadside inspection records sourced from DOT Vehicle Inspection File (fx4q-ay7w).
          </p>
        </div>

        {loading ? (
          <div className="text-center py-20 bg-slate-900/40 rounded-xl border border-slate-800">
            <div className="w-10 h-10 border-4 border-amber-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-400 text-sm">Loading DOT Inspection Logs...</p>
          </div>
        ) : (
          <div className="space-y-4">
            {inspections.map((insp) => (
              <div key={insp.id} className="bg-slate-900 border border-slate-800 rounded-xl p-5 text-xs shadow-md">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
                  <div>
                    <span className="font-bold text-white text-base block">{insp.insp_carrier_name || `USDOT #${insp.usdot_number}`}</span>
                    <span className="text-slate-400">Location: {insp.location_desc || insp.report_state}</span>
                  </div>
                  <div className="text-right">
                    <span className="text-slate-400 font-mono block">Inspection Date: {insp.insp_date}</span>
                    <span className="text-slate-500">Report #{insp.report_number}</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-950 p-3 rounded-lg border border-slate-800 mb-3 text-slate-300">
                  <div>Level: <strong className="text-white">{insp.insp_level_id}</strong></div>
                  <div>Total Violations: <strong className={insp.viol_total > 0 ? 'text-amber-400' : 'text-emerald-400'}>{insp.viol_total}</strong></div>
                  <div>Driver OOS: <strong className={insp.driver_oos_total > 0 ? 'text-rose-400' : 'text-slate-400'}>{insp.driver_oos_total}</strong></div>
                  <div>Vehicle OOS: <strong className={insp.vehicle_oos_total > 0 ? 'text-rose-400' : 'text-slate-400'}>{insp.vehicle_oos_total}</strong></div>
                </div>

                <div className="flex justify-between items-center text-slate-400 pt-2 border-t border-slate-800">
                  <span>Shipper Name: <strong className="text-white">{insp.shipper_name || 'N/A'}</strong></span>
                  <Link to={`/carrier/${insp.usdot_number}`} className="text-blue-400 hover:underline">
                    View Full Carrier Profile →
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
