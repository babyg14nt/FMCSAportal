import React from 'react';
import { Database, Shield, CheckCircle, ExternalLink, Key, Code, AlertCircle } from 'lucide-react';

export default function DataSources() {
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 py-8">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="mb-8">
          <h1 className="text-3xl font-extrabold text-white flex items-center gap-3">
            <Database className="w-8 h-8 text-cyan-500" />
            Data Sources, Schemas & API Documentation
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Complete architectural transparency on public data feeds used, API setup instructions, and unverified data disclosures.
          </p>
        </div>

        <div className="space-y-6 text-xs">
          
          {/* Section 1: Data Source Mapping */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h2 className="text-base font-bold text-white mb-4 pb-2 border-b border-slate-800 flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-emerald-400" /> Integrated Free Public Datasets
            </h2>

            <div className="space-y-4">
              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-white text-sm">1. FMCSA QCMobile API Framework</span>
                  <a href="https://mobile.fmcsa.dot.gov/QCDevsite/docs/qcApi" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline flex items-center gap-1">
                    Docs <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <p className="text-slate-400 leading-relaxed mb-2">
                  Provides live structured JSON for motor carriers by USDOT/MC number including carrier safety rating, active authority types (Common, Contract, Broker), and BASIC percentiles.
                </p>
                <div className="text-slate-500 font-mono text-[11px]">
                  Free WebKey Registration: https://mobile.fmcsa.dot.gov/QCDevsite/docs/apiAccess
                </div>
              </div>

              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-white text-sm">2. USDOT Company Census File (az4n-8mr2)</span>
                  <a href="https://data.transportation.gov/Trucking-and-Motorcoaches/Company-Census-File/az4n-8mr2" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline flex items-center gap-1">
                    Data Portal <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  Contains registered entity identification data (dot_number, legal_name, dba_name, phy_street, telephone, nbr_power_unit, driver_total, MCS-150 dates).
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-white text-sm">3. USDOT Vehicle Inspection File (fx4q-ay7w)</span>
                  <a href="https://data.transportation.gov/Trucking-and-Motorcoaches/Vehicle-Inspection-File/fx4q-ay7w" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline flex items-center gap-1">
                    Data Portal <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  Roadside inspection records, report state, start/end times, violation totals, Out-of-Service counts, and VIN linkages.
                </p>
              </div>

              <div className="bg-slate-950 p-4 rounded-lg border border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-white text-sm">4. NHTSA VPIC Vehicle Decoding API</span>
                  <a href="https://vpic.nhtsa.dot.gov/api/" target="_blank" rel="noreferrer" className="text-blue-400 hover:underline flex items-center gap-1">
                    API Docs <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
                <p className="text-slate-400 leading-relaxed">
                  Decodes 17-character VIN strings into make, model, model year, gross vehicle weight rating (GVWR Class 8), and assembly plant origin.
                </p>
              </div>
            </div>
          </div>

          {/* Section 2: Data Disclosures */}
          <div className="bg-slate-900 border border-slate-800 rounded-xl p-6">
            <h2 className="text-base font-bold text-white mb-4 pb-2 border-b border-slate-800 flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-400" /> Data Field Disclosures & Limitations
            </h2>

            <div className="space-y-3 text-slate-300 leading-relaxed">
              <p>
                <strong className="text-amber-400">Carrier Email Addresses:</strong> FMCSA registration guidelines make email addresses optional for public MCMIS downloads. Where unavailable from federal files, emails are labeled as <em>Not Publicly Filed</em>.
              </p>
              <p>
                <strong className="text-amber-400">Detailed Insurance Policy Numbers:</strong> Insurance policy monetary totals ($750k–$1M) are retrieved from public authority files; specific policy numbers and certificates require L&I (Licensing & Insurance) portal lookup.
              </p>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
