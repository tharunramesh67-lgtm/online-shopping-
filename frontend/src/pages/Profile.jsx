// Profile.jsx - Centralized Customer Account Dashboard & Merchant Application
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { useNavigate, Link, useLocation } from 'react-router-dom';
import { updateProfile } from '../features/authSlice';
import { mockDb } from '../utils/mockDb';
import { toast } from 'react-toastify';
import DashboardLayout from '../layouts/DashboardLayout';
import { 
  User, Package, Heart, Settings, Sparkles, ShoppingCart, 
  MapPin, CheckCircle2, Truck, Calendar, Store, ArrowRight, Trash2, IndianRupee, CreditCard,
  Plus, Navigation, MessageCircle
} from 'lucide-react';
import MapPicker from '../components/MapPicker';

const Profile = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const navigate = useNavigate();
  const dispatch = useDispatch();

  // Tab State
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const initialTab = searchParams.get('tab') || 'overview';
  const [activeTab, setActiveTab] = useState(initialTab); // overview, orders, wishlist, settings

  // Profile Edit fields
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  
  // Become a Vendor fields
  const [storeName, setStoreName] = useState('');
  const [description, setDescription] = useState('');
  const [vendorLoading, setVendorLoading] = useState(false);
  const [isVendorPending, setIsVendorPending] = useState(false);

  // Lists
  const [myOrders, setMyOrders] = useState([]);
  const [myWishlist, setMyWishlist] = useState([]);

  // Addresses
  const [addresses, setAddresses] = useState([]);
  const [isAddingAddress, setIsAddingAddress] = useState(false);
  const [newAddrLine, setNewAddrLine] = useState('');
  const [newAddrDistrict, setNewAddrDistrict] = useState('');
  const [newAddrState, setNewAddrState] = useState('');
  const [newAddrPincode, setNewAddrPincode] = useState('');
  const [newAddrMapPos, setNewAddrMapPos] = useState({ lat: 28.6139, lng: 77.2090 });
  const [isDefaultAddr, setIsDefaultAddr] = useState(false);

  const loadAccountData = () => {
    if (!userInfo) {
      navigate('/login');
      return;
    }
    
    // Set edit details
    setName(userInfo.name);
    setEmail(userInfo.email);

    // Load orders
    const orders = mockDb.getOrders().filter(o => o.customerId === userInfo.id);
    setMyOrders(orders);

    // Load wishlist
    const wishIds = mockDb.getWishlist(userInfo.id);
    const matchedProducts = mockDb.getProducts().filter(p => wishIds.includes(p.id));
    setMyWishlist(matchedProducts);

    // Check if vendor application is pending
    const requests = mockDb.getVendorRequests().filter(r => r.userId === userInfo.id && r.status === 'pending');
    setIsVendorPending(requests.length > 0);

    // Load addresses
    const user = mockDb.getUsers().find(u => u.id === userInfo.id);
    setAddresses(user?.addresses || []);
  };

  useEffect(() => {
    loadAccountData();
  }, [userInfo]);

  useEffect(() => {
    // Listen to mockDb updates reactively (same tab)
    window.addEventListener('db-updated', loadAccountData);
    return () => {
      window.removeEventListener('db-updated', loadAccountData);
    };
  }, [userInfo]);

  useEffect(() => {
    // Cross-tab sync: when vendor/admin updates order status in another tab,
    // the storage event fires here and we reload to reflect the latest status.
    const handleCrossTabSync = (e) => {
      if (e.key === 'db_sync_ping') {
        loadAccountData();
      }
    };
    window.addEventListener('storage', handleCrossTabSync);
    return () => {
      window.removeEventListener('storage', handleCrossTabSync);
    };
  }, [userInfo]);

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    if (!name || !email) {
      toast.error('Name and Email are required!');
      return;
    }
    try {
      await dispatch(updateProfile({ name, email })).unwrap();
      toast.success('Account profile updated successfully');
    } catch (err) {
      toast.error(err || 'Failed to update profile');
    }
  };

  const handleRegisterVendor = (e) => {
    e.preventDefault();
    if (!storeName || !description) {
      toast.error('Store Name and description are required!');
      return;
    }
    try {
      setVendorLoading(true);
      mockDb.submitVendorRequest(userInfo.id, storeName, description);
      toast.success('Vendor application submitted! An admin will review and approve your store.', {
        autoClose: 5000,
        icon: '✨'
      });
      setStoreName('');
      setDescription('');
      loadAccountData();
    } catch (error) {
      toast.error('Error submitting vendor request');
    } finally {
      setVendorLoading(false);
    }
  };

  const handleRemoveWishlist = (prodId) => {
    const ids = mockDb.getWishlist(userInfo.id).filter(id => id !== prodId);
    mockDb.updateWishlist(userInfo.id, ids);
    toast.info('Item removed from wishlist');
  };

  const handleMoveToCart = (product) => {
    if (product.stock === 0) {
      toast.error('This product is out of stock!');
      return;
    }
    const cart = mockDb.getCart(userInfo.id);
    const existing = cart.find(item => item.productId === product.id);
    
    if (existing) {
      if (existing.quantity >= product.stock) {
        toast.error('Only limited items available in stock');
        return;
      }
      existing.quantity += 1;
    } else {
      cart.push({ productId: product.id, quantity: 1 });
    }

    mockDb.updateCart(userInfo.id, cart);
    
    // Remove from wishlist
    const wish = mockDb.getWishlist(userInfo.id).filter(id => id !== product.id);
    mockDb.updateWishlist(userInfo.id, wish);

    toast.success(`Transferred ${product.title} to your cart!`, { icon: '🛒' });
  };

  const handleAddAddress = (e) => {
    e.preventDefault();
    if(!newAddrLine || !newAddrDistrict || !newAddrState || !newAddrPincode) {
      toast.error('Please fill all address fields');
      return;
    }
    const addr = {
      addressLine: newAddrLine,
      district: newAddrDistrict,
      state: newAddrState,
      pincode: newAddrPincode,
      lat: newAddrMapPos.lat,
      lng: newAddrMapPos.lng,
      isDefault: isDefaultAddr
    };
    mockDb.addUserAddress(userInfo.id, addr);
    toast.success('Address saved successfully!');
    setIsAddingAddress(false);
    setNewAddrLine(''); setNewAddrDistrict(''); setNewAddrState(''); setNewAddrPincode('');
    setIsDefaultAddr(false);
    loadAccountData();
  };

  const handleRemoveAddress = (id) => {
    mockDb.removeUserAddress(userInfo.id, id);
    toast.success('Address removed');
    loadAccountData();
  };

  const handleGetCurrentLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setNewAddrMapPos({
            lat: position.coords.latitude,
            lng: position.coords.longitude
          });
          toast.success("Location acquired from browser!", { icon: '📍' });
        },
        (error) => {
          toast.error("Error getting location: " + error.message);
        }
      );
    } else {
      toast.error("Geolocation is not supported by your browser");
    }
  };

  // Metrics
  const totalOrdersCount = myOrders.length;
  const totalSpentSum = myOrders.reduce((acc, order) => acc + order.total, 0);
  const wishlistCount = myWishlist.length;

  return (
    <DashboardLayout role="customer">
      <div className="max-w-6xl mx-auto space-y-8">
        
        {/* Profile Hello Banner */}
        <div className="bg-gradient-to-r from-indigo-600 to-violet-600 rounded-3xl p-6 sm:p-8 text-white shadow-md relative overflow-hidden flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="absolute top-[-30px] right-[-30px] w-24 h-24 bg-indigo-500/10 rounded-full blur-xl"></div>
          
          <div className="flex items-center gap-4">
            <img 
              src={userInfo?.profileImage || 'https://via.placeholder.com/150'} 
              alt="Profile" 
              className="w-16 h-16 rounded-full object-cover border-2 border-white/50 shadow" 
            />
            <div className="space-y-0.5">
              <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">Hello, {userInfo?.name}!</h2>
              <p className="text-xs text-indigo-100 font-medium">Customer Member since May 2026</p>
            </div>
          </div>

          <div className="flex gap-2">
            <span className="bg-white/20 border border-white/10 text-white font-extrabold uppercase text-[9px] px-3 py-1 rounded-full flex items-center gap-1">
              <Sparkles size={11} /> Verified Customer
            </span>
          </div>
        </div>

        {/* Tab Buttons bar */}
        <div className="flex border-b border-gray-200 overflow-x-auto whitespace-nowrap gap-2">
          <button 
            onClick={() => setActiveTab('overview')}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 flex items-center gap-1.5 transition-all ${activeTab === 'overview' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            <User size={14} /> Account Overview
          </button>
          <button 
            onClick={() => setActiveTab('orders')}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 flex items-center gap-1.5 transition-all ${activeTab === 'orders' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            <Package size={14} /> My Orders ({totalOrdersCount})
          </button>
          <button 
            onClick={() => setActiveTab('wishlist')}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 flex items-center gap-1.5 transition-all ${activeTab === 'wishlist' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            <Heart size={14} /> My Wishlist ({wishlistCount})
          </button>
          <button 
            onClick={() => setActiveTab('addresses')}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 flex items-center gap-1.5 transition-all ${activeTab === 'addresses' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            <MapPin size={14} /> Addresses
          </button>
          <button 
            onClick={() => setActiveTab('settings')}
            className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 flex items-center gap-1.5 transition-all ${activeTab === 'settings' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            <Settings size={14} /> Profile Settings
          </button>
        </div>

        {/* TAB BODY CONTENTS */}
        <div className="min-h-48">
          
          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8 animate-in fade-in duration-200">
              
              {/* KPI Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                
                <div className="bg-white rounded-2xl border border-gray-150 p-6 flex items-center gap-4 shadow-sm">
                  <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                    <Package size={22} />
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase font-extrabold">Total Purchases</span>
                    <h4 className="text-xl font-extrabold text-slate-800">{totalOrdersCount} Order(s)</h4>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-150 p-6 flex items-center gap-4 shadow-sm">
                  <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
                    <IndianRupee size={22} />
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase font-extrabold">Accumulated Spent</span>
                    <h4 className="text-xl font-extrabold text-slate-800">₹{totalSpentSum.toLocaleString('en-IN')}</h4>
                  </div>
                </div>

                <div className="bg-white rounded-2xl border border-gray-150 p-6 flex items-center gap-4 shadow-sm">
                  <div className="w-12 h-12 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center flex-shrink-0">
                    <Heart size={22} />
                  </div>
                  <div>
                    <span className="text-[10px] text-gray-400 uppercase font-extrabold">Saved in Wishlist</span>
                    <h4 className="text-xl font-extrabold text-slate-800">{wishlistCount} Item(s)</h4>
                  </div>
                </div>

              </div>

              {/* Dynamic Overview Section */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Recent Order Status card */}
                <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm space-y-4">
                  <h3 className="font-extrabold text-sm text-slate-800 pb-2 border-b border-gray-100 flex items-center justify-between">
                    <span>Recent Purchase Progress</span>
                    <Link to="#" onClick={() => setActiveTab('orders')} className="text-indigo-600 font-extrabold text-xs flex items-center gap-0.5 hover:underline">Track All <ArrowRight size={12} /></Link>
                  </h3>
                  
                  {myOrders.length === 0 ? (
                    <div className="text-center py-8 text-gray-400 text-xs">
                      No orders placed yet. Add items to cart and check out!
                    </div>
                  ) : (
                    (() => {
                      const latest = myOrders[myOrders.length - 1];
                      return (
                        <div className="space-y-4">
                          <div className="flex justify-between items-center text-xs">
                            <span className="font-bold text-gray-700">Order ID: {latest.id}</span>
                            <span className="text-gray-400">Date: {new Date(latest.date).toLocaleDateString()}</span>
                          </div>
                          
                          {/* Mini vertical timeline display */}
                          <div className="flex gap-4 p-4 bg-gray-50 border border-gray-150 rounded-xl">
                            <div className="w-2.5 h-2.5 rounded-full bg-indigo-600 self-center animate-ping"></div>
                            <div className="text-xs">
                              <span className="font-bold text-slate-800">Status: <span className="uppercase text-indigo-600">{latest.status}</span></span>
                              <p className="text-gray-450 mt-1">Our merchant partners are preparing and packaging your technology items.</p>
                            </div>
                          </div>
                        </div>
                      );
                    })()
                  )}
                </div>

                {/* Account details card */}
                <div className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm space-y-4">
                  <h3 className="font-extrabold text-sm text-slate-800 pb-2 border-b border-gray-100">
                    My Account Summary
                  </h3>
                  <div className="text-xs space-y-3">
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="font-bold text-gray-400">Member Name</span>
                      <span className="font-extrabold text-slate-800">{userInfo?.name}</span>
                    </div>
                    <div className="flex justify-between py-1 border-b border-gray-50">
                      <span className="font-bold text-gray-400">Log In Email</span>
                      <span className="font-extrabold text-slate-800">{userInfo?.email}</span>
                    </div>
                    <div className="flex justify-between py-1">
                      <span className="font-bold text-gray-400">Role Authority</span>
                      <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 font-extrabold uppercase px-2 py-0.5 rounded text-[10px]">
                        {userInfo?.role}
                      </span>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* TAB 2: MY ORDERS (timeline tracker is here) */}
          {activeTab === 'orders' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              {myOrders.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-150 p-12 text-center text-gray-450 space-y-3">
                  <Package size={48} className="mx-auto text-gray-200 stroke-[1.5]" />
                  <p className="font-bold text-sm text-gray-700">No Orders Submitted</p>
                  <p className="text-xs">Once you select products, complete the checkout form, it will show up here.</p>
                  <Link to="/shop" className="bg-indigo-600 text-white text-xs font-bold px-6 py-2 rounded-full hover:bg-indigo-700 transition-all inline-block">Browse Catalog</Link>
                </div>
              ) : (
                [...myOrders].reverse().map((order) => {
                  const getStepIndex = (status) => {
                    if (status === 'pending') return 1;
                    if (status === 'processing') return 2;
                    if (status === 'shipped') return 3;
                    if (status === 'delivered') return 4;
                    return 1;
                  };
                  const activeStep = getStepIndex(order.status);

                  return (
                    <div key={order.id} className="bg-white rounded-2xl border border-gray-150 p-6 shadow-sm space-y-6">
                      
                      {/* Order Title & Header */}
                      <div className="flex flex-col sm:flex-row justify-between sm:items-center pb-4 border-b border-gray-100 gap-2">
                        <div>
                          <h4 className="font-extrabold text-sm text-slate-800">Order Reference: {order.id}</h4>
                          <span className="text-[10px] text-gray-400 font-bold block mt-0.5">Purchased on {new Date(order.date).toLocaleString()}</span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-gray-500">Total Charged: <span className="font-extrabold text-slate-900">₹{order.total.toLocaleString('en-IN')}</span></span>
                          <span className={`px-3 py-1 rounded-full text-[10px] font-extrabold uppercase ${order.status === 'delivered' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' : 'bg-indigo-50 text-indigo-700 border border-indigo-100'}`}>
                            {order.status}
                          </span>
                        </div>
                      </div>

                      {/* HIGH-PREMIUM HORIZONTAL VISUAL TIMELINE TRACKER */}
                      <div className="py-4">
                        <div className="max-w-2xl mx-auto relative flex items-center justify-between">
                          {/* Horizontal background line */}
                          <div className="absolute left-0 right-0 top-1/2 transform -translate-y-1/2 h-0.5 bg-gray-150 z-0"></div>
                          <div 
                            className="absolute left-0 top-1/2 transform -translate-y-1/2 h-0.5 bg-indigo-500 transition-all duration-500 z-0"
                            style={{ width: activeStep === 1 ? '0%' : activeStep === 2 ? '33.33%' : activeStep === 3 ? '66.66%' : '100%' }}
                          ></div>

                          {/* Node 1: Ordered */}
                          <div className="relative z-10 flex flex-col items-center gap-1.5">
                            <div className={`w-8 h-8 rounded-full border-2 bg-white flex items-center justify-center transition-all ${activeStep >= 1 ? 'border-indigo-600 text-indigo-600 font-extrabold' : 'border-gray-350 text-gray-400'}`}>
                              {activeStep >= 1 ? '✓' : '1'}
                            </div>
                            <span className="text-[9px] font-extrabold uppercase tracking-wider text-gray-500">Ordered</span>
                          </div>

                          {/* Node 2: Processing */}
                          <div className="relative z-10 flex flex-col items-center gap-1.5">
                            <div className={`w-8 h-8 rounded-full border-2 bg-white flex items-center justify-center transition-all ${activeStep >= 2 ? 'border-indigo-600 text-indigo-600 font-extrabold' : 'border-gray-350 text-gray-400'} ${activeStep === 2 ? 'animate-pulse ring-4 ring-indigo-500/20' : ''}`}>
                              {activeStep >= 2 ? (activeStep > 2 ? '✓' : '2') : '2'}
                            </div>
                            <span className="text-[9px] font-extrabold uppercase tracking-wider text-gray-500">Processing</span>
                          </div>

                          {/* Node 3: Shipped */}
                          <div className="relative z-10 flex flex-col items-center gap-1.5">
                            <div className={`w-8 h-8 rounded-full border-2 bg-white flex items-center justify-center transition-all ${activeStep >= 3 ? 'border-indigo-600 text-indigo-600 font-extrabold' : 'border-gray-350 text-gray-400'} ${activeStep === 3 ? 'animate-pulse ring-4 ring-indigo-500/20' : ''}`}>
                              {activeStep >= 3 ? (activeStep > 3 ? '✓' : '3') : '3'}
                            </div>
                            <span className="text-[9px] font-extrabold uppercase tracking-wider text-gray-500">Shipped</span>
                          </div>

                          {/* Node 4: Delivered */}
                          <div className="relative z-10 flex flex-col items-center gap-1.5">
                            <div className={`w-8 h-8 rounded-full border-2 bg-white flex items-center justify-center transition-all ${activeStep >= 4 ? 'border-indigo-600 text-indigo-600 font-extrabold' : 'border-gray-350 text-gray-400'}`}>
                              4
                            </div>
                            <span className="text-[9px] font-extrabold uppercase tracking-wider text-gray-500">Delivered</span>
                          </div>

                        </div>
                      </div>

                      {/* Items and Address Section */}
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4 border-t border-gray-100 text-xs">
                        
                        {/* Purchased Products */}
                        <div className="space-y-3">
                          <h5 className="font-extrabold uppercase text-[10px] text-gray-400 tracking-wider">Purchased Products</h5>
                          <div className="space-y-2">
                            {order.items.map((item, idx) => (
                              <div key={idx} className="flex gap-3 bg-gray-50 p-2.5 border border-gray-150 rounded-xl">
                                <img src={item.image} alt={item.title} className="w-10 h-10 object-cover bg-white border rounded" />
                                <div className="min-w-0 flex-1">
                                  <h6 className="font-bold text-gray-800 truncate">{item.title}</h6>
                                  <span className="text-gray-400">Qty: {item.quantity} • Price: ₹{item.price.toLocaleString('en-IN')}</span>
                                  <div className="mt-2">
                                    <a 
                                      href={`https://wa.me/919876543210?text=Hello%20Seller,%20I%20have%20a%20query%20about%20my%20order%20for:%20${encodeURIComponent(item.title)}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-[10px] bg-green-50 text-green-700 hover:bg-green-100 border border-green-200 px-2 py-1 rounded-md font-bold transition-colors"
                                    >
                                      <MessageCircle size={12} /> Contact Seller
                                    </a>
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Ship Address details */}
                        <div className="space-y-3">
                          <h5 className="font-extrabold uppercase text-[10px] text-gray-400 tracking-wider">Shipping Address & Payment</h5>
                          <div className="p-3 bg-gray-50 border border-gray-150 rounded-xl space-y-2">
                            <div className="flex gap-2 text-slate-700">
                              <MapPin size={14} className="text-indigo-600 flex-shrink-0" />
                              <div>
                                <p className="font-bold">{order.customerName}</p>
                                <p>{order.shippingAddress.address}</p>
                                <p>{order.shippingAddress.city}, {order.shippingAddress.zipCode}</p>
                                <p>{order.shippingAddress.country}</p>
                              </div>
                            </div>
                            <div className="flex gap-2 text-slate-700 mt-2 border-t border-gray-200 pt-2">
                              <CreditCard size={14} className="text-emerald-600 flex-shrink-0" />
                              <div>
                                <p className="font-bold">Payment Method</p>
                                <p>{order.paymentMethod || 'Credit Card'}</p>
                              </div>
                            </div>
                          </div>
                        </div>

                      </div>

                    </div>
                  );
                })
              )}
            </div>
          )}

          {/* TAB 3: WISHLIST */}
          {activeTab === 'wishlist' && (
            <div className="animate-in fade-in duration-200">
              {myWishlist.length === 0 ? (
                <div className="bg-white rounded-2xl border border-gray-150 p-12 text-center text-gray-450 space-y-3 shadow-sm">
                  <Heart size={48} className="mx-auto text-gray-250 stroke-[1.5]" />
                  <p className="font-bold text-sm text-gray-700">Your Wishlist is Empty</p>
                  <p className="text-xs">Once you browse products, tap the heart icon on any card to save items here.</p>
                  <Link to="/shop" className="bg-indigo-600 text-white text-xs font-bold px-6 py-2 rounded-full hover:bg-indigo-700 transition-all inline-block">Browse Catalog</Link>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {myWishlist.map((prod) => (
                    <div key={prod.id} className="bg-white rounded-2xl border border-gray-100 overflow-hidden hover:shadow-md transition-all p-4 flex flex-col justify-between group">
                      
                      {/* Product Header */}
                      <div className="flex gap-4">
                        <Link to={`/product/${prod.id}`} className="block flex-shrink-0">
                          <img 
                            src={prod.images[0]} 
                            alt={prod.title} 
                            className="w-16 h-16 rounded-xl object-cover border bg-gray-50" 
                          />
                        </Link>
                        <div className="min-w-0 flex-grow">
                          <span className="text-[9px] font-bold text-indigo-600 block uppercase tracking-wider">{prod.brand}</span>
                          <Link to={`/product/${prod.id}`} className="font-extrabold text-sm text-slate-800 hover:text-indigo-600 truncate block mt-0.5">
                            {prod.title}
                          </Link>
                          <span className="font-extrabold text-xs block mt-1 text-gray-900">₹{prod.price.toLocaleString('en-IN')}</span>
                        </div>
                      </div>

                      {/* Actions */}
                      <div className="flex gap-2 pt-4 mt-4 border-t border-gray-100">
                        <button 
                          onClick={() => handleRemoveWishlist(prod.id)}
                          className="p-2 border border-gray-200 hover:border-red-200 hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-xl transition-colors"
                          title="Remove Saved Item"
                        >
                          <Trash2 size={15} />
                        </button>
                        <button 
                          onClick={() => handleMoveToCart(prod)}
                          className="flex-grow bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold py-2 px-4 rounded-xl flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/10 transition-colors"
                        >
                          <ShoppingCart size={14} /> Transfer To Cart
                        </button>
                      </div>

                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 4: ADDRESSES */}
          {activeTab === 'addresses' && (
            <div className="space-y-6 animate-in fade-in duration-200">
              <div className="flex justify-between items-center bg-white p-6 rounded-3xl shadow-sm border border-gray-100">
                <div>
                  <h3 className="text-xl font-extrabold text-gray-900 tracking-tight">Saved Delivery Addresses</h3>
                  <p className="text-xs text-gray-500 mt-1">Manage multiple addresses for faster checkout experiences.</p>
                </div>
                {!isAddingAddress && (
                  <button 
                    onClick={() => setIsAddingAddress(true)}
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs uppercase tracking-wider px-5 py-2.5 rounded-full shadow transition-colors flex items-center gap-1.5"
                  >
                    <Plus size={14} /> Add New Address
                  </button>
                )}
              </div>

              {isAddingAddress ? (
                <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8">
                  <h4 className="text-lg font-extrabold text-gray-900 mb-6 flex items-center gap-2">
                    <MapPin size={18} className="text-indigo-600" /> Register New Location
                  </h4>
                  <form onSubmit={handleAddAddress} className="space-y-6">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700">Full Address Line / Flat / Building</label>
                          <input 
                            type="text" required value={newAddrLine} onChange={(e) => setNewAddrLine(e.target.value)}
                            className="input-field text-sm" placeholder="e.g. 4B, Emerald Heights, Linking Road"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-700">District / City</label>
                            <input 
                              type="text" required value={newAddrDistrict} onChange={(e) => setNewAddrDistrict(e.target.value)}
                              className="input-field text-sm" placeholder="e.g. Mumbai"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-700">State / Region</label>
                            <input 
                              type="text" required value={newAddrState} onChange={(e) => setNewAddrState(e.target.value)}
                              className="input-field text-sm" placeholder="e.g. Maharashtra"
                            />
                          </div>
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700">Pincode / Zip Code</label>
                          <input 
                            type="text" required value={newAddrPincode} onChange={(e) => setNewAddrPincode(e.target.value)}
                            className="input-field text-sm" placeholder="e.g. 400050"
                          />
                        </div>
                        <div className="flex items-center gap-2 pt-2">
                          <input 
                            type="checkbox" id="defaultAddr" 
                            checked={isDefaultAddr} onChange={(e) => setIsDefaultAddr(e.target.checked)}
                            className="w-4 h-4 text-indigo-600 rounded border-gray-300 focus:ring-indigo-500"
                          />
                          <label htmlFor="defaultAddr" className="text-xs font-bold text-gray-700 cursor-pointer">Set as Default Delivery Address</label>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-bold text-gray-700 flex items-center gap-1.5">
                            Exact Map Pin (Required)
                          </label>
                          <button 
                            type="button" onClick={handleGetCurrentLocation}
                            className="text-[10px] bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-extrabold uppercase px-2 py-1 rounded flex items-center gap-1 transition-colors"
                          >
                            <Navigation size={12} /> Use My Current Location
                          </button>
                        </div>
                        <p className="text-[10px] text-gray-400 font-bold">Click on the map or use GPS to accurately pinpoint your delivery location for faster dispatch.</p>
                        <MapPicker initialPosition={newAddrMapPos} onPositionChange={setNewAddrMapPos} />
                      </div>
                    </div>

                    <div className="flex gap-3 pt-4 border-t border-gray-100">
                      <button 
                        type="submit" 
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs uppercase tracking-wider px-6 py-2.5 rounded-xl shadow-md transition-colors"
                      >
                        Save Address Record
                      </button>
                      <button 
                        type="button" onClick={() => setIsAddingAddress(false)}
                        className="bg-white border border-gray-200 hover:bg-gray-50 text-gray-600 font-extrabold text-xs uppercase tracking-wider px-6 py-2.5 rounded-xl transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {addresses.length === 0 ? (
                    <div className="col-span-full bg-gray-50 border border-gray-200 rounded-3xl p-10 text-center space-y-3">
                      <MapPin className="mx-auto text-gray-300" size={40} />
                      <p className="text-gray-500 text-sm font-medium">You haven't saved any delivery addresses yet.</p>
                    </div>
                  ) : (
                    addresses.map(addr => (
                      <div key={addr.id} className={`bg-white rounded-2xl border p-5 relative shadow-sm ${addr.isDefault ? 'border-indigo-400 ring-1 ring-indigo-400/20' : 'border-gray-200'}`}>
                        {addr.isDefault && (
                          <span className="absolute -top-2.5 -right-2.5 bg-indigo-600 text-white text-[9px] font-extrabold uppercase px-2 py-0.5 rounded-full shadow-sm">Default</span>
                        )}
                        <div className="flex items-start justify-between gap-4 mb-3">
                          <div className="w-10 h-10 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
                            <MapPin size={18} />
                          </div>
                          <button 
                            onClick={() => handleRemoveAddress(addr.id)}
                            className="text-gray-400 hover:text-rose-500 transition-colors p-1" title="Remove Address"
                          >
                            <Trash2 size={16} />
                          </button>
                        </div>
                        <h4 className="font-bold text-gray-800 text-sm mb-1">{addr.addressLine}</h4>
                        <p className="text-xs text-gray-500 leading-relaxed">
                          {addr.district}, {addr.state} <br/>
                          Pincode: {addr.pincode}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB 5: SETTINGS / REGISTER MERCHANT */}
          {activeTab === 'settings' && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start animate-in fade-in duration-200">
              
              {/* Account Settings */}
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-6">
                <h3 className="text-lg font-extrabold text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-2">
                  <Settings size={18} className="text-indigo-600" /> Account Profile Settings
                </h3>
                <form onSubmit={handleUpdateProfile} className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Display Name</label>
                    <input 
                      type="text" 
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      className="input-field text-sm"
                    />
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Log In Email</label>
                    <input 
                      type="email" 
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input-field text-sm"
                    />
                  </div>

                  <button 
                    type="submit" 
                    className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs uppercase tracking-wider px-6 py-2.5 rounded-xl shadow-md transition-colors"
                  >
                    Save Detail Changes
                  </button>
                </form>
              </div>

              {/* Become a Vendor (Role Management Onboarding) */}
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-6">
                
                {userInfo?.role === 'customer' ? (
                  <>
                    <div className="space-y-2">
                      <h3 className="text-lg font-extrabold text-gray-900 flex items-center gap-2">
                        <Store size={18} className="text-indigo-600" /> Launch Merchant Store
                      </h3>
                      <p className="text-xs text-gray-450">Onboard as a vendor merchant and start listing products on our platform instantly!</p>
                    </div>

                    {isVendorPending ? (
                      <div className="bg-amber-50 border border-amber-200 text-amber-800 p-4 rounded-2xl text-xs leading-relaxed space-y-2">
                        <p className="font-bold flex items-center gap-1">✨ Store Onboarding Pending Admin Approval!</p>
                        <p>Your shop details have been received and are pending administrator review. You will be notified once your store is approved.</p>
                      </div>
                    ) : (
                      <form onSubmit={handleRegisterVendor} className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700">Store Name</label>
                          <input 
                            type="text" 
                            required
                            value={storeName}
                            onChange={(e) => setStoreName(e.target.value)}
                            placeholder="e.g. Alice Fast Goods"
                            className="input-field text-sm"
                          />
                        </div>
                        
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700">Store Description</label>
                          <textarea 
                            required
                            rows="3"
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            placeholder="Briefly summarize what products you plan to specialize in..."
                            className="input-field text-sm resize-none"
                          ></textarea>
                        </div>

                        <button 
                          type="submit" 
                          disabled={vendorLoading}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-extrabold text-xs uppercase tracking-wider px-6 py-2.5 rounded-xl shadow-md transition-colors w-full md:w-auto"
                        >
                          {vendorLoading ? 'Submitting...' : 'Register Merchant Shop'}
                        </button>
                      </form>
                    )}
                  </>
                ) : (
                  <div className="bg-indigo-50 border border-indigo-100 text-indigo-800 p-6 rounded-3xl text-xs space-y-3">
                    <p className="font-extrabold text-sm flex items-center gap-1.5">
                      <Store size={18} className="text-indigo-600 animate-pulse" /> You are an Active Vendor!
                    </p>
                    <p className="leading-relaxed">
                      Your store **"{userInfo?.vendorDetails?.storeName || 'Bob Tech Hub'}"** is approved and actively listed. You can list products, track orders, and view sales details.
                    </p>
                    <Link 
                      to="/vendor/dashboard"
                      className="inline-flex items-center gap-1 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-[10px] uppercase tracking-wider px-4 py-2 rounded-xl transition-all shadow-sm"
                    >
                      Go To Vendor Suite <ArrowRight size={12} />
                    </Link>
                  </div>
                )}

              </div>

            </div>
          )}

        </div>

      </div>
    </DashboardLayout>
  );
};

export default Profile;
