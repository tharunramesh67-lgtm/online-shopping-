import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { login } from '../features/authSlice';
import { toast } from 'react-toastify';
import { 
  Lock, Mail, ArrowRight, Sparkles, LogIn, Store, ArrowLeft
} from 'lucide-react';

const VendorLogin = () => {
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
      await new Promise(resolve => setTimeout(resolve, 800));

      const result = await dispatch(login({ identifier, password })).unwrap();
      
      if (result.role !== 'vendor') {
        toast.warning('This portal is for Vendors only. Redirecting you to the storefront.');
        navigate('/home');
        return;
      }
      
      toast.success(`Welcome back, Merchant ${result.name}!`, { icon: '✨' });
      if (redirect) {
        navigate(redirect);
      } else {
        navigate('/vendor/dashboard');
      }
    } catch (err) {
      toast.error(err || 'Invalid email/phone or password credentials');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans">
      
      {/* Left Column: Visual branding and showcase card (Emerald theme for vendors) */}
      <div className="flex-1 bg-gradient-to-tr from-slate-900 to-emerald-950 text-white p-8 sm:p-16 flex flex-col justify-between relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-emerald-600/10 via-transparent to-transparent pointer-events-none"></div>
        <div className="absolute bottom-[-100px] left-[-100px] w-64 h-64 bg-emerald-500/10 rounded-full blur-[80px]"></div>

        {/* Header */}
        <Link to="/home" className="flex items-center gap-2 relative z-10 self-start">
          <div className="w-8 h-8 rounded-lg bg-emerald-600 flex items-center justify-center font-extrabold text-sm text-white">OB</div>
          <span className="text-xl font-bold text-white tracking-wide">OmniBazaar</span>
        </Link>

        {/* Core content */}
        <div className="my-auto space-y-6 max-w-lg relative z-10">
          <span className="inline-flex items-center gap-1 bg-emerald-500/20 text-emerald-300 px-3.5 py-1 rounded-full text-[10px] font-extrabold uppercase border border-emerald-500/20">
            <Sparkles size={12} className="animate-spin" /> Vendor Workspace Active
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight bg-gradient-to-r from-white to-emerald-250 bg-clip-text text-transparent">
            Merchant Portal
          </h2>
          <p className="text-slate-350 text-xs leading-relaxed font-medium">
            Manage your inventory, write professional product catalogs, and keep track of your multi-vendor earnings. Sign in to access your dashboard.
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
            <Link to="/" className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 mb-4 transition-colors font-medium">
              <ArrowLeft size={14} /> Back to Customer Login
            </Link>
            <h3 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center justify-center md:justify-start gap-2">
              <Store size={24} className="text-emerald-600" /> Vendor Sign In
            </h3>
            <p className="text-xs text-gray-400">Enter your merchant credentials to manage your store</p>
          </div>

          {/* Secure Form */}
          <form onSubmit={handleLoginSubmit} className="space-y-4">
            
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Vendor Email or Phone Number</label>
              <div className="relative">
                <input 
                  type="text" 
                  required
                  value={identifier}
                  onChange={(e) => setIdentifier(e.target.value)}
                  placeholder="vendor@domain.com or +919876543210"
                  className="input-field text-xs pl-10 focus:ring-emerald-500 focus:border-emerald-500"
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
                  className="input-field text-xs pl-10 focus:ring-emerald-500 focus:border-emerald-500"
                />
                <Lock className="absolute left-3 top-3 text-gray-400" size={15} />
              </div>
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider py-3 rounded-full shadow-lg shadow-emerald-600/10 transition-all flex items-center justify-center gap-1.5"
            >
              {loading ? 'Verifying...' : 'Sign In Merchant'} <ArrowRight size={14} />
            </button>

          </form>

          <div className="text-center text-xs text-gray-450 pt-2 border-t border-gray-150">
            Don't have a vendor account?{' '}
            <Link to="/vendor-register" className="text-emerald-600 hover:text-emerald-800 font-bold underline">
              Register as Vendor
            </Link>
          </div>

        </div>
      </div>

    </div>
  );
};

export default VendorLogin;
