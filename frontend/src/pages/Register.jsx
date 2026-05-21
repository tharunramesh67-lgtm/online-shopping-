// Register.jsx - Premium Auth Signup screen with role selection and automated onboarding login
import React, { useState } from 'react';
import { useDispatch } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import { login } from '../features/authSlice';
import { mockDb } from '../utils/mockDb';
import { toast } from 'react-toastify';
import { 
  Lock, Mail, ArrowRight, Sparkles, UserPlus, User, Store, ShieldCheck
} from 'lucide-react';

const Register = () => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('customer'); // customer or vendor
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
      // Simulate minor network latency for premium visual feel
      await new Promise(resolve => setTimeout(resolve, 800));

      // 1. Create user inside persistent mockDb
      const userDetails = { name, email, phone, password, role };
      const newUser = mockDb.createUser(userDetails);

      // 2. Automatically log them in in Redux using created credentials
      const result = await dispatch(login({ identifier: email || phone, password })).unwrap();
      toast.success(`Welcome to the platform, ${result.name}!`, { icon: '🎉' });
      
      // Route based on role
      if (result.role === 'vendor') {
        navigate('/vendor/dashboard');
      } else {
        navigate('/home');
      }
    } catch (err) {
      toast.error(err.message || err || 'Failed to register account');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex flex-col md:flex-row font-sans">
      
      {/* Left Column: Visual branding and welcome card */}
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
            <Sparkles size={12} className="animate-spin" /> Live User Onboarding
          </span>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold tracking-tight leading-tight bg-gradient-to-r from-white to-indigo-200 bg-clip-text text-transparent">
            Join the OmniBazaar Platform
          </h2>
          <p className="text-slate-355 text-xs leading-relaxed font-medium">
            Create a buyer or vendor profile and start exploring thousands of products from verified merchants across India.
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
            <h3 className="text-2xl font-extrabold text-gray-900 tracking-tight flex items-center justify-center md:justify-start gap-2">
              <UserPlus size={24} className="text-indigo-600" /> Create Account
            </h3>
            <p className="text-xs text-gray-400">Fill in the fields below to register your persistent profile</p>
          </div>

          {/* Registration Form */}
          <form onSubmit={handleRegisterSubmit} className="space-y-4">
            
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Display Name</label>
              <div className="relative">
                <input 
                  type="text" 
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Alice Cooper"
                  className="input-field text-xs pl-10"
                />
                <User className="absolute left-3 top-3 text-gray-400" size={15} />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Email Address</label>
              <div className="relative">
                <input 
                  type="email" 
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="name@domain.com"
                  className="input-field text-xs pl-10"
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
                  className="input-field text-xs pl-10"
                />
                <User className="absolute left-3 top-3 text-gray-400" size={15} />
              </div>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-gray-700">Password</label>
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
              {loading ? 'Creating...' : 'Register Profile'} <ArrowRight size={14} />
            </button>

          </form>

          <div className="text-center text-xs text-gray-450">
            Already have an account?{' '}
            <Link to="/login" className="text-indigo-600 hover:text-indigo-800 font-bold underline">
              Sign In Securely
            </Link>
          </div>

        </div>
      </div>

    </div>
  );
};

export default Register;
