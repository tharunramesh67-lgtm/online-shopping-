import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../features/authSlice';
import { mockDb } from '../utils/mockDb';
import { toast } from 'react-toastify';
import { 
  Lock, Mail, ArrowRight, Sparkles, UserPlus, User, Store, ArrowLeft
} from 'lucide-react';

const VendorRegister = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    if (!name || (!email && !phone) || !password) {
      toast.error('Name, Password, and either Email or Phone are required!');
      return;
    }

    try {
      setLoading(true);
      await new Promise(resolve => setTimeout(resolve, 800));

      // 1. Create vendor user inside persistent mockDb
      const userDetails = { name, email, phone, password, role: 'vendor', status: 'pending' };
      mockDb.createUser(userDetails);

      // 2. Automatically log them in
      const result = await dispatch(login({ identifier: email || phone, password })).unwrap();
      toast.success(`Merchant onboarding completed. Welcome, ${result.name}!`, { icon: '🎉' });
      
      // Navigate to vendor dashboard
      navigate('/vendor/dashboard');
    } catch (err) {
      toast.error(err.message || err || 'Failed to register merchant account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans">
      
      {/* Left Column: Visual branding and welcome card (Emerald theme for vendors) */}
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
            <Sparkles size={12} className="animate-spin" /> Vendor Onboarding
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight bg-gradient-to-r from-white to-emerald-250 bg-clip-text text-transparent">
            Join the Merchant Network
          </h2>
          <p className="text-slate-355 text-xs leading-relaxed font-medium">
            Register your business profile to start selling. Your account will automatically request validation from administrators for full marketplace privileges.
          </p>
        </div>

        {/* Footer info */}
        <div className="text-[10px] text-slate-550 font-bold uppercase tracking-wider relative z-10">
          © {new Date().getFullYear()} OmniBazaar Platform
        </div>
      </div>

      {/* Right Column: Secure Form Panel */}
      <div className="flex-1 bg-white p-8 sm:p-16 flex flex-col justify-center items-center">
        <div className="w-full max-w-md space-y-6">
          
          <div className="space-y-2 text-center md:text-left">
            <Link to="/vendor-login" className="inline-flex items-center gap-1.5 text-xs text-gray-400 hover:text-gray-600 mb-4 transition-colors font-medium">
              <ArrowLeft size={14} /> Back to Vendor Login
            </Link>
            <h3 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center justify-center md:justify-start gap-2">
              <UserPlus size={24} className="text-emerald-600" /> Merchant Signup
            </h3>
            <p className="text-xs text-gray-400">Fill in the fields below to create your merchant store</p>
          </div>

          {/* Registration Form */}
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Vendor / Brand Name</label>
              <div className="relative">
                <input 
                  type="text" 
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Acme Tech Solutions"
                  className="input-field text-xs pl-10 focus:ring-emerald-500 focus:border-emerald-500"
                />
                <User className="absolute left-3 top-3 text-gray-400" size={15} />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Business Email Address</label>
              <div className="relative">
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="merchant@domain.com"
                  className="input-field text-xs pl-10 focus:ring-emerald-500 focus:border-emerald-500"
                />
                <Mail className="absolute left-3 top-3 text-gray-400" size={15} />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Phone Number</label>
              <div className="relative">
                <input 
                  type="tel" 
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+919876543210"
                  className="input-field text-xs pl-10 focus:ring-emerald-500 focus:border-emerald-500"
                />
                <User className="absolute left-3 top-3 text-gray-400" size={15} />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Secure Password</label>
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

            <div className="bg-indigo-50 text-[10px] text-indigo-750 p-2.5 rounded-lg border border-indigo-100/60 leading-relaxed font-medium">
              💡 Note: Newly registered vendors will require Admin approval in the console before items go live for search engines.
            </div>

            <button 
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider py-3 rounded-full shadow-lg shadow-emerald-600/10 transition-all flex items-center justify-center gap-1.5"
            >
              {loading ? 'Creating Business Account...' : 'Register Merchant'} <ArrowRight size={14} />
            </button>

          </form>

          <div className="text-center text-xs text-gray-450 border-t border-gray-150 pt-4">
            Already have a vendor account?{' '}
            <Link to="/vendor-login" className="text-emerald-600 hover:text-emerald-800 font-bold underline">
              Sign In Securely
            </Link>
          </div>

        </div>
      </div>

    </div>
  );
};

export default VendorRegister;
