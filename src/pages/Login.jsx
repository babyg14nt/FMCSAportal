import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Shield, LogIn, Lock, Mail } from 'lucide-react';
import { signInWithGoogle } from '../lib/googleAuth';
import supabase from '../lib/supabase';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState('');
  const navigate = useNavigate();

  const handleEmailAuth = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage('');

    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        // Try sign up if user doesn't exist
        const { data: signUpData, error: signUpError } = await supabase.auth.signUp({ email, password });
        if (signUpError) throw signUpError;
        setMessage('Account created! Signed in.');
      }
      navigate('/');
    } catch (err) {
      setMessage(`Auth error: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-8 max-w-md w-full shadow-2xl">
        
        <div className="text-center mb-6">
          <div className="w-12 h-12 bg-blue-600 rounded-xl flex items-center justify-center text-white mx-auto mb-3">
            <Shield className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-white">Broker / Carrier Portal Login</h1>
          <p className="text-xs text-slate-400 mt-1">Sign in to report fraud incidents and leave broker reviews.</p>
        </div>

        {message && (
          <div className="mb-4 p-3 bg-blue-950/80 border border-blue-800 rounded-lg text-xs text-blue-300">
            {message}
          </div>
        )}

        <form onSubmit={handleEmailAuth} className="space-y-4 text-xs">
          <div>
            <label className="text-slate-300 block mb-1">Email Address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="broker@logistics.com"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2.5 text-white"
              />
            </div>
          </div>

          <div>
            <label className="text-slate-300 block mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-3 w-4 h-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2.5 text-white"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-bold py-2.5 rounded-lg transition-colors shadow-md"
          >
            {loading ? 'Authenticating...' : 'Sign In / Sign Up'}
          </button>
        </form>

        <div className="my-4 text-center text-xs text-slate-500 uppercase tracking-wider">or</div>

        <button
          onClick={() => signInWithGoogle('BrokerSnapshot FMCSA Portal')}
          className="w-full bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold py-2.5 rounded-lg border border-slate-700 transition-colors flex items-center justify-center gap-2"
        >
          Sign in with Google
        </button>

      </div>
    </div>
  );
}
