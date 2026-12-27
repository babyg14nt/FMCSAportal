import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Shield, Search, Truck, FileText, AlertTriangle, Database, Info, LogIn, LogOut, CheckCircle, ExternalLink } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import supabase from '../lib/supabase';

export default function Navbar() {
  const { user } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  const navLinks = [
    { path: '/carriers', label: 'Carriers', icon: Truck },
    { path: '/inspections', label: 'Inspections', icon: FileText },
    { path: '/vin-decoder', label: 'VIN Decoder', icon: Search },
    { path: '/contact-validation', label: 'Contact Validator', icon: CheckCircle },
    { path: '/fraud-reports', label: 'Fraud / Double Brokering', icon: AlertTriangle },
    { path: '/data-sources', label: 'Data Sources & Specs', icon: Database },
  ];

  return (
    <header className="bg-slate-900 text-white border-b border-slate-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          
          {/* Logo */}
          <Link to="/" className="flex items-center space-x-3 group">
            <div className="bg-blue-600 p-2 rounded-lg text-white shadow-md group-hover:bg-blue-500 transition-colors">
              <Shield className="w-6 h-6" />
            </div>
            <div>
              <span className="font-bold text-lg tracking-tight text-white flex items-center gap-1.5">
                BrokerSnapshot <span className="bg-amber-500/20 text-amber-400 text-xs px-2 py-0.5 rounded font-mono font-medium border border-amber-500/30">FMCSA FREE</span>
              </span>
              <p className="text-[10px] text-slate-400 font-medium">Carrier Intelligence & Fraud Verification</p>
            </div>
          </Link>

          {/* Nav Links Desktop */}
          <nav className="hidden lg:flex items-center space-x-1">
            {navLinks.map((link) => {
              const Icon = link.icon;
              const isActive = location.pathname === link.path;
              return (
                <Link
                  key={link.path}
                  to={link.path}
                  className={`flex items-center space-x-1.5 px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-blue-600 text-white'
                      : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{link.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Right side auth & free badge */}
          <div className="flex items-center space-x-3">
            <div className="hidden sm:flex items-center text-xs text-slate-400 bg-slate-800 px-2.5 py-1.5 rounded-full border border-slate-700">
              <span className="w-2 h-2 rounded-full bg-emerald-400 mr-2 animate-pulse"></span>
              $0 Cost / 100% Free Public APIs
            </div>

            {user ? (
              <div className="flex items-center space-x-2">
                <span className="text-xs text-slate-300 hidden sm:inline">{user.email}</span>
                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-300 hover:text-white hover:bg-slate-800 rounded-lg flex items-center space-x-1 text-xs"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                  <span className="hidden sm:inline">Logout</span>
                </button>
              </div>
            ) : (
              <Link
                to="/login"
                className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors flex items-center space-x-1.5 shadow-sm"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Broker Login</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Mobile Nav Bar */}
      <div className="lg:hidden bg-slate-950 border-t border-slate-800 px-2 py-2 flex overflow-x-auto space-x-1 scrollbar-none">
        {navLinks.map((link) => {
          const Icon = link.icon;
          const isActive = location.pathname === link.path;
          return (
            <Link
              key={link.path}
              to={link.path}
              className={`flex items-center space-x-1 px-3 py-1.5 rounded-md text-xs whitespace-nowrap font-medium transition-colors ${
                isActive
                  ? 'bg-blue-600 text-white'
                  : 'text-slate-300 hover:bg-slate-800'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{link.label}</span>
            </Link>
          );
        })}
      </div>
    </header>
  );
}
