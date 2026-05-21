import React, { useState } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate } from 'react-router-dom';
import { logout, reset, switchRole } from '../features/authSlice';
import { LayoutDashboard, Users, UserCircle, LogOut, Package, Store, Sparkles, X, Home, Tags } from 'lucide-react';
import { toast } from 'react-toastify';

const DashboardLayout = ({ children, role }) => {
  const { userInfo } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [isDemoBarCollapsed, setIsDemoBarCollapsed] = useState(false);

  const handleLogout = () => {
    dispatch(logout());
    dispatch(reset());
    navigate('/login');
  };


  const getNavItems = () => {
    if (role === 'admin') {
      return [
        { name: 'Admin Console', path: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Vendor Approvals', path: '/admin/vendors', icon: Store },
        { name: 'Categories & Brands', path: '/admin/categories', icon: Tags },
      ];
    } else if (role === 'vendor') {
      return [
        { name: 'Vendor Dashboard', path: '/vendor/dashboard', icon: LayoutDashboard },
        { name: 'Manage Products', path: '/vendor/products', icon: Package },
      ];
    } else {
      return [
        { name: 'My Profile', path: '/profile', icon: UserCircle },
      ];
    }
  };

  const navItems = getNavItems();

  return (
    <div className="flex h-screen bg-gray-50 font-sans relative">
      


      {/* Sidebar */}
      <aside className="w-64 bg-dark text-white flex flex-col flex-shrink-0 shadow-lg">
        <div className="h-16 flex items-center justify-between px-6 border-b border-gray-800">
          <Link to="/home" className="flex items-center gap-2">
            <div className="w-7 h-7 rounded bg-indigo-600 flex items-center justify-center text-white">
              <Store size={14} />
            </div>
            <span className="text-lg font-bold text-white">OmniBazaar</span>
          </Link>
          <span className="text-[10px] bg-slate-800 text-slate-400 font-extrabold px-1.5 py-0.5 rounded border border-slate-700 select-none">
            {role.toUpperCase()}
          </span>
        </div>
        <nav className="flex-1 px-4 py-6 space-y-2 overflow-y-auto">
          {/* Main Storefront shortcut */}
          <Link
            to="/home"
            className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-400 hover:bg-gray-850 hover:text-white transition-colors"
          >
            <Home size={18} />
            <span>Go To Storefront</span>
          </Link>

          <div className="border-t border-slate-800 my-4"></div>

          {navItems.map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className="flex items-center space-x-3 px-4 py-3 rounded-lg text-gray-300 hover:bg-gray-850 hover:text-white transition-colors"
            >
              <item.icon size={18} />
              <span>{item.name}</span>
            </Link>
          ))}
        </nav>
        
        <div className="p-4 border-t border-gray-800 space-y-2 bg-gray-950/20">
          <div className="flex items-center gap-3 px-3 py-2">
            <img 
              src={userInfo?.profileImage || 'https://via.placeholder.com/150'} 
              alt="avatar" 
              className="w-9 h-9 rounded-full object-cover border border-slate-700" 
            />
            <div className="min-w-0 flex-1">
              <h4 className="font-bold text-xs text-white truncate">{userInfo?.name}</h4>
              <p className="text-[10px] text-slate-400 truncate">{userInfo?.email}</p>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center space-x-3 w-full px-4 py-3 text-gray-400 hover:bg-gray-850 hover:text-red-400 transition-colors rounded-lg text-sm"
          >
            <LogOut size={18} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white shadow-sm flex items-center justify-between px-8 border-b border-gray-150 flex-shrink-0">
          <h2 className="text-lg font-bold text-gray-800">
            {role === 'admin' ? 'Platform Administrator' : role === 'vendor' ? 'Vendor Merchant Suite' : 'My Account Profile'}
          </h2>
          <div className="flex items-center space-x-4">
            <div className="text-right">
              <span className="text-xs text-gray-400 block font-medium">Logged in as</span>
              <span className="text-sm font-bold text-gray-700">{userInfo?.name}</span>
            </div>
          </div>
        </header>
        <main className="flex-1 overflow-x-hidden overflow-y-auto bg-gray-50 p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default DashboardLayout;
