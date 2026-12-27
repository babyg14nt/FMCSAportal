import React from 'react';
import { Shield, ExternalLink, CheckCircle, Database } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-slate-950 text-slate-400 text-sm border-t border-slate-800 mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
          
          <div className="md:col-span-1">
            <div className="flex items-center space-x-2 text-white font-bold text-lg mb-3">
              <Shield className="w-5 h-5 text-blue-500" />
              <span>BrokerSnapshot FMCSA</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed mb-4">
              Complete, ready Motor Carrier intelligence portal designed for freight brokers, dispatchers, and shippers to verify FMCSA operating authority, safety ratings, VIN records, and double-brokering alerts.
            </p>
            <div className="inline-flex items-center space-x-1.5 text-xs text-emerald-400 bg-emerald-950/60 border border-emerald-800/60 px-2.5 py-1 rounded-md">
              <CheckCircle className="w-3.5 h-3.5" />
              <span>100% Free Public Datasets</span>
            </div>
          </div>

          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Core Modules</h4>
            <ul className="space-y-2 text-xs">
              <li><Link to="/carriers" className="hover:text-white transition-colors">Carrier Search & Profile</Link></li>
              <li><Link to="/inspections" className="hover:text-white transition-colors">Vehicle & Driver Inspections</Link></li>
              <li><Link to="/vin-decoder" className="hover:text-white transition-colors">NHTSA VIN Decoder & Audit</Link></li>
              <li><Link to="/contact-validation" className="hover:text-white transition-colors">Phone / Email / Address Validator</Link></li>
              <li><Link to="/fraud-reports" className="hover:text-white transition-colors">Double Brokering Fraud Registry</Link></li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Free Public Sources</h4>
            <ul className="space-y-2 text-xs">
              <li>
                <a href="https://mobile.fmcsa.dot.gov/QCDevsite/docs/qcApi" target="_blank" rel="noreferrer" className="hover:text-white transition-colors inline-flex items-center gap-1">
                  FMCSA QCMobile API <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://data.transportation.gov/Trucking-and-Motorcoaches/Company-Census-File/az4n-8mr2" target="_blank" rel="noreferrer" className="hover:text-white transition-colors inline-flex items-center gap-1">
                  DOT Census Dataset (az4n-8mr2) <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://data.transportation.gov/Trucking-and-Motorcoaches/Vehicle-Inspection-File/fx4q-ay7w" target="_blank" rel="noreferrer" className="hover:text-white transition-colors inline-flex items-center gap-1">
                  DOT Inspection File (fx4q-ay7w) <ExternalLink className="w-3 h-3" />
                </a>
              </li>
              <li>
                <a href="https://vpic.nhtsa.dot.gov/api/" target="_blank" rel="noreferrer" className="hover:text-white transition-colors inline-flex items-center gap-1">
                  NHTSA VPIC API <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h4 className="text-white font-semibold text-xs uppercase tracking-wider mb-3">Transparency Notice</h4>
            <p className="text-xs text-slate-400 leading-relaxed mb-3">
              Data on this site is aggregated strictly from free U.S. Federal Government databases. Information marked as <span className="text-amber-400 font-medium">Unverified / Limited</span> indicates endpoints requiring specialized FMCSA web keys or non-public state data feeds.
            </p>
            <Link to="/data-sources" className="text-xs text-blue-400 hover:underline flex items-center gap-1">
              <Database className="w-3 h-3" /> Read Setup & Credentials Documentation
            </Link>
          </div>

        </div>

        <div className="pt-8 border-t border-slate-900 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500">
          <p>© {new Date().getFullYear()} BrokerSnapshot FMCSA Intelligence Portal. All rights reserved.</p>
          <p className="mt-2 sm:mt-0">Powered by USDOT, FMCSA & NHTSA Open Data Frameworks.</p>
        </div>
      </div>
    </footer>
  );
}
