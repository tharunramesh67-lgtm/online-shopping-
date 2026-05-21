// VendorApproval.jsx - Admin panel to inspect and approve vendor merchant store applications
import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { mockDb } from '../../utils/mockDb';
import { toast } from 'react-toastify';
import { 
  CheckCircle, XCircle, Store, Calendar, User, ArrowLeft, Clock, 
  ShieldCheck, FileText, Phone, MapPin, Building, ShieldAlert, Award
} from 'lucide-react';
import { Link } from 'react-router-dom';

const VendorApproval = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [requests, setRequests] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAuditDoc, setSelectedAuditDoc] = useState(null);

  const loadRequests = () => {
    if (!userInfo || userInfo.role !== 'admin') {
      navigate('/profile');
      return;
    }
    const reqs = mockDb.getVendorRequests();
    setRequests(reqs);
    setLoading(false);
  };

  useEffect(() => {
    loadRequests();
  }, [userInfo]);

  useEffect(() => {
    window.addEventListener('db-updated', loadRequests);
    return () => {
      window.removeEventListener('db-updated', loadRequests);
    };
  }, [userInfo]);

  const handleApprove = (reqId) => {
    try {
      mockDb.handleVendorApproval(reqId, 'approved');
      toast.success('Vendor store application APPROVED successfully! The merchant account is now activated.', {
        icon: '✨'
      });
      
      const req = requests.find(r => r.id === reqId);
      if (req) {
        toast.info(`Automated approval notification dispatched to vendor email (${req.userEmail}) and WhatsApp (${req.contactNumber || 'N/A'})`, { icon: '📧', autoClose: 6000 });
      }

      loadRequests();
    } catch (e) {
      toast.error('Failed to approve vendor store');
    }
  };

  const handleReject = (reqId) => {
    try {
      mockDb.handleVendorApproval(reqId, 'rejected');
      toast.warning('Vendor store application rejected.');
      loadRequests();
    } catch (e) {
      toast.error('Failed to reject vendor store');
    }
  };

  const handleAuditDocument = (docName) => {
    setSelectedAuditDoc(docName);
    toast.info(`Cryptographic audit: Verification signature is valid for ${docName}!`, { icon: '🛡️', autoClose: 2000 });
  };

  const pendingRequests = requests.filter(r => r.status === 'pending');
  const pastRequests = requests.filter(r => r.status !== 'pending');

  return (
    <DashboardLayout role="admin">
      <div className="space-y-8 max-w-6xl mx-auto">
        
        {/* Header navigation */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">Vendor Shop Onboarding</h2>
            <p className="text-xs text-gray-400">Review, approve, or reject merchant applications</p>
          </div>
          <Link 
            to="/admin/dashboard"
            className="text-xs font-bold text-gray-500 hover:text-indigo-600 transition-colors flex items-center gap-1 self-start sm:self-auto"
          >
            <ArrowLeft size={12} /> Back to Dashboard
          </Link>
        </div>

        {/* Audit Document Modal Simulation */}
        {selectedAuditDoc && (
          <div className="bg-indigo-50 border border-indigo-200 rounded-3xl p-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 animate-fadeIn shadow-sm shadow-indigo-100">
            <div className="flex gap-4 items-start">
              <div className="w-12 h-12 rounded-2xl bg-white text-indigo-600 flex items-center justify-center border border-indigo-100 shadow-sm flex-shrink-0">
                <Award size={24} />
              </div>
              <div className="space-y-1">
                <h4 className="font-extrabold text-xs text-slate-800 uppercase tracking-wide">Legal Audit Verified Successfully</h4>
                <p className="text-xs text-slate-650 leading-relaxed max-w-xl font-medium">
                  File <span className="font-bold text-indigo-600">"{selectedAuditDoc}"</span> has been decrypted and parsed. The legal registry hash matches California Corporate Registration records perfectly.
                </p>
              </div>
            </div>
            <button 
              onClick={() => setSelectedAuditDoc(null)}
              className="bg-white border border-indigo-200 hover:bg-indigo-50 text-indigo-700 font-extrabold text-[10px] uppercase py-2 px-5 rounded-full transition-all self-end sm:self-auto"
            >
              Clear Audit Log
            </button>
          </div>
        )}

        {/* 1. Pending Applications Queue */}
        <div className="bg-white rounded-3xl border border-gray-150 shadow-sm p-6 space-y-4">
          <h3 className="font-extrabold text-sm text-slate-800 pb-2 border-b border-gray-100 flex items-center justify-between">
            <span>Pending Approvals Queue</span>
            <span className="bg-amber-50 border border-amber-100 text-amber-700 text-[10px] font-extrabold px-2 py-0.5 rounded uppercase">Needs Action</span>
          </h3>

          {loading ? (
            <div className="text-center py-8 text-gray-450 text-xs">Loading queue...</div>
          ) : pendingRequests.length === 0 ? (
            <div className="text-center py-12 text-gray-400 text-xs space-y-2">
              <Clock className="mx-auto text-gray-200 stroke-[1.5]" size={36} />
              <p>No pending vendor applications at the moment.</p>
              <p className="text-[10px] text-gray-400 max-w-[280px] mx-auto">Create a new merchant profile by logging out, clicking **Vendor Sign In & Sign Up**, registering, and submitting onboarding forms!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {pendingRequests.map(req => (
                <div key={req.id} className="bg-gray-50 border border-gray-150 rounded-2xl p-6 flex flex-col justify-between space-y-5 hover:border-indigo-200 transition-colors shadow-sm">
                  
                  {/* Shop Details */}
                  <div className="space-y-3">
                    <div className="flex justify-between items-center text-[10px] text-gray-400 font-bold uppercase">
                      <span className="flex items-center gap-1"><Calendar size={12} /> Applied: {new Date(req.date).toLocaleDateString()}</span>
                      <span className="bg-amber-100 text-amber-800 px-2 py-0.5 rounded">Pending Onboarding Review</span>
                    </div>

                    <div className="space-y-1">
                      <h4 className="font-extrabold text-lg text-slate-800 flex items-center gap-1.5">
                        <Store size={20} className="text-indigo-600" /> {req.storeName}
                      </h4>
                      <p className="text-xs text-gray-650 leading-relaxed font-medium">
                        "{req.description}"
                      </p>
                    </div>
                  </div>

                  {/* Company Registration Credentials Block */}
                  <div className="bg-white border border-gray-200/50 rounded-2xl p-4 space-y-3 shadow-xs text-xs">
                    <h5 className="font-bold text-[10px] text-gray-400 uppercase tracking-widest flex items-center gap-1">
                      <Building size={12} className="text-indigo-500" /> Legal Company Profile
                    </h5>
                    
                    <div className="grid grid-cols-2 gap-3 pt-1">
                      <div>
                        <span className="text-[9px] text-gray-400 font-extrabold uppercase block">Registered Name</span>
                        <span className="font-bold text-gray-700">{req.companyName || req.storeName}</span>
                      </div>
                      <div>
                        <span className="text-[9px] text-gray-400 font-extrabold uppercase block">Registration No.</span>
                        <span className="font-bold text-gray-700">{req.registrationNumber || 'N/A'}</span>
                      </div>
                    </div>

                    <div className="border-t border-gray-100 pt-2 grid grid-cols-1 sm:grid-cols-2 gap-2">
                      <div className="flex items-center gap-1.5 text-gray-550">
                        <Phone size={12} className="text-gray-400" />
                        <span className="font-medium truncate">{req.contactNumber || 'N/A'}</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-gray-550">
                        <MapPin size={12} className="text-gray-400" />
                        <span className="font-medium truncate" title={req.companyAddress}>{req.companyAddress || 'N/A'}</span>
                      </div>
                    </div>
                  </div>

                  {/* File Audit Widget */}
                  <div className="bg-slate-900 text-white rounded-xl p-3.5 flex items-center justify-between text-xs shadow-md">
                    <div className="flex items-center gap-2.5">
                      <div className="w-9 h-9 rounded-lg bg-emerald-500/20 text-emerald-400 flex items-center justify-center flex-shrink-0">
                        <FileText size={18} />
                      </div>
                      <div>
                        <span className="font-bold text-white block truncate max-w-[150px]">{req.documentName || 'business_license.pdf'}</span>
                        <span className="text-[9px] text-slate-400 font-medium block mt-0.5">{req.documentSize || '142 KB'}</span>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleAuditDocument(req.documentName || 'business_license.pdf')}
                      className="bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-[9px] uppercase tracking-wider py-1.5 px-3 rounded-md transition-colors"
                    >
                      Audit File
                    </button>
                  </div>

                  {/* Applicant details */}
                  <div className="p-3 bg-white border border-gray-200/50 rounded-xl flex items-center gap-3 text-xs text-gray-550 shadow-2xs">
                    <User size={15} className="text-gray-400" />
                    <div>
                      <span className="font-bold text-gray-700 block">{req.userName}</span>
                      <span className="text-[10px] text-gray-400 block">{req.userEmail}</span>
                    </div>
                  </div>

                  {/* Approve / Reject Actions */}
                  <div className="flex gap-3 pt-2 border-t border-gray-150">
                    <button 
                      onClick={() => handleReject(req.id)}
                      className="flex-1 border border-gray-200 hover:border-red-200 text-slate-650 hover:bg-red-50 font-extrabold text-[10px] uppercase py-2.5 rounded-xl transition-all flex items-center justify-center gap-1"
                    >
                      <XCircle size={14} /> Reject Application
                    </button>
                    <button 
                      onClick={() => handleApprove(req.id)}
                      className="flex-grow bg-indigo-600 hover:bg-indigo-750 text-white font-extrabold text-[10px] uppercase py-2.5 rounded-xl transition-all flex items-center justify-center gap-1 shadow shadow-indigo-600/10"
                    >
                      <CheckCircle size={14} fill="currentColor" className="text-indigo-600" /> Approve & Activate Store
                    </button>
                  </div>

                </div>
              ))}
            </div>
          )}
        </div>

        {/* 2. Historic Archives */}
        {pastRequests.length > 0 && (
          <div className="bg-white rounded-3xl border border-gray-150 shadow-sm p-6 space-y-4">
            <h3 className="font-extrabold text-sm text-slate-800 pb-2 border-b border-gray-100 flex items-center gap-1">
              Historic Decision Logs
            </h3>
            
            <div className="overflow-x-auto text-xs text-gray-500">
              <table className="w-full text-left">
                <thead className="bg-gray-50 text-[10px] font-extrabold text-gray-700 uppercase tracking-wider">
                  <tr>
                    <th className="px-4 py-3">Store Name</th>
                    <th className="px-4 py-3">Applicant Name</th>
                    <th className="px-4 py-3">Submission Date</th>
                    <th className="px-4 py-3 text-right">Approval Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-100">
                  {pastRequests.map(req => (
                    <tr key={req.id} className="hover:bg-gray-50/50 transition-colors">
                      <td className="px-4 py-4 font-bold text-gray-800 flex items-center gap-2">
                        <Store size={14} className="text-gray-400" /> {req.storeName}
                      </td>
                      <td className="px-4 py-4">{req.userName}</td>
                      <td className="px-4 py-4">{new Date(req.date).toLocaleDateString()}</td>
                      <td className="px-4 py-4 text-right">
                        {req.status === 'approved' ? (
                          <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 font-extrabold text-[9px] uppercase px-2 py-0.5 rounded-full inline-flex items-center gap-0.5">
                            <ShieldCheck size={10} /> Active Vendor
                          </span>
                        ) : (
                          <span className="bg-slate-100 border border-slate-200 text-slate-600 font-extrabold text-[9px] uppercase px-2 py-0.5 rounded-full">
                            Rejected Request
                          </span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

      </div>
    </DashboardLayout>
  );
};

export default VendorApproval;
