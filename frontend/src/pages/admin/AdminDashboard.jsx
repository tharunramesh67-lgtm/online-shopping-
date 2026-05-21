// AdminDashboard.jsx - Platform operator panel for role management, KPI metrics, and user controls
import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { mockDb } from '../../utils/mockDb';
import { toast } from 'react-toastify';
import { 
  Users, IndianRupee, Store, Package, Settings, AlertCircle, 
  CheckCircle2, ArrowRight, UserMinus, ShieldAlert, ShieldCheck
} from 'lucide-react';

const AdminDashboard = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  // Metrics
  const [globalSales, setGlobalSales] = useState(0);
  const [vendorsCount, setVendorsCount] = useState(0);
  const [productsCount, setProductsCount] = useState(0);
  const [pendingCount, setPendingCount] = useState(0);

  // List of all platform users
  const [platformUsers, setPlatformUsers] = useState([]);

  const loadAdminData = () => {
    if (!userInfo || userInfo.role !== 'admin') {
      toast.error('Access denied. Admin portal is restricted to administrators only.');
      navigate('/profile');
      return;
    }

    // 1. Calculate system-wide global sales
    const allOrders = mockDb.getOrders();
    const salesSum = allOrders.reduce((acc, o) => acc + o.total, 0);
    setGlobalSales(salesSum);

    // 2. Count active vendors
    const allUsers = mockDb.getUsers();
    setPlatformUsers(allUsers);
    const vCount = allUsers.filter(u => u.role === 'vendor').length;
    setVendorsCount(vCount);

    // 3. Count products
    setProductsCount(mockDb.getProducts().length);

    // 4. Pending vendor requests
    const pendingReqs = mockDb.getVendorRequests().filter(r => r.status === 'pending').length;
    setPendingCount(pendingReqs);
  };

  useEffect(() => {
    loadAdminData();
  }, [userInfo]);

  useEffect(() => {
    window.addEventListener('db-updated', loadAdminData);
    return () => {
      window.removeEventListener('db-updated', loadAdminData);
    };
  }, [userInfo]);

  // Handle Role Change Promote/Demote
  const handleRoleChange = (userId, newRole) => {
    try {
      mockDb.updateUserRole(userId, newRole);
      toast.success(`User role adjusted to ${newRole.toUpperCase()} successfully!`, {
        icon: '👑'
      });
      loadAdminData();
    } catch (e) {
      toast.error('Failed to change user role');
    }
  };

  // Handle User Status toggle (Suspend / Reactivate)
  const handleToggleStatus = (userId, isCurrentlySuspended) => {
    try {
      mockDb.updateUserStatus(userId, !isCurrentlySuspended);
      const action = isCurrentlySuspended ? 'reactivated' : 'suspended';
      
      if (isCurrentlySuspended) {
        toast.success('User account reactivated successfully!', { icon: '✓' });
      } else {
        toast.warning('User account suspended! This account is temporarily blocked.', { icon: '⚠️' });
      }
      loadAdminData();
    } catch (e) {
      toast.error('Failed to toggle status');
    }
  };

  return (
    <DashboardLayout role="admin">
      <div className="space-y-8 max-w-6xl mx-auto animate-in fade-in duration-250">
        
        {/* Banner */}
        <div className="bg-gradient-to-r from-slate-900 to-indigo-950 rounded-3xl p-6 sm:p-8 text-white shadow-xl relative overflow-hidden flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="absolute top-[-30px] right-[-30px] w-24 h-24 bg-indigo-500/10 rounded-full blur-xl"></div>
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">Platform Control Center</h2>
            <p className="text-xs text-slate-350">
              Welcome, Administrator {userInfo?.name}. Review global performance metrics, approve vendors, and adjust user role credentials.
            </p>
          </div>
          
          <div className="flex gap-2">
            <Link 
              to="/admin/vendors"
              className="bg-indigo-600 hover:bg-indigo-750 text-white font-extrabold text-xs uppercase tracking-wider px-5 py-2.5 rounded-full transition-colors flex items-center gap-1.5 shadow"
            >
              Pending Approvals ({pendingCount}) <ArrowRight size={14} />
            </Link>
          </div>
        </div>

        {/* Global KPIs cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Global Revenue */}
          <div className="bg-white rounded-2xl border border-gray-150 p-6 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
              <IndianRupee size={22} />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-extrabold tracking-wider">Global Sales</span>
              <h4 className="text-xl font-extrabold text-slate-800">₹{globalSales.toLocaleString('en-IN')}</h4>
            </div>
          </div>

          {/* Platform Members */}
          <div className="bg-white rounded-2xl border border-gray-150 p-6 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
              <Users size={22} />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-extrabold tracking-wider">Active Members</span>
              <h4 className="text-xl font-extrabold text-slate-800">{platformUsers.length} Users</h4>
            </div>
          </div>

          {/* Total Listed items */}
          <div className="bg-white rounded-2xl border border-gray-150 p-6 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
              <Package size={22} />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-extrabold tracking-wider">Total Products</span>
              <h4 className="text-xl font-extrabold text-slate-800">{productsCount} Listed</h4>
            </div>
          </div>

          {/* Active Vendor Stores */}
          <div className="bg-white rounded-2xl border border-gray-150 p-6 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
              <Store size={22} />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-extrabold tracking-wider">Active Merchants</span>
              <h4 className="text-xl font-extrabold text-slate-800">{vendorsCount} Store(s)</h4>
            </div>
          </div>

        </div>

        {/* Global Role Management Table */}
        <div className="bg-white rounded-3xl border border-gray-150 shadow-sm p-6 space-y-4">
          <div className="flex justify-between items-center pb-2 border-b border-gray-100">
            <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-1.5">
              Global Platform Accounts & Role Management
            </h3>
            <span className="text-[10px] bg-slate-850 text-slate-400 font-extrabold px-2 py-0.5 rounded select-none uppercase border border-slate-700">Admin Authority</span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-500">
              <thead className="text-[10px] uppercase font-extrabold tracking-wider bg-gray-50 text-gray-700">
                <tr>
                  <th className="px-4 py-3">Member Details</th>
                  <th className="px-4 py-3">Authority Level</th>
                  <th className="px-4 py-3">Account Status</th>
                  <th className="px-4 py-3 text-right">Interactive Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {platformUsers.map(user => {
                  const isSuspended = user.status === 'suspended';

                  return (
                    <tr key={user.id} className="hover:bg-gray-50/50 transition-colors">
                      
                      {/* Member Info */}
                      <td className="px-4 py-4 flex items-center gap-3">
                        <img 
                          src={user.profileImage || 'https://via.placeholder.com/150'} 
                          alt={user.name} 
                          className="w-9 h-9 rounded-full object-cover border border-slate-200" 
                        />
                        <div className="min-w-0">
                          <span className="font-bold text-gray-800 block">{user.name}</span>
                          <span className="text-[10px] text-gray-400 block mt-0.5">{user.email}</span>
                        </div>
                      </td>

                      {/* Authority */}
                      <td className="px-4 py-4">
                        <select 
                          value={user.role}
                          onChange={(e) => handleRoleChange(user.id, e.target.value)}
                          className="bg-gray-50 border border-gray-250 rounded-full py-1.5 px-3 font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-indigo-500 cursor-pointer text-[10px]"
                        >
                          <option value="customer">Customer Member</option>
                          <option value="vendor">Vendor Merchant</option>
                          <option value="admin">Platform Operator</option>
                        </select>
                      </td>

                      {/* Status */}
                      <td className="px-4 py-4">
                        {isSuspended ? (
                          <span className="bg-rose-50 border border-rose-100 text-rose-700 font-extrabold text-[9px] uppercase px-2 py-0.5 rounded-full inline-flex items-center gap-0.5">
                            <ShieldAlert size={10} /> Suspended
                          </span>
                        ) : (
                          <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 font-semibold text-[9px] uppercase px-2 py-0.5 rounded-full inline-flex items-center gap-0.5">
                            <CheckCircle2 size={10} /> Active Account
                          </span>
                        )}
                      </td>

                      {/* Interactive toggle block */}
                      <td className="px-4 py-4 text-right space-x-2">
                        {user.id !== userInfo.id ? (
                          <button 
                            onClick={() => handleToggleStatus(user.id, isSuspended)}
                            className={`px-3 py-1.5 rounded-xl text-[10px] font-extrabold uppercase transition-colors inline-flex items-center gap-1 ${isSuspended ? 'bg-emerald-50 border border-emerald-150 text-emerald-600 hover:bg-emerald-100' : 'bg-rose-50 border border-rose-150 text-rose-600 hover:bg-rose-100'}`}
                          >
                            {isSuspended ? (
                              <>
                                <ShieldCheck size={12} /> Reactivate
                              </>
                            ) : (
                              <>
                                <UserMinus size={12} /> Suspend
                              </>
                            )}
                          </button>
                        ) : (
                          <span className="text-[10px] text-gray-400 font-bold block pr-4">Self Admin</span>
                        )}
                      </td>

                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
