import React, { useState } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Shield, Truck, AlertTriangle, CheckCircle, Info, ExternalLink, Cpu } from 'lucide-react';

export default function VinDecoder() {
  const [searchParams, setSearchParams] = useSearchParams();
  const initialVin = searchParams.get('vin') || '';

  const [vinInput, setVinInput] = useState(initialVin);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleDecode = async (e) => {
    if (e) e.preventDefault();
    if (!vinInput.trim()) return;

    setLoading(true);
    setSearchParams({ vin: vinInput.trim() });

    try {
      const res = await fetch(`/api/vin-lookup?vin=${encodeURIComponent(vinInput.trim())}`);
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    if (initialVin) handleDecode();
  }, [initialVin]);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
            <Cpu className="w-8 h-8 text-emerald-500" />
            NHTSA VIN Decoder & Roadside Cross-Audit
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Official NHTSA VPIC decoding engine paired with federal DOT inspection cross-referencing.
          </p>
        </div>

        {/* VIN Input Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 mb-8 shadow-xl">
          <form onSubmit={handleDecode} className="flex flex-col sm:flex-row gap-3">
            <div className="relative flex-1">
              <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
              <input
                type="text"
                value={vinInput}
                onChange={(e) => setVinInput(e.target.value)}
                placeholder="Enter 17-digit Vehicle Identification Number (e.g. 1FUJHHDR1LLLX1234)"
                className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-11 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-emerald-500 text-sm uppercase font-mono"
              />
            </div>
            <button
              type="submit"
              className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 text-sm whitespace-nowrap"
            >
              <Search className="w-4 h-4" /> Decode & Audit
            </button>
          </form>
          <div className="mt-3 text-xs text-slate-400 flex items-center gap-2">
            <span>Try sample VIN:</span>
            <button onClick={() => { setVinInput('1FUJHHDR1LLLX1234'); }} className="text-emerald-400 hover:underline font-mono">1FUJHHDR1LLLX1234 (Freightliner Cascadia)</button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-20 bg-slate-900/40 rounded-xl border border-slate-800">
            <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-400 text-sm">Communicating with NHTSA VPIC Web API...</p>
          </div>
        ) : result ? (
          <div className="space-y-6">
            
            {/* NHTSA Spec Card */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <div className="flex items-center justify-between pb-4 mb-4 border-b border-slate-800">
                <div>
                  <h2 className="text-xl font-bold text-white">NHTSA Decoded Specifications</h2>
                  <p className="text-xs text-slate-400 font-mono">VIN: {result.vin}</p>
                </div>
                <span className="bg-emerald-950 text-emerald-400 border border-emerald-800 text-xs px-3 py-1 rounded-full font-bold">
                  NHTSA Official API Sync
                </span>
              </div>

              {result.nhtsa ? (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-xs">
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block mb-1">Make</span>
                    <strong className="text-white text-sm">{result.nhtsa.Make || 'N/A'}</strong>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block mb-1">Model / Series</span>
                    <strong className="text-white text-sm">{result.nhtsa.Model || 'N/A'} {result.nhtsa.Series || ''}</strong>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block mb-1">Model Year</span>
                    <strong className="text-white text-sm">{result.nhtsa.ModelYear || 'N/A'}</strong>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block mb-1">Vehicle Type</span>
                    <strong className="text-white text-sm">{result.nhtsa.VehicleType || 'TRUCK'}</strong>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block mb-1">GVWR Class</span>
                    <strong className="text-amber-400 font-medium">{result.nhtsa.GVWR || 'Class 8 Heavy Duty'}</strong>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block mb-1">Engine Configuration</span>
                    <strong className="text-white">{result.nhtsa.EngineModel || result.nhtsa.EngineConfiguration || 'In-Line 6 Cyl'}</strong>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block mb-1">Fuel Type Primary</span>
                    <strong className="text-white">{result.nhtsa.FuelTypePrimary || 'Diesel'}</strong>
                  </div>
                  <div className="bg-slate-950 p-3 rounded-lg border border-slate-800">
                    <span className="text-slate-400 block mb-1">Plant Assembly Location</span>
                    <strong className="text-white">{result.nhtsa.PlantCity || 'USA'}, {result.nhtsa.PlantState || ''}</strong>
                  </div>
                </div>
              ) : (
                <p className="text-xs text-slate-400">NHTSA API returned no specific decoded specs for this VIN sequence.</p>
              )}
            </div>

            {/* Inspections Associated */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="text-lg font-bold text-white mb-4">
                DOT Roadside Inspection Records Tied to VIN ({result.inspections.length})
              </h3>

              {result.inspections.length === 0 ? (
                <p className="text-xs text-slate-400 py-6 text-center">No DOT inspection filings found in database matching this VIN.</p>
              ) : (
                <div className="space-y-3">
                  {result.inspections.map((insp) => (
                    <div key={insp.id} className="bg-slate-950 p-4 rounded-xl border border-slate-800 text-xs flex flex-col md:flex-row md:items-center justify-between gap-3">
                      <div>
                        <div className="font-bold text-white text-sm mb-1">
                          Carrier: {insp.insp_carrier_name || `USDOT #${insp.usdot_number}`}
                        </div>
                        <div className="text-slate-400 flex items-center gap-3">
                          <span>Insp Date: <strong className="text-white">{insp.insp_date}</strong></span>
                          <span>State: <strong className="text-white">{insp.report_state}</strong></span>
                          <span>Report #: <strong className="text-slate-300 font-mono">{insp.report_number}</strong></span>
                        </div>
                      </div>

                      <Link
                        to={`/carrier/${insp.usdot_number}`}
                        className="bg-blue-600/30 hover:bg-blue-600/40 text-blue-400 border border-blue-700/60 font-semibold px-3 py-1.5 rounded-lg text-xs self-start md:self-auto"
                      >
                        View Carrier Audit →
                      </Link>
                    </div>
                  ))}
                </div>
              )}
            </div>

          </div>
        ) : null}

      </div>
    </div>
  );
}
