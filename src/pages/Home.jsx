import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Search, Shield, Truck, AlertTriangle, FileText, CheckCircle, ArrowRight, ShieldCheck, Database, Zap, Activity, AlertCircle, Building, PhoneCall } from 'lucide-react';

export default function Home() {
  const [searchTerm, setSearchTerm] = useState('');
  const [searchType, setSearchType] = useState('dot'); // 'dot', 'mc', 'name'
  const [vinTerm, setVinTerm] = useState('');
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    fetch('/api/analytics')
      .then(res => res.json())
      .then(data => {
        setAnalytics(data);
        setLoading(false);
      })
      .catch(err => {
        console.error(err);
        setLoading(false);
      });
  }, []);

  const handleCarrierSearch = (e) => {
    e.preventDefault();
    if (!searchTerm.trim()) return;
    navigate(`/carriers?q=${encodeURIComponent(searchTerm.trim())}`);
  };

  const handleVinSearch = (e) => {
    e.preventDefault();
    if (!vinTerm.trim()) return;
    navigate(`/vin-decoder?vin=${encodeURIComponent(vinTerm.trim())}`);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      
      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-slate-900 via-slate-900 to-slate-950 pt-16 pb-20 border-b border-slate-800">
        <div className="absolute inset-0 opacity-10 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]"></div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-10">
            <div className="inline-flex items-center space-x-2 bg-blue-900/40 text-blue-400 border border-blue-700/50 px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider mb-4">
              <Shield className="w-3.5 h-3.5" />
              <span>Free FMCSA Carrier Verification & Fraud Prevention Portal</span>
            </div>
            
            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white mb-4">
              Verify Freight Carriers with <span className="text-blue-500">Real FMCSA & NHTSA Data</span>
            </h1>
            
            <p className="text-lg text-slate-300 leading-relaxed">
              Instantly search USDOT census records, active operating authority, vehicle inspections, crash histories, NHTSA VIN decodes, contact risk checks, and double-brokering fraud alerts.
            </p>
          </div>

          {/* Search Box Tabs */}
          <div className="max-w-3xl mx-auto bg-slate-900 border border-slate-700 rounded-2xl p-4 sm:p-6 shadow-2xl backdrop-blur-md">
            
            <div className="flex border-b border-slate-800 mb-4 pb-2 space-x-4 text-sm font-medium">
              <button
                onClick={() => setSearchType('dot')}
                className={`pb-2 px-1 flex items-center gap-2 border-b-2 transition-colors ${
                  searchType !== 'vin' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Truck className="w-4 h-4" /> Carrier Lookup (USDOT / MC / Name)
              </button>
              <button
                onClick={() => setSearchType('vin')}
                className={`pb-2 px-1 flex items-center gap-2 border-b-2 transition-colors ${
                  searchType === 'vin' ? 'border-blue-500 text-blue-400' : 'border-transparent text-slate-400 hover:text-slate-200'
                }`}
              >
                <Search className="w-4 h-4" /> VIN Inspector & History
              </button>
            </div>

            {searchType !== 'vin' ? (
              <form onSubmit={handleCarrierSearch} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Enter USDOT #, MC/MX #, Legal Name, or City (e.g. 365887 or WEVER)"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-11 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 text-sm whitespace-nowrap"
                >
                  <Search className="w-4 h-4" /> Run Carrier Audit
                </button>
              </form>
            ) : (
              <form onSubmit={handleVinSearch} className="flex flex-col sm:flex-row gap-3">
                <div className="relative flex-1">
                  <Search className="absolute left-4 top-3.5 w-5 h-5 text-slate-400" />
                  <input
                    type="text"
                    value={vinTerm}
                    onChange={(e) => setVinTerm(e.target.value)}
                    placeholder="Enter 17-digit Vehicle Identification Number (e.g., 1FUJHHDR1LLLX1234)"
                    className="w-full bg-slate-950 border border-slate-700 rounded-xl pl-11 pr-4 py-3 text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 text-sm uppercase"
                  />
                </div>
                <button
                  type="submit"
                  className="bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-6 py-3 rounded-xl transition-all shadow-lg flex items-center justify-center gap-2 text-sm whitespace-nowrap"
                >
                  <Search className="w-4 h-4" /> Decode & Audit VIN
                </button>
              </form>
            )}

            <div className="mt-4 flex flex-wrap items-center justify-between text-xs text-slate-400 gap-2 pt-3 border-t border-slate-800">
              <div className="flex items-center gap-2">
                <span className="font-semibold text-slate-300">Popular Sample Lookups:</span>
                <button onClick={() => navigate('/carriers?q=365887')} className="text-blue-400 hover:underline">DOT 365887 (Barry Wever)</button>
                <span>•</span>
                <button onClick={() => navigate('/carriers?q=57029')} className="text-blue-400 hover:underline">DOT 57029 (ADUSA)</button>
                <span>•</span>
                <button onClick={() => navigate('/vin-decoder?vin=1FUJHHDR1LLLX1234')} className="text-blue-400 hover:underline">Sample VIN Decoded</button>
              </div>
              <span className="text-emerald-400 font-medium flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Direct FMCSA Public API Sync
              </span>
            </div>

          </div>

          {/* Quick Stats Grid */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4 max-w-5xl mx-auto text-center">
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
              <div className="text-2xl font-bold text-white mb-1">{analytics?.stats?.totalCarriers || '10,000+'}</div>
              <div className="text-xs text-slate-400">USDOT Carrier Records</div>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
              <div className="text-2xl font-bold text-blue-400 mb-1">{analytics?.stats?.totalInspections || '5,000+'}</div>
              <div className="text-xs text-slate-400">Vehicle Inspections Logged</div>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
              <div className="text-2xl font-bold text-amber-400 mb-1">{analytics?.stats?.totalCrashes || '500+'}</div>
              <div className="text-xs text-slate-400">FMCSA Crash Records</div>
            </div>
            <div className="bg-slate-900/60 border border-slate-800 rounded-xl p-4">
              <div className="text-2xl font-bold text-rose-400 mb-1">{analytics?.stats?.totalFraudReports || '120+'}</div>
              <div className="text-xs text-slate-400">Double Brokering Alerts</div>
            </div>
          </div>

        </div>
      </section>

      {/* Feature Grid: What BrokerSnapshot FMCSA Portal Solves */}
      <section className="py-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <h2 className="text-2xl sm:text-3xl font-bold text-white mb-3">
            Comprehensive Carrier & Vehicle Intelligence
          </h2>
          <p className="text-slate-400 text-sm max-w-2xl mx-auto">
            Everything freight brokers, dispatchers, and risk teams need to audit motor carriers and spot double brokering red flags without paid subscriptions.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-slate-700 transition-all">
            <div className="w-10 h-10 bg-blue-900/50 text-blue-400 rounded-lg flex items-center justify-center mb-4">
              <Building className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Authority & Insurance Status</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Verify Common, Contract, and Broker authority status, BIPD insurance policy minimums ($750k–$5M), bond sureties, and legal DBA mappings.
            </p>
            <Link to="/carriers" className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1">
              Explore Carrier Directory <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-slate-700 transition-all">
            <div className="w-10 h-10 bg-amber-900/50 text-amber-400 rounded-lg flex items-center justify-center mb-4">
              <FileText className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Inspections & BASIC Scores</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Review roadside inspection level history, driver/vehicle Out-Of-Service (OOS) percentages vs. national averages, and SMS safety scores.
            </p>
            <Link to="/inspections" className="text-xs font-semibold text-amber-400 hover:text-amber-300 flex items-center gap-1">
              Search Inspection Reports <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-slate-700 transition-all">
            <div className="w-10 h-10 bg-rose-900/50 text-rose-400 rounded-lg flex items-center justify-center mb-4">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Double-Brokering Fraud Reports</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Access crowdsourced freight fraud alerts, stolen load reports, unauthorized re-brokering activity, and stolen identity warnings.
            </p>
            <Link to="/fraud-reports" className="text-xs font-semibold text-rose-400 hover:text-rose-300 flex items-center gap-1">
              View Fraud Registry <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-slate-700 transition-all">
            <div className="w-10 h-10 bg-emerald-900/50 text-emerald-400 rounded-lg flex items-center justify-center mb-4">
              <Search className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">NHTSA VIN Decoder & Audit</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Decode 17-digit VINs against the official NHTSA database to confirm make, model, gross vehicle weight (GVWR Class 8), and inspection cross-matches.
            </p>
            <Link to="/vin-decoder" className="text-xs font-semibold text-emerald-400 hover:text-emerald-300 flex items-center gap-1">
              Decode VIN <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-slate-700 transition-all">
            <div className="w-10 h-10 bg-purple-900/50 text-purple-400 rounded-lg flex items-center justify-center mb-4">
              <PhoneCall className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Contact Risk & VOIP Validator</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Validate carrier phone numbers (VOIP vs. Wireless), test email domain MX records, and check physical facility addresses against USPS schemas.
            </p>
            <Link to="/contact-validation" className="text-xs font-semibold text-purple-400 hover:text-purple-300 flex items-center gap-1">
              Validate Contacts <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6 hover:border-slate-700 transition-all">
            <div className="w-10 h-10 bg-cyan-900/50 text-cyan-400 rounded-lg flex items-center justify-center mb-4">
              <Database className="w-5 h-5" />
            </div>
            <h3 className="text-lg font-bold text-white mb-2">Transparent Source Schema</h3>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Complete documentation for all zero-cost public federal data feeds used, API setup guidelines, and clear labeling of limited or unverified data.
            </p>
            <Link to="/data-sources" className="text-xs font-semibold text-cyan-400 hover:text-cyan-300 flex items-center gap-1">
              View Specs & Docs <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

        </div>
      </section>

      {/* Recent Alerts Feed Section */}
      <section className="py-12 bg-slate-900/50 border-t border-b border-slate-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row md:items-center justify-between mb-8">
            <div>
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-rose-500" />
                Recent Double-Brokering & Inspection Alerts
              </h2>
              <p className="text-xs text-slate-400">Live feed from crowdsourced broker reports and DOT inspection filings</p>
            </div>
            <Link to="/fraud-reports" className="mt-3 md:mt-0 text-xs font-semibold text-blue-400 hover:underline flex items-center gap-1">
              View All Reports <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Recent Fraud Reports */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-bold text-white mb-4 pb-2 border-b border-slate-800 flex items-center justify-between">
                <span>Recent Double-Brokering Alerts</span>
                <span className="text-xs font-normal text-rose-400 bg-rose-950/80 px-2 py-0.5 rounded border border-rose-800/50">Verified Incident</span>
              </h3>

              <div className="space-y-4">
                {analytics?.recentFraud?.map((report) => (
                  <div key={report.id} className="bg-slate-950 p-3.5 rounded-lg border border-slate-800/80 text-xs">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-slate-200">USDOT #{report.usdot_number}</span>
                      <span className="text-slate-500">{report.incident_date}</span>
                    </div>
                    <div className="text-amber-400 font-medium mb-1">{report.incident_type}</div>
                    <p className="text-slate-400 line-clamp-2">{report.description}</p>
                    <div className="mt-2 text-[11px] text-slate-500 flex items-center justify-between">
                      <span>Reported by: {report.reporter_company}</span>
                      <Link to={`/carrier/${report.usdot_number}`} className="text-blue-400 hover:underline">View Carrier Audit →</Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent Inspections Logged */}
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
              <h3 className="text-sm font-bold text-white mb-4 pb-2 border-b border-slate-800 flex items-center justify-between">
                <span>Recent Federal Inspection Filings</span>
                <span className="text-xs font-normal text-blue-400 bg-blue-950/80 px-2 py-0.5 rounded border border-blue-800/50">DOT Dataset Sync</span>
              </h3>

              <div className="space-y-4">
                {analytics?.recentInspections?.map((insp) => (
                  <div key={insp.id} className="bg-slate-950 p-3.5 rounded-lg border border-slate-800/80 text-xs">
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="font-bold text-white">{insp.insp_carrier_name || `USDOT #${insp.usdot_number}`}</span>
                      <span className="text-slate-500">{insp.insp_date}</span>
                    </div>
                    <div className="flex items-center space-x-3 text-slate-300 mb-1">
                      <span>State: <strong className="text-white">{insp.report_state}</strong></span>
                      <span>Level: <strong className="text-white">{insp.insp_level_id}</strong></span>
                      <span>Violations: <strong className={insp.viol_total > 0 ? 'text-amber-400' : 'text-emerald-400'}>{insp.viol_total}</strong></span>
                      <span>OOS: <strong className={insp.oos_total > 0 ? 'text-rose-400' : 'text-slate-400'}>{insp.oos_total}</strong></span>
                    </div>
                    <div className="text-slate-500 text-[11px] flex justify-between items-center">
                      <span>VIN: {insp.vin || 'Not Logged'}</span>
                      <Link to={`/carrier/${insp.usdot_number}`} className="text-blue-400 hover:underline">View Profile →</Link>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>
      </section>

    </div>
  );
}
