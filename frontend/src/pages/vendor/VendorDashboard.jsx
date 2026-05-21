// VendorDashboard.jsx - Premium dashboard for vendor store analytics and order fulfillment
import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { mockDb } from '../../utils/mockDb';
import { toast } from 'react-toastify';
import { 
  ShoppingBag, Star, TrendingUp, Settings, ArrowRight, UploadCloud, 
  RefreshCw, CheckCircle2, ShieldCheck, XCircle, Store, Box, 
  MapPin, AlertCircle, ShoppingCart, IndianRupee, Package, UserMinus, ArrowUpRight,
  FileCheck, Lock, Clock, FileText
} from 'lucide-react';
import MapPicker from '../../components/MapPicker';

const VendorDashboard = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  // Metrics
  const [totalSales, setTotalSales] = useState(0);
  const [ordersCount, setOrdersCount] = useState(0);
  const [productsCount, setProductsCount] = useState(0);
  const [lowStockCount, setLowStockCount] = useState(0);

  // Lists
  const [vendorOrders, setVendorOrders] = useState([]);
  const [lowStockProducts, setLowStockProducts] = useState([]);

  // Onboarding Form States
  const [storeName, setStoreName] = useState('');
  const [description, setDescription] = useState('');
  const [companyName, setCompanyName] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState(userInfo?.vendorDetails?.registrationNumber || '');
  const [contactNumber, setContactNumber] = useState(userInfo?.vendorDetails?.contactNumber || '');
  const [companyAddress, setCompanyAddress] = useState(userInfo?.vendorDetails?.companyAddress || '');

  // Vendor precise location state
  const [district, setDistrict] = useState(userInfo?.vendorDetails?.location?.district || '');
  const [vendorState, setVendorState] = useState(userInfo?.vendorDetails?.location?.state || '');
  const [pincode, setPincode] = useState(userInfo?.vendorDetails?.location?.pincode || '');
  const [mapPosition, setMapPosition] = useState(userInfo?.vendorDetails?.location?.lat ? { lat: userInfo.vendorDetails.location.lat, lng: userInfo.vendorDetails.location.lng } : null);

  // File Upload Simulation States
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadCompleted, setUploadCompleted] = useState(false);

  // Get live DB status (forces reactivity even if Redux is slightly stale)
  const dbUser = mockDb.getUsers().find(u => u.id === userInfo?.id);
  const currentStatus = dbUser?.status || 'pending';

  const loadVendorData = () => {
    if (!userInfo || userInfo.role !== 'vendor') {
      toast.error('Unauthorized access. Redirected to customer profile.');
      navigate('/profile');
      return;
    }

    // Only load store metrics if the user is active/approved
    if (currentStatus === 'active') {
      const allProducts = mockDb.getProducts();
      const myProducts = allProducts.filter(p => p.vendorId === userInfo.id);
      setProductsCount(myProducts.length);

      const lowStock = myProducts.filter(p => p.stock <= 5);
      setLowStockProducts(lowStock);
      setLowStockCount(lowStock.length);

      const allOrders = mockDb.getOrders();
      const myOrders = allOrders.filter(order => 
        order.items.some(item => item.vendorId === userInfo.id)
      );
      setVendorOrders(myOrders);
      setOrdersCount(myOrders.length);

      let revenue = 0;
      myOrders.forEach(order => {
        order.items.forEach(item => {
          if (item.vendorId === userInfo.id) {
            revenue += (item.price * item.quantity);
          }
        });
      });
      setTotalSales(revenue);
    }
  };

  useEffect(() => {
    loadVendorData();
  }, [userInfo, currentStatus]);

  useEffect(() => {
    window.addEventListener('db-updated', loadVendorData);
    return () => {
      window.removeEventListener('db-updated', loadVendorData);
    };
  }, [userInfo, currentStatus]);

  const handleUpdateStatus = (orderId, newStatus) => {
    try {
      mockDb.updateOrderStatus(orderId, newStatus);
      toast.success(`Order status updated to ${newStatus.toUpperCase()} successfully!`, {
        icon: '📦'
      });
      loadVendorData();
    } catch (e) {
      toast.error('Failed to update status');
    }
  };

  const handleSimulatedUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setSelectedFile(file);
    setIsUploading(true);
    setUploadProgress(0);
    setUploadCompleted(false);

    let progress = 0;
    const interval = setInterval(() => {
      progress += 20;
      setUploadProgress(progress);
      if (progress >= 100) {
        clearInterval(interval);
        setIsUploading(false);
        setUploadCompleted(true);
        toast.success(`Uploaded ${file.name} successfully!`, { icon: '📄' });
      }
    }, 150);
  };

  const handleOnboardingSubmit = (e) => {
    e.preventDefault();
    if (!storeName || !description || !companyName || !registrationNumber || !companyAddress || !contactNumber) {
      toast.error('Please complete all company credentials');
      return;
    }
    if (!uploadCompleted) {
      toast.error('Please upload your business registration/license documents');
      return;
    }

    const location = {
      addressLine: companyAddress,
      district,
      state: vendorState,
      pincode,
      lat: mapPosition?.lat || null,
      lng: mapPosition?.lng || null
    };

    const onboardingData = {
      storeName,
      description,
      companyName,
      registrationNumber,
      companyAddress,
      contactNumber,
      location,
      documentName: selectedFile?.name || 'business_license.pdf',
      documentSize: selectedFile ? `${(selectedFile.size / 1024).toFixed(0)} KB` : '142 KB'
    };

    mockDb.submitVendorOnboarding(userInfo.id, onboardingData);
    toast.success('Company application submitted successfully for administrator review!', { icon: '🚀' });
    loadVendorData();
  };

  const handleResetApplication = () => {
    mockDb.updateUser(userInfo.id, { status: 'pending' });
    toast.info('Application form reset. You can now modify and resubmit your details.');
    loadVendorData();
  };

  // ================= CONDITIONAL RENDER: 1. PENDING (ONBOARDING FORM) =================
  if (currentStatus === 'pending') {
    return (
      <DashboardLayout role="vendor">
        <div className="max-w-4xl mx-auto space-y-8 py-4">
          
          <div className="bg-gradient-to-r from-emerald-600 to-teal-500 rounded-3xl p-8 sm:p-10 text-white shadow-xl relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-tr from-white/10 via-transparent to-transparent pointer-events-none"></div>
            <div className="relative z-10 space-y-3">
              <span className="bg-emerald-500/35 text-[10px] uppercase font-extrabold px-3 py-1 rounded-full border border-emerald-450 tracking-wider">Onboarding Phase 1</span>
              <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">Business Profile & Verification</h2>
              <p className="text-emerald-100 text-xs max-w-2xl leading-relaxed">
                Welcome to the merchant suite. To ensure compliance and verify your brand for customer semantic search, please upload your company documentation and credentials below.
              </p>
            </div>
          </div>

          <form onSubmit={handleOnboardingSubmit} className="bg-white rounded-3xl border border-gray-150 shadow-sm p-6 sm:p-8 space-y-6">
            <h3 className="text-base font-extrabold text-slate-800 pb-3 border-b border-gray-100 flex items-center gap-2">
              <Store size={20} className="text-emerald-600" /> Complete Company Profile
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              
              {/* Left Column: Basic Store details */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700">Display Store Name</label>
                  <input 
                    type="text" 
                    required
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    placeholder="e.g. Bob Tech Hub"
                    className="input-field text-xs"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700">Store / Business Description</label>
                  <textarea 
                    required
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Provide a high-quality description of products you intend to retail..."
                    rows={4}
                    className="input-field text-xs py-2 h-28 resize-none"
                  />
                </div>
              </div>

              {/* Right Column: Legally Registered Company details */}
              <div className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700">Legally Registered Company Name</label>
                  <input 
                    type="text" 
                    required
                    value={companyName}
                    onChange={(e) => setCompanyName(e.target.value)}
                    placeholder="e.g. Acme Tech Solutions LLC"
                    className="input-field text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Company Registration No.</label>
                    <input 
                      type="text" 
                      required
                      value={registrationNumber}
                      onChange={(e) => setRegistrationNumber(e.target.value)}
                      placeholder="e.g. CRN-982481-A"
                      className="input-field text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Business Phone Number</label>
                    <input 
                      type="text" 
                      required
                      value={contactNumber}
                      onChange={(e) => setContactNumber(e.target.value)}
                      placeholder="e.g. +1 (555) 019-2834"
                      className="input-field text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700">Registered Office Address / Shop Location</label>
                  <input 
                    type="text" 
                    required
                    value={companyAddress}
                    onChange={(e) => setCompanyAddress(e.target.value)}
                    placeholder="e.g. 458 Innovation Way, Suite 10, Silicon Valley, CA"
                    className="input-field text-xs"
                  />
                </div>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">District / City</label>
                    <input 
                      type="text" 
                      required
                      value={district}
                      onChange={(e) => setDistrict(e.target.value)}
                      placeholder="e.g. Bengaluru"
                      className="input-field text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">State / Region</label>
                    <input 
                      type="text" 
                      required
                      value={vendorState}
                      onChange={(e) => setVendorState(e.target.value)}
                      placeholder="e.g. Karnataka"
                      className="input-field text-xs"
                    />
                  </div>
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700">Pincode</label>
                  <input 
                    type="text" 
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="e.g. 560001"
                    className="input-field text-xs"
                  />
                </div>
              </div>

            </div>

            {/* Precise Map Location */}
            <div className="border-t border-gray-100 pt-6 space-y-3">
              <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                <MapPin size={16} className="text-indigo-600" /> Exact Store Map Pin
              </label>
              <p className="text-[10px] text-gray-400 font-bold mb-2">Click on the map to accurately place a pin on your retail outlet. This helps customers locate you via semantic search.</p>
              <MapPicker 
                initialPosition={mapPosition} 
                onPositionChange={setMapPosition} 
                onAddressFetch={(data) => {
                  if (data.addressLine) setCompanyAddress(data.addressLine);
                  if (data.district) setDistrict(data.district);
                  if (data.state) setVendorState(data.state);
                  if (data.pincode) setPincode(data.pincode);
                  toast.success('Address details auto-filled from map!', { icon: '📍' });
                }}
              />
            </div>

            {/* Document Upload Widget */}
            <div className="border-t border-gray-100 pt-6 space-y-3">
              <label className="text-xs font-bold text-gray-700 block">Required Documentation (Business License / Registration Certificate)</label>
              
              <div className="border-2 border-dashed border-gray-200 rounded-2xl p-6 hover:border-emerald-500/50 hover:bg-emerald-50/10 transition-all flex flex-col items-center justify-center text-center relative group">
                <input 
                  type="file" 
                  accept=".pdf,.doc,.docx,.png,.jpg"
                  onChange={handleSimulatedUpload}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  disabled={isUploading}
                />
                
                {isUploading ? (
                  <div className="space-y-3 py-2">
                    <RefreshCw className="animate-spin text-emerald-600 mx-auto" size={28} />
                    <div className="space-y-1">
                      <p className="text-xs font-bold text-gray-700">Simulating Document Upload...</p>
                      <div className="w-48 bg-gray-150 h-1.5 rounded-full overflow-hidden mx-auto">
                        <div className="bg-emerald-600 h-full rounded-full transition-all duration-150" style={{ width: `${uploadProgress}%` }}></div>
                      </div>
                    </div>
                  </div>
                ) : uploadCompleted ? (
                  <div className="space-y-2 py-1 text-emerald-600">
                    <FileCheck className="mx-auto" size={32} />
                    <div>
                      <p className="text-xs font-bold text-gray-800">Successfully Loaded: {selectedFile?.name}</p>
                      <p className="text-[10px] text-gray-400">Click or drag another file to replace</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-2 text-gray-400">
                    <UploadCloud className="mx-auto text-gray-300 group-hover:text-emerald-500 transition-colors" size={32} />
                    <div>
                      <p className="text-xs font-bold text-gray-700 group-hover:text-emerald-600 transition-colors">Click to Browse Corporate Docs</p>
                      <p className="text-[10px] text-gray-400">Supports PDF, DOCX, or Image formats up to 10MB</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Submit Button */}
            <div className="border-t border-gray-100 pt-6 flex justify-end">
              <button 
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider py-3 px-8 rounded-full shadow-lg shadow-emerald-600/10 transition-all flex items-center gap-1.5"
              >
                Submit Application <ArrowRight size={14} />
              </button>
            </div>

          </form>

        </div>
      </DashboardLayout>
    );
  }

  // ================= CONDITIONAL RENDER: 2. PENDING APPROVAL (TIMELINE TRACKING) =================
  if (currentStatus === 'pending_approval') {
    const activeReq = mockDb.getVendorRequests().find(r => r.userId === userInfo?.id);
    
    return (
      <DashboardLayout role="vendor">
        <div className="max-w-3xl mx-auto py-8">
          
          <div className="bg-white rounded-3xl border border-gray-150 shadow-sm p-6 sm:p-10 space-y-8 flex flex-col items-center text-center">
            
            {/* Status Icon */}
            <div className="w-16 h-16 bg-amber-50 rounded-full border border-amber-250/30 flex items-center justify-center text-amber-500 animate-pulse">
              <Clock size={32} />
            </div>

            {/* Greeting */}
            <div className="space-y-2 max-w-lg">
              <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Onboarding Review Active</h2>
              <p className="text-xs text-gray-400 leading-relaxed font-medium">
                Thank you for submitting your business details for <span className="font-bold text-slate-800">"{activeReq?.storeName || 'Your Store'}"</span>. 
                Our platform administrators are currently verifying your credentials and licensing records.
              </p>
            </div>

            {/* Submitted Info Capsule */}
            <div className="w-full bg-gray-50 border border-gray-150 rounded-2xl p-4 sm:p-5 text-left text-xs grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <span className="text-[10px] text-gray-400 font-extrabold uppercase block mb-1">Company Registered Name</span>
                <span className="font-bold text-gray-800">{activeReq?.companyName || 'N/A'}</span>
              </div>
              <div>
                <span className="text-[10px] text-gray-400 font-extrabold uppercase block mb-1">Registration No. / License</span>
                <span className="font-bold text-gray-800">{activeReq?.registrationNumber || 'N/A'}</span>
              </div>
              <div className="sm:col-span-2 border-t border-gray-200/60 pt-3">
                <span className="text-[10px] text-gray-400 font-extrabold uppercase block mb-1 flex items-center gap-1">
                  <FileText size={12} /> Uploaded Document Details
                </span>
                <span className="font-medium text-emerald-600 block">{activeReq?.documentName} ({activeReq?.documentSize})</span>
              </div>
            </div>

            {/* Step-by-Step Progress Timeline */}
            <div className="w-full border-t border-gray-150 pt-8 space-y-6">
              <h3 className="font-bold text-xs text-gray-400 uppercase tracking-widest text-left">Verification Progress Timeline</h3>
              
              <div className="relative pl-8 space-y-8 text-left border-l-2 border-gray-100">
                
                {/* Step 1 */}
                <div className="relative">
                  <span className="absolute left-[-41px] top-0 w-6 h-6 bg-emerald-50 text-emerald-600 border border-emerald-250 rounded-full flex items-center justify-center text-xs font-bold">
                    ✓
                  </span>
                  <div>
                    <h4 className="font-bold text-xs text-gray-850">Step 1: Merchant Profile Initialized</h4>
                    <p className="text-[10px] text-gray-400 mt-0.5">Account created and connected to simulated Supabase DB.</p>
                  </div>
                </div>

                {/* Step 2 */}
                <div className="relative">
                  <span className="absolute left-[-41px] top-0 w-6 h-6 bg-emerald-50 text-emerald-600 border border-emerald-250 rounded-full flex items-center justify-center text-xs font-bold">
                    ✓
                  </span>
                  <div>
                    <h4 className="font-bold text-xs text-gray-850">Step 2: Corporate Records Submitted</h4>
                    <p className="text-[10px] text-gray-400 mt-0.5">Company credentials and legal business filings loaded successfully.</p>
                  </div>
                </div>

                {/* Step 3 */}
                <div className="relative">
                  <span className="absolute left-[-41px] top-0 w-6 h-6 bg-amber-50 text-amber-600 border border-amber-250 rounded-full flex items-center justify-center text-[10px] font-bold animate-pulse">
                    ●
                  </span>
                  <div>
                    <h4 className="font-bold text-xs text-amber-700">Step 3: Administrator Console Audit</h4>
                    <p className="text-[10px] text-gray-450 mt-0.5">The administrator (**Charlie Admin**) is validating licensing codes inside the admin dashboard panel.</p>
                  </div>
                </div>

                {/* Step 4 */}
                <div className="relative">
                  <span className="absolute left-[-41px] top-0 w-6 h-6 bg-gray-50 text-gray-300 border border-gray-200 rounded-full flex items-center justify-center text-xs font-bold">
                    <Lock size={10} />
                  </span>
                  <div>
                    <h4 className="font-bold text-xs text-gray-400">Step 4: Active Marketplace Workspace Release</h4>
                    <p className="text-[10px] text-gray-350 mt-0.5">Activation and loading of real-time catalog edits, description formatting tools, and billing trackers.</p>
                  </div>
                </div>

              </div>
            </div>

          </div>

        </div>
      </DashboardLayout>
    );
  }

  // ================= CONDITIONAL RENDER: 3. REJECTED (RE-APPLY FORM) =================
  if (currentStatus === 'rejected') {
    return (
      <DashboardLayout role="vendor">
        <div className="max-w-2xl mx-auto py-8">
          
          <div className="bg-white rounded-3xl border border-gray-150 shadow-sm p-6 sm:p-10 space-y-6 flex flex-col items-center text-center">
            
            {/* Status Icon */}
            <div className="w-16 h-16 bg-rose-50 rounded-full border border-rose-250/30 flex items-center justify-center text-rose-500">
              <XCircle size={32} />
            </div>

            {/* Warning Details */}
            <div className="space-y-2 max-w-lg">
              <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Application Suspended / Rejected</h2>
              <p className="text-xs text-gray-400 leading-relaxed font-medium">
                We were unable to verify your company's credentials or licensing details. This might be due to missing files, incorrect registration identifiers, or incomplete legal listings.
              </p>
            </div>

            {/* Resolution */}
            <div className="w-full bg-rose-50/50 border border-rose-100 rounded-2xl p-5 text-left text-xs space-y-2">
              <span className="text-[10px] text-rose-800 font-extrabold uppercase block tracking-wider">Required Correction Actions:</span>
              <p className="text-slate-650 leading-relaxed font-medium">
                Please reset the application below to re-verify your business address, correct the Company Registration Number, and upload a valid Business Registration Certificate in high-resolution format.
              </p>
            </div>

            {/* Reset Application Link */}
            <button 
              onClick={handleResetApplication}
              className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider py-3 px-8 rounded-full shadow-lg shadow-emerald-600/10 transition-all flex items-center gap-1.5"
            >
              Reset Application & Re-apply
            </button>

          </div>

        </div>
      </DashboardLayout>
    );
  }

  // ================= CONDITIONAL RENDER: 4. ACTIVE (REAL VENDOR DASHBOARD) =================
  return (
    <DashboardLayout role="vendor">
      <div className="space-y-8 max-w-6xl mx-auto">
        
        {/* Hello Store Banner */}
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-gray-150 shadow-sm flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">
              Welcome Back, {userInfo?.name}!
            </h2>
            <p className="text-xs text-gray-400">
              Manage your shop <span className="font-bold text-emerald-600">"{userInfo?.vendorDetails?.storeName || 'Bob Tech Hub'}"</span> listings and shipments.
            </p>
          </div>
          <Link 
            to="/vendor/products"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider px-6 py-2.5 rounded-full shadow-md shadow-emerald-600/10 transition-colors flex items-center gap-1.5"
          >
            <Package size={14} /> Add Product Listings
          </Link>
        </div>

        {/* Analytics Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          
          {/* Total Sales Revenue */}
          <div className="bg-white rounded-2xl border border-gray-150 p-6 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
              <IndianRupee size={22} />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-extrabold tracking-wider">Total Sales</span>
              <h4 className="text-xl font-extrabold text-slate-800">₹{totalSales.toLocaleString('en-IN')}</h4>
            </div>
          </div>

          {/* Orders Received */}
          <div className="bg-white rounded-2xl border border-gray-150 p-6 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
              <ShoppingCart size={22} />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-extrabold tracking-wider">Orders Received</span>
              <h4 className="text-xl font-extrabold text-slate-800">{ordersCount} Order(s)</h4>
            </div>
          </div>

          {/* Products Listed */}
          <div className="bg-white rounded-2xl border border-gray-150 p-6 flex items-center gap-4 shadow-sm">
            <div className="w-12 h-12 rounded-xl bg-purple-50 text-purple-600 flex items-center justify-center flex-shrink-0">
              <Package size={22} />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-extrabold tracking-wider">Products Listed</span>
              <h4 className="text-xl font-extrabold text-slate-800">{productsCount} item(s)</h4>
            </div>
          </div>

          {/* Low Stock Alerts */}
          <div className="bg-white rounded-2xl border border-gray-150 p-6 flex items-center gap-4 shadow-sm">
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center flex-shrink-0 ${lowStockCount > 0 ? 'bg-rose-50 text-rose-600' : 'bg-gray-50 text-gray-400'}`}>
              <AlertCircle size={22} />
            </div>
            <div>
              <span className="text-[10px] text-gray-400 uppercase font-extrabold tracking-wider">Low Stock Warnings</span>
              <h4 className="text-xl font-extrabold text-slate-800">
                {lowStockCount > 0 ? `${lowStockCount} Items` : '0 Alarms'}
              </h4>
            </div>
          </div>

        </div>

        {/* Sales Chart Section */}
        <div className="bg-white rounded-3xl border border-gray-150 p-6 shadow-sm space-y-6">
          <div className="flex justify-between items-center pb-2 border-b border-gray-100">
            <h3 className="font-extrabold text-sm text-slate-800 flex items-center gap-1.5">
              Weekly Revenue Analytics <ArrowUpRight size={14} className="text-gray-400" />
            </h3>
            <span className="text-[10px] bg-emerald-50 text-emerald-700 font-extrabold uppercase px-2 py-0.5 rounded">Store Growth: +12%</span>
          </div>

          {/* SVG line-chart */}
          <div className="w-full h-48 bg-gray-50/50 rounded-2xl border border-gray-100 p-4 flex flex-col justify-between">
            <svg className="w-full h-36 overflow-visible" viewBox="0 0 600 120" preserveAspectRatio="none">
              <line x1="0" y1="20" x2="600" y2="20" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="60" x2="600" y2="60" stroke="#f1f5f9" strokeWidth="1" />
              <line x1="0" y1="100" x2="600" y2="100" stroke="#f1f5f9" strokeWidth="1" />

              <path 
                d="M 50 110 Q 130 80 200 90 T 350 40 T 480 30 T 550 15 L 550 110 L 50 110 Z" 
                fill="url(#indigoGrad)" 
                opacity="0.1" 
              />

              <path 
                d="M 50 110 Q 130 80 200 90 T 350 40 T 480 30 T 550 15" 
                fill="none" 
                stroke="#10b981" 
                strokeWidth="3.5" 
                strokeLinecap="round"
              />

              <circle cx="50" cy="110" r="5" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
              <circle cx="200" cy="90" r="5" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
              <circle cx="350" cy="40" r="5" fill="#10b981" stroke="#ffffff" strokeWidth="2" />
              <circle cx="550" cy="15" r="5" fill="#10b981" stroke="#ffffff" strokeWidth="2" />

              <text x="340" y="25" fill="#047857" fontSize="9" fontWeight="bold">₹39,800</text>
              <text x="535" y="32" fill="#047857" fontSize="9" fontWeight="bold">₹{totalSales.toLocaleString('en-IN')}</text>

              <defs>
                <linearGradient id="indigoGrad" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#ffffff" />
                </linearGradient>
              </defs>
            </svg>

            <div className="flex justify-between text-[9px] text-gray-400 font-bold uppercase tracking-wider px-6 pt-2">
              <span>Mon</span>
              <span>Tue</span>
              <span>Wed</span>
              <span>Thu</span>
              <span>Fri</span>
              <span>Sat</span>
              <span>Sun (Today)</span>
            </div>
          </div>
        </div>

        {/* Bottom Section: Orders Received Table & Inventory warnings */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          
          <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-150 shadow-sm p-6 space-y-4">
            <h3 className="font-extrabold text-sm text-slate-800 pb-2 border-b border-gray-100 flex items-center justify-between">
              <span>Received Orders Shipment Queue</span>
              <span className="bg-emerald-50 border border-emerald-100 text-emerald-700 text-[10px] font-extrabold px-2 py-0.5 rounded uppercase">Active Tracking</span>
            </h3>

            {vendorOrders.length === 0 ? (
              <div className="text-center py-12 text-gray-400 text-xs space-y-2">
                <ShoppingCart className="mx-auto stroke-[1.5] text-gray-200" size={36} />
                <p>Your shop hasn't received any buyer orders yet.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs text-gray-500">
                  <thead className="text-[10px] uppercase font-extrabold tracking-wider bg-gray-50 text-gray-700">
                    <tr>
                      <th className="px-4 py-3">Order Details</th>
                      <th className="px-4 py-3">Client details</th>
                      <th className="px-4 py-3">Vendor Earnings</th>
                      <th className="px-4 py-3 text-right">Shipment Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-100">
                    {[...vendorOrders].reverse().map(order => {
                      const items = order.items.filter(item => item.vendorId === userInfo.id);
                      const vendorSubtotal = items.reduce((acc, item) => acc + (item.price * item.quantity), 0);

                      return (
                        <tr key={order.id} className="hover:bg-gray-50/50 transition-colors">
                          <td className="px-4 py-4 space-y-1">
                            <span className="font-bold text-gray-800 block">Ref: {order.id}</span>
                            <span className="text-[10px] text-indigo-600 font-extrabold uppercase bg-indigo-50 px-2 py-0.5 rounded inline-block mb-1">{order.paymentMethod || 'Credit Card'}</span>
                            <div className="space-y-0.5">
                              {items.map((item, idx) => (
                                <span key={idx} className="block text-[10px] text-gray-400 font-medium">
                                  {item.title} (x{item.quantity})
                                </span>
                              ))}
                            </div>
                          </td>
                          <td className="px-4 py-4">
                            <span className="font-bold text-gray-700 block">{order.customerName}</span>
                            <span className="text-[10px] text-gray-400 block truncate max-w-[120px]">{order.shippingAddress.address}, {order.shippingAddress.city}</span>
                          </td>
                          <td className="px-4 py-4">
                            <span className="font-extrabold text-slate-800 text-sm">₹{vendorSubtotal.toLocaleString('en-IN')}</span>
                          </td>
                          <td className="px-4 py-4 text-right">
                            <select 
                              value={order.status}
                              onChange={(e) => handleUpdateStatus(order.id, e.target.value)}
                              className="bg-gray-50 border border-gray-250 rounded-full py-1.5 px-3 font-bold text-slate-700 focus:outline-none focus:ring-1 focus:ring-emerald-500 cursor-pointer text-[10px]"
                            >
                              <option value="pending">Pending Preparation</option>
                              <option value="processing">Order Processing</option>
                              <option value="shipped">Package Shipped</option>
                              <option value="delivered">Delivered Out</option>
                            </select>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="lg:col-span-1 bg-white rounded-3xl border border-gray-150 shadow-sm p-6 space-y-4">
            <h3 className="font-extrabold text-sm text-slate-800 pb-2 border-b border-gray-100 flex items-center gap-1.5">
              <AlertCircle size={16} className="text-rose-500" /> Stock Shortage Warnings
            </h3>

            {lowStockProducts.length === 0 ? (
              <div className="text-center py-12 text-gray-450 text-xs">
                <CheckCircle2 className="mx-auto text-emerald-500 mb-2 stroke-[1.5]" size={32} />
                <span>All listed products are fully stocked!</span>
              </div>
            ) : (
              <div className="space-y-3">
                {lowStockProducts.map(prod => (
                  <div key={prod.id} className="flex items-center justify-between p-3 bg-gray-50 border border-gray-150 rounded-xl text-xs">
                    <div className="min-w-0">
                      <span className="font-bold text-gray-800 block truncate">{prod.title}</span>
                      <span className="text-[10px] text-gray-400 block mt-0.5">Category: {prod.category}</span>
                    </div>
                    <div className="text-right">
                      {prod.stock === 0 ? (
                        <span className="bg-slate-700 text-white font-extrabold text-[9px] uppercase px-2.5 py-0.5 rounded-full">SOLD OUT</span>
                      ) : (
                        <span className="bg-rose-100 text-rose-800 font-extrabold text-[9px] uppercase px-2.5 py-0.5 rounded-full">{prod.stock} items left</span>
                      )}
                      <Link to="/vendor/products" className="text-[10px] text-emerald-600 block mt-1 hover:underline font-extrabold">Restock</Link>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </DashboardLayout>
  );
};

export default VendorDashboard;
