// Login.jsx - Premium Auth Login screen with Demo autofill credentials shortcuts
import React, { useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { login } from '../features/authSlice';
import { mockDb } from '../utils/mockDb';
import { toast } from 'react-toastify';
import { 
  Lock, Mail, ArrowRight, Sparkles, LogIn, ShieldAlert, Users, Store
} from 'lucide-react';

const Login = () => {
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const redirect = searchParams.get('redirect');

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    if (!identifier || !password) {
      toast.error('Please enter both email/phone and password');
      return;
    }

    try {
      setLoading(true);

      // Block vendors from signing in on customer gate
      const existingUser = mockDb.getUserByIdentifier(identifier);
      if (existingUser && existingUser.role === 'vendor') {
        toast.error('This account is registered as a Vendor. Please sign in via the Vendor Portal.', {
          icon: '🏪'
        });
        navigate('/vendor-login');
        return;
      }

      // Simulate slight network latency for authentic UI feedback
      await new Promise(resolve => setTimeout(resolve, 800));

      const result = await dispatch(login({ identifier, password })).unwrap();
      toast.success(`Welcome back, ${result.name}!`, { icon: '✨' });
      
      // Route dynamically depending on active role authority
      if (redirect) {
        navigate(redirect);
      } else if (result.role === 'admin') {
        navigate('/admin/dashboard');
      } else if (result.role === 'vendor') {
        navigate('/vendor/dashboard');
      } else {
        navigate('/home');
      }
    } catch (err) {
      toast.error(err || 'Invalid email/phone or password credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans">
      
      {/* Left Column: Visual branding and showcase card */}
      <div className="flex-1 bg-gradient-to-tr from-slate-900 to-indigo-950 text-white p-8 sm:p-16 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600/10 via-transparent to-transparent pointer-events-none"></div>
        <div className="absolute bottom-[-100px] left-[-100px] w-64 h-64 bg-indigo-500/10 rounded-full blur-[80px]"></div>

        {/* Header */}
        <Link to="/" className="flex items-center gap-2 relative z-10 self-start">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center font-extrabold text-sm text-white">OB</div>
          <span className="text-xl font-bold text-white tracking-wide">OmniBazaar</span>
        </Link>

        {/* Core content */}
        <div className="my-auto space-y-6 max-w-lg relative z-10">
          <span className="inline-flex items-center gap-1 bg-indigo-500/20 text-indigo-300 px-3.5 py-1 rounded-full text-[10px] font-extrabold uppercase border border-indigo-500/20">
            <Sparkles size={12} className="animate-spin" /> Secure Platform Active
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-transparent">
            Secure Member Gate
          </h2>
          <p className="text-slate-350 text-xs leading-relaxed font-medium">
            Step into the e-commerce future. Log in dynamically to experience customer ordering tracking, vendor product generation, and administrative platform controls.
          </p>
        </div>

        {/* Footer info */}
        <div className="text-[10px] text-slate-500 font-bold uppercase tracking-wider relative z-10">
          © {new Date().getFullYear()} OmniBazaar Platform
        </div>
      </div>

      {/* Right Column: Secure Form Panel */}
      <div className="flex-1 bg-white p-8 sm:p-16 flex flex-col justify-center items-center">
        <div className="w-full max-w-md space-y-8">
          
          <div className="space-y-2 text-center md:text-left">
            <h3 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center justify-center md:justify-start gap-2">
              <LogIn size={24} className="text-indigo-600" /> Sign In
            </h3>
            <p className="text-xs text-gray-400">Enter your credentials or choose one of our demo shortcuts below</p>
          </div>

          {/* Secure Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Email or Phone Number</label>
              <div className="relative">
                <input 
                  type="text" 
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="name@domain.com or +919876543210"
                  className="input-field text-xs pl-10"
                />
                <Mail className="absolute left-3 top-3 text-gray-400" size={15} />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Security Password</label>
              <div className="relative">
                <input 
                  type="password" 
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="input-field text-xs pl-10"
                />
                <Lock className="absolute left-3 top-3 text-gray-400" size={15} />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-750 text-white font-extrabold text-xs uppercase tracking-wider py-3 rounded-full shadow-lg shadow-indigo-600/10 transition-all flex items-center justify-center gap-1.5"
            >
              {loading ? 'Verifying...' : 'Sign In Securely'} <ArrowRight size={14} />
            </button>

          </form>

          {/* VENDOR PORTAL LINK */}
          <div className="border-t border-gray-150 pt-6 space-y-3">
            <div className="text-center text-xs text-gray-450">
              Want to create a vendor account?{' '}
              <Link to="/vendor-login" className="text-emerald-600 hover:text-emerald-800 font-bold underline">
                Vendor Sign In & Sign Up
              </Link>
            </div>
          </div>

          <div className="text-center text-xs text-gray-450 pt-2">
            Don't have an account?{' '}
            <Link to="/register" className="text-indigo-600 hover:text-indigo-800 font-bold underline">
              Sign Up Free
            </Link>
          </div>

        </div>
      </div>

    </div>
  );
};

export default Login;
