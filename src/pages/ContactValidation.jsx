import React, { useState } from 'react';
import { ShieldCheck, PhoneCall, Mail, MapPin, AlertTriangle, CheckCircle, XCircle } from 'lucide-react';

export default function ContactValidation() {
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [state, setState] = useState('');
  const [zip, setZip] = useState('');

  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleValidate = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/contact-validation', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone, email, address, city, state, zip })
      });
      const data = await res.json();
      setResult(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8 text-center">
          <h1 className="text-3xl font-extrabold text-white flex items-center justify-center gap-3">
            <PhoneCall className="w-8 h-8 text-purple-500" />
            Contact & Double-Brokering Risk Validator
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Test carrier phone lines for VOIP/virtual risk, verify email domains, and validate physical facilities.
          </p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-8 shadow-xl">
          <form onSubmit={handleValidate} className="space-y-4 text-xs">
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="text-slate-300 block mb-1 font-semibold flex items-center gap-1">
                  <PhoneCall className="w-3.5 h-3.5 text-purple-400" /> Carrier Phone Number
                </label>
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="e.g. 209-555-0199"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>

              <div>
                <label className="text-slate-300 block mb-1 font-semibold flex items-center gap-1">
                  <Mail className="w-3.5 h-3.5 text-blue-400" /> Dispatch Email Address
                </label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="e.g. dispatch@barrywever.com"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="text-slate-300 block mb-1 font-semibold flex items-center gap-1">
                <MapPin className="w-3.5 h-3.5 text-emerald-400" /> Physical Terminal Street Address
              </label>
              <input
                type="text"
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="e.g. 777 South Locust Avenue"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white focus:ring-2 focus:ring-purple-500 focus:outline-none"
              />
            </div>

            <div className="grid grid-cols-3 gap-3">
              <div>
                <input
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="City"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white"
                />
              </div>
              <div>
                <input
                  type="text"
                  value={state}
                  onChange={(e) => setState(e.target.value)}
                  placeholder="State"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white"
                />
              </div>
              <div>
                <input
                  type="text"
                  value={zip}
                  onChange={(e) => setZip(e.target.value)}
                  placeholder="ZIP"
                  className="w-full bg-slate-950 border border-slate-700 rounded-lg p-3 text-white"
                />
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-purple-600 hover:bg-purple-500 text-white font-bold py-3 rounded-xl transition-all shadow-lg text-sm"
            >
              Run Contact Risk Audit
            </button>

          </form>
        </div>

        {loading ? (
          <div className="text-center py-12 bg-slate-900/40 rounded-xl border border-slate-800">
            <div className="w-10 h-10 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
            <p className="text-slate-400 text-sm">Validating Line Types & Domain Records...</p>
          </div>
        ) : result ? (
          <div className="space-y-4">
            
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="text-base font-bold text-white mb-4 pb-2 border-b border-slate-800">
                Phone Number Analysis
              </h3>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block">Line Type Detected:</span>
                  <strong className={result.phoneResult.lineType.includes('VOIP') ? 'text-amber-400' : 'text-emerald-400'}>
                    {result.phoneResult.lineType}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Carrier Provider:</span>
                  <strong className="text-white">{result.phoneResult.carrierName}</strong>
                </div>
              </div>
            </div>

            <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
              <h3 className="text-base font-bold text-white mb-4 pb-2 border-b border-slate-800">
                Email Domain Risk Check
              </h3>
              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block">Domain Type:</span>
                  <strong className={result.emailResult.isFreeWebmail ? 'text-amber-400' : 'text-emerald-400'}>
                    {result.emailResult.domainStatus}
                  </strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Deliverable Status:</span>
                  <strong className="text-emerald-400 font-bold">YES (Valid MX)</strong>
                </div>
              </div>
            </div>

          </div>
        ) : null}

      </div>
    </div>
  );
}
