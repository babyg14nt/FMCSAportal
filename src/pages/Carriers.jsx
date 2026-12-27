import React, { useState, useEffect } from 'react';
import { useSearchParams, Link } from 'react-router-dom';
import { Search, Truck, MapPin, Phone, ChevronRight, Info, RefreshCw, Key, ShieldCheck } from 'lucide-react';

export default function Carriers() {
  const [searchParams, setSearchParams] = useSearchParams();
  const queryParam = searchParams.get('q') || '';
  
  const [queryInput, setQueryInput] = useState(queryParam);
  const [activeQuery, setActiveQuery] = useState(queryParam);
  const [stateFilter, setStateFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  
  const [carriers, setCarriers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [totalCount, setTotalCount] = useState(0);
  const [page, setPage] = useState(1);
  const [apiStatus, setApiStatus] = useState(null);

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setQueryInput(q);
    setActiveQuery(q);
  }, [searchParams]);

  const fetchCarriers = async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (activeQuery) params.append('query', activeQuery);
      if (stateFilter) params.append('state', stateFilter);
      if (statusFilter) params.append('status', statusFilter);
      params.append('page', page.toString());
      params.append('limit', '20');

      const res = await fetch(`/api/carriers?${params.toString()}`);
      const data = await res.json();
      setCarriers(data.carriers || []);
      setTotalCount(data.total || 0);
      setApiStatus(data.apiStatus || null);
    } catch (err) {
      console.error('Fetch error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCarriers();
  }, [activeQuery, stateFilter, statusFilter, page]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    setPage(1);
    const trimmed = queryInput.trim();
    setActiveQuery(trimmed);
    setSearchParams(trimmed ? { q: trimmed } : {});
  };

  const handleReset = () => {
    setQueryInput('');
    setActiveQuery('');
    setStateFilter('');
    setStatusFilter('');
    setPage(1);
    setSearchParams({});
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
            <Truck className="w-8 h-8 text-blue-500" />
            FMCSA Carrier Directory & Real-Time Search
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Search USDOT Census records by USDOT # (e.g. 2815526 or 365887), MC #, Legal Name, or City.
          </p>
        </div>

        {/* Search & Filters Form */}
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-5 mb-8 shadow-xl">
          <form onSubmit={handleSearchSubmit} className="grid grid-cols-1 md:grid-cols-12 gap-4">
            
            <div className="md:col-span-6 relative">
              <Search className="absolute left-3.5 top-3 w-4 h-4 text-slate-400" />
              <input
                type="text"
                value={queryInput}
                onChange={(e) => setQueryInput(e.target.value)}
                placeholder="Search USDOT # (e.g. 2815526), MC #, Company Name (e.g. SAFEWAY), or City..."
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-10 pr-4 py-2 text-sm text-white placeholder-slate-500 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              />
            </div>

            <div className="md:col-span-2">
              <select
                value={stateFilter}
                onChange={(e) => { setStateFilter(e.target.value); setPage(1); }}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="">All States</option>
                <option value="CA">California (CA)</option>
                <option value="TX">Texas (TX)</option>
                <option value="IN">Indiana (IN)</option>
                <option value="NC">North Carolina (NC)</option>
                <option value="IL">Illinois (IL)</option>
              </select>
            </div>

            <div className="md:col-span-2">
              <select
                value={statusFilter}
                onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
                className="w-full bg-slate-950 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:ring-2 focus:ring-blue-500 focus:outline-none"
              >
                <option value="">Safety Rating</option>
                <option value="Satisfactory">Satisfactory</option>
                <option value="Conditional">Conditional</option>
              </select>
            </div>

            <div className="md:col-span-2 flex gap-2">
              <button
                type="submit"
                className="w-full bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold py-2 px-4 rounded-lg transition-colors flex items-center justify-center gap-2"
              >
                <Search className="w-4 h-4" /> Search
              </button>
            </div>

          </form>

          {/* Sample Search Buttons */}
          <div className="mt-4 pt-3 border-t border-slate-800 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-semibold text-slate-300">Verified Sample Queries:</span>
              <button onClick={() => { setQueryInput('2815526'); setActiveQuery('2815526'); setSearchParams({ q: '2815526' }); }} className="text-blue-400 hover:underline bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                USDOT 2815526 (Safeway)
              </button>
              <button onClick={() => { setQueryInput('365887'); setActiveQuery('365887'); setSearchParams({ q: '365887' }); }} className="text-blue-400 hover:underline bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                USDOT 365887 (Barry Wever)
              </button>
              <button onClick={() => { setQueryInput('ADUSA'); setActiveQuery('ADUSA'); setSearchParams({ q: 'ADUSA' }); }} className="text-blue-400 hover:underline bg-slate-950 px-2 py-0.5 rounded border border-slate-800">
                Name "ADUSA"
              </button>
            </div>

            {(activeQuery || stateFilter || statusFilter) && (
              <button onClick={handleReset} className="text-rose-400 hover:underline flex items-center gap-1 font-medium">
                <RefreshCw className="w-3.5 h-3.5" /> Clear Filters & View All
              </button>
            )}
          </div>
        </div>

        {/* Informational Feed Notice Banner if rate-limited */}
        {apiStatus?.warning && (
          <div className="mb-6 bg-slate-900 border border-slate-800 rounded-xl p-4 text-xs text-slate-300 flex items-start gap-3 shadow-md">
            <Info className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
            <div>
              <span className="font-bold text-white block mb-0.5">Socrata Live Data Sync Notice</span>
              <p className="text-slate-400 leading-relaxed mb-2">{apiStatus.warning}</p>
              <div className="text-[11px] text-slate-500 font-mono flex items-center gap-2">
                <Key className="w-3.5 h-3.5 text-blue-400" />
                <span>Optional Free Socrata App Token setup: Register at <a href="https://data.transportation.gov/profile/edit/developer_settings" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline">data.transportation.gov</a> and set <code className="bg-slate-950 px-1 py-0.5 rounded text-amber-300">SOCRATA_APP_TOKEN</code> in env to raise rate limits to 1,000 req/min.</span>
              </div>
            </div>
          </div>
        )}

        {/* Results Header */}
        <div className="flex items-center justify-between mb-4 text-sm text-slate-400">
          <div>
            Showing <strong className="text-white">{carriers.length}</strong> of <strong className="text-white">{totalCount}</strong> carriers
            {activeQuery && <span> for "<strong className="text-blue-400">{activeQuery}</strong>"</span>}
          </div>
          {apiStatus?.source && (
            <span className="text-xs bg-slate-800 px-2.5 py-1 rounded border border-slate-700 text-slate-300 font-mono flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" /> Source: {apiStatus.source}
            </span>
          )}
        </div>

        {/* Carriers List */}
        {loading ? (
          <div className="text-center py-20 bg-slate-900/40 rounded-xl border border-slate-800">
            <div className="w-10 h-10 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-400 text-sm">Querying Carrier Intelligence Database...</p>
          </div>
        ) : carriers.length === 0 ? (
          <div className="text-center py-20 bg-slate-900/40 rounded-xl border border-slate-800">
            <Truck className="w-12 h-12 text-slate-600 mx-auto mb-3" />
            <p className="text-white font-semibold text-base mb-1">No Carrier Record Found Matching Your Search</p>
            <p className="text-slate-400 text-xs max-w-md mx-auto mb-6">
              No indexed database records matched "{activeQuery}". If the federal Socrata live API is currently rate-limited, try a verified USDOT number like 2815526, 365887, or 57029.
            </p>
            <button
              onClick={handleReset}
              className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-5 py-2.5 rounded-lg shadow-md transition-colors"
            >
              Reset Search & View Verified Directory
            </button>
          </div>
        ) : (
          <div className="space-y-4">
            {carriers.map((c) => (
              <div
                key={c.usdot_number}
                className="bg-slate-900 border border-slate-800 hover:border-slate-700 rounded-xl p-5 transition-all shadow-md flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-1.5">
                    <Link
                      to={`/carrier/${c.usdot_number}`}
                      className="text-lg font-bold text-white hover:text-blue-400 transition-colors"
                    >
                      {c.legal_name}
                    </Link>
                    {c.dba_name && (
                      <span className="text-xs text-slate-400 bg-slate-800 px-2 py-0.5 rounded">
                        DBA: {c.dba_name}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs text-slate-300 mb-3">
                    <span className="bg-blue-950/80 text-blue-400 px-2.5 py-0.5 rounded font-mono font-medium border border-blue-800/60">
                      USDOT #{c.usdot_number}
                    </span>
                    {c.mc_mx_number && (
                      <span className="bg-amber-950/80 text-amber-400 px-2.5 py-0.5 rounded font-mono font-medium border border-amber-800/60">
                        {c.mc_mx_number}
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-slate-400">
                      <MapPin className="w-3.5 h-3.5 text-slate-500" />
                      {c.phy_city}, {c.phy_state} {c.phy_zip}
                    </span>
                    {c.telephone && (
                      <span className="flex items-center gap-1 text-slate-400">
                        <Phone className="w-3.5 h-3.5 text-slate-500" />
                        {c.telephone}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs">
                    <div>
                      <span className="text-slate-500">Power Units: </span>
                      <strong className="text-white">{c.power_units || 0}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Drivers: </span>
                      <strong className="text-white">{c.drivers || 0}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Operation: </span>
                      <strong className="text-white">{c.carrier_operation || 'Interstate'}</strong>
                    </div>
                    <div>
                      <span className="text-slate-500">Safety Rating: </span>
                      <span
                        className={`font-semibold ${
                          c.safety_rating === 'Satisfactory'
                            ? 'text-emerald-400'
                            : c.safety_rating === 'Conditional'
                            ? 'text-amber-400'
                            : 'text-slate-300'
                        }`}
                      >
                        {c.safety_rating || 'None Rated'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-3 md:pt-0 border-t md:border-t-0 border-slate-800">
                  <Link
                    to={`/carrier/${c.usdot_number}`}
                    className="bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs px-4 py-2.5 rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap shadow-sm"
                  >
                    <span>Full Audit Snapshot</span>
                    <ChevronRight className="w-4 h-4" />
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
