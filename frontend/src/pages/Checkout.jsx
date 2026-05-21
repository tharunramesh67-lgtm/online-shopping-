// Checkout.jsx - Step-by-Step Checkout Wizard with Real-time Credit Card preview
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import ShopLayout from '../layouts/ShopLayout';
import { mockDb } from '../utils/mockDb';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { 
  CreditCard, Truck, ShoppingBag, CheckCircle, ArrowRight, ArrowLeft, 
  MapPin, ShieldCheck, Calendar, Lock, Award, Plus, Navigation
} from 'lucide-react';
import MapPicker from '../components/MapPicker';

const Checkout = () => {
  const navigate = useNavigate();
  const { userInfo } = useSelector((state) => state.auth);

  const [cartItems, setCartItems] = useState([]);
  const [activeStep, setActiveStep] = useState(1); // 1 = Shipping, 2 = Payment, 3 = Success

  // Shipping Address State
  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  
  // New Address State
  const [isAddingNewAddress, setIsAddingNewAddress] = useState(false);
  const [fullName, setFullName] = useState('');
  const [addressLine, setAddressLine] = useState('');
  const [district, setDistrict] = useState('');
  const [state, setState] = useState('');
  const [pincode, setPincode] = useState('');
  const [mapPos, setMapPos] = useState({ lat: 28.6139, lng: 77.2090 });

  // Credit Card Form State
  const [cardNumber, setCardNumber] = useState('');
  const [cardName, setCardName] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardType, setCardType] = useState('visa');

  // Payment Method State
  const [paymentMethod, setPaymentMethod] = useState('Credit Card');
  const [upiId, setUpiId] = useState('');

  // Result Order State
  const [createdOrder, setCreatedOrder] = useState(null);

  const loadCart = () => {
    if (!userInfo) {
      toast.warning('Please log in using the Demo Bar to buy items!');
      navigate('/');
      return;
    }
    const cart = mockDb.getCart(userInfo.id);
    setCartItems(cart);
    
    if (userInfo) {
      setFullName(userInfo.name);
      const user = mockDb.getUsers().find(u => u.id === userInfo.id);
      if (user && user.addresses) {
        setAddresses(user.addresses);
        const defaultAddr = user.addresses.find(a => a.isDefault);
        if (defaultAddr) setSelectedAddressId(defaultAddr.id);
        else if (user.addresses.length > 0) setSelectedAddressId(user.addresses[0].id);
        
        if (user.addresses.length === 0) setIsAddingNewAddress(true);
      }
    }

    if (cart.length === 0 && activeStep !== 3) {
      toast.info('Your cart is empty');
      navigate('/');
    }
  };

  useEffect(() => {
    loadCart();
  }, [userInfo]);

  const getProductDetails = (prodId) => {
    return mockDb.getProductById(prodId) || {
      title: 'Unknown Product',
      price: 0,
      images: ['https://via.placeholder.com/150']
    };
  };

  const cartSubtotal = cartItems.reduce((acc, item) => {
    const p = getProductDetails(item.productId);
    return acc + (p.price * item.quantity);
  }, 0);

  const shippingCost = cartSubtotal > 100000 ? 0 : 500;
  const totalAmount = cartSubtotal + shippingCost;

  const handleShippingSubmit = (e) => {
    e.preventDefault();
    if (isAddingNewAddress) {
      if (!fullName || !addressLine || !district || !state || !pincode) {
        toast.error('Please complete all shipping address fields!');
        return;
      }
      const newAddr = {
        addressLine, district, state, pincode, lat: mapPos.lat, lng: mapPos.lng, isDefault: true
      };
      const updatedUser = mockDb.addUserAddress(userInfo.id, newAddr);
      setAddresses(updatedUser.addresses);
      setSelectedAddressId(updatedUser.addresses[updatedUser.addresses.length - 1].id);
      setIsAddingNewAddress(false);
    } else {
      if (!selectedAddressId) {
        toast.error('Please select a shipping address!');
        return;
      }
    }
    setActiveStep(2);
  };

  const handleGetCurrentLocation = () => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setMapPos({ lat: position.coords.latitude, lng: position.coords.longitude });
          toast.success("Location acquired from browser!", { icon: '📍' });
        },
        (error) => toast.error("Error getting location: " + error.message)
      );
    }
  };

  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
    let formattedValue = '';
    for (let i = 0; i < value.length; i++) {
      if (i > 0 && i % 4 === 0) formattedValue += ' ';
      formattedValue += value[i];
    }
    setCardNumber(formattedValue.substring(0, 19));

    // Guess card type
    if (value.startsWith('4')) setCardType('visa');
    else if (value.startsWith('5')) setCardType('mastercard');
    else setCardType('visa');
  };

  const handlePaymentSubmit = (e) => {
    e.preventDefault();
    if (paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') {
      if (cardNumber.length < 19 || !cardName || expiry.length < 5 || cvv.length < 3) {
        toast.error('Please complete card detail specifications correctly!');
        return;
      }
    } else if (paymentMethod === 'UPI') {
      if (!upiId || !upiId.includes('@')) {
        toast.error('Please enter a valid UPI ID (e.g. name@bank)');
        return;
      }
    }

    try {
      // Create order in Database
      const selAddr = addresses.find(a => a.id === selectedAddressId) || addresses[0] || {};
      const shippingAddress = { 
        name: fullName || userInfo.name,
        address: selAddr.addressLine, 
        city: selAddr.district, 
        zipCode: selAddr.pincode, 
        country: 'India' 
      };
      const order = mockDb.createOrder(userInfo.id, cartItems, shippingAddress, totalAmount, paymentMethod);
      
      setCreatedOrder(order);
      setActiveStep(3);
      toast.success('Payment authorized and order submitted successfully!', {
        icon: '🎉'
      });
    } catch (error) {
      toast.error('Payment checkout failed. Product stock was updated.');
    }
  };

  return (
    <ShopLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Step Indicator Progress bar */}
        <div className="max-w-3xl mx-auto mb-12">
          <div className="flex items-center justify-between relative">
            {/* Horizontal Line behind */}
            <div className="absolute left-0 right-0 top-1/2 transform -translate-y-1/2 h-1 bg-gray-200 z-0"></div>
            <div 
              className="absolute left-0 top-1/2 transform -translate-y-1/2 h-1 bg-indigo-600 transition-all duration-500 z-0"
              style={{ width: activeStep === 1 ? '0%' : activeStep === 2 ? '50%' : '100%' }}
            ></div>

            {/* Step 1: Shipping */}
            <div className="relative z-10 flex flex-col items-center gap-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-extrabold text-sm border-2 transition-all ${activeStep >= 1 ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-gray-300 text-gray-400'}`}>
                {activeStep > 1 ? '✓' : '1'}
              </div>
              <span className={`text-[10px] uppercase font-bold tracking-wider ${activeStep >= 1 ? 'text-indigo-600' : 'text-gray-450'}`}>Shipping</span>
            </div>

            {/* Step 2: Payment */}
            <div className="relative z-10 flex flex-col items-center gap-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-extrabold text-sm border-2 transition-all ${activeStep >= 2 ? 'bg-indigo-600 border-indigo-600 text-white' : 'bg-white border-gray-300 text-gray-400'}`}>
                {activeStep > 2 ? '✓' : '2'}
              </div>
              <span className={`text-[10px] uppercase font-bold tracking-wider ${activeStep >= 2 ? 'text-indigo-600' : 'text-gray-450'}`}>Payment</span>
            </div>

            {/* Step 3: Complete */}
            <div className="relative z-10 flex flex-col items-center gap-2">
              <div className={`w-10 h-10 rounded-full flex items-center justify-center font-extrabold text-sm border-2 transition-all ${activeStep === 3 ? 'bg-indigo-600 border-indigo-600 text-white animate-bounce' : 'bg-white border-gray-300 text-gray-400'}`}>
                3
              </div>
              <span className={`text-[10px] uppercase font-bold tracking-wider ${activeStep === 3 ? 'text-indigo-600' : 'text-gray-450'}`}>Receipt</span>
            </div>
          </div>
        </div>

        {/* Step Contents */}
        {activeStep === 3 ? (
          
          /* SUCCESS SCREEN */
          <div className="max-w-xl mx-auto bg-white rounded-3xl border border-gray-100 shadow-xl p-8 sm:p-12 text-center space-y-6 relative overflow-hidden animate-in zoom-in-95">
            {/* CSS Celebration confettis bursts */}
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-500/5 rounded-full blur-3xl animate-pulse pointer-events-none"></div>

            <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-500 flex items-center justify-center mx-auto shadow-md">
              <CheckCircle size={36} />
            </div>

            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-gray-900">Purchase Authorized!</h2>
              <p className="text-xs text-gray-450">Thank you for shopping at OmniBazaar. Your transaction was processed successfully.</p>
            </div>

            <div className="bg-gray-50 border border-gray-150 rounded-2xl p-4 divide-y divide-gray-200/50 text-left text-xs text-gray-600 space-y-3">
              <div className="flex justify-between items-center pb-2">
                <span className="font-bold text-gray-400 uppercase text-[10px]">Order Reference ID</span>
                <span className="font-extrabold text-slate-800 text-sm">{createdOrder?.id}</span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="font-bold text-gray-400 uppercase text-[10px]">Estimated Delivery</span>
                <span className="font-extrabold text-indigo-600">3-5 Business Days (Standard)</span>
              </div>
              <div className="flex justify-between items-center pt-2">
                <span className="font-bold text-gray-400 uppercase text-[10px]">Shipping Destination</span>
                <span className="font-medium text-slate-800 text-right truncate max-w-[200px]">{createdOrder?.shippingAddress.address}, {createdOrder?.shippingAddress.city}</span>
              </div>
            </div>

            <div className="pt-4 flex flex-col sm:flex-row gap-4">
              <Link 
                to="/home"
                className="flex-1 bg-gray-100 hover:bg-gray-200 text-slate-700 font-extrabold py-3 px-6 rounded-full text-xs uppercase tracking-wider transition-colors"
              >
                Back To Store
              </Link>
              <Link 
                to="/profile"
                className="flex-1 bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold py-3 px-6 rounded-full text-xs uppercase tracking-wider shadow-lg shadow-indigo-600/10 transition-colors flex items-center justify-center gap-1"
              >
                Track In Dashboard <ArrowRight size={14} />
              </Link>
            </div>
          </div>

        ) : (

          /* STEP 1 & STEP 2 forms */
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
            
            {/* Left 2 Columns: Forms */}
            <div className="lg:col-span-2">
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 space-y-6">
                
                {/* Active Form */}
                {activeStep === 1 ? (
                  
                  /* SHIPPING ADDRESS */
                  <form onSubmit={handleShippingSubmit} className="space-y-6">
                    <div className="flex justify-between items-center pb-3 border-b border-gray-100">
                      <h3 className="text-xl font-extrabold text-gray-900 flex items-center gap-2">
                        <MapPin size={20} className="text-indigo-600" /> Delivery Address
                      </h3>
                      {!isAddingNewAddress && addresses.length > 0 && (
                        <button type="button" onClick={() => setIsAddingNewAddress(true)} className="text-xs font-bold text-indigo-600 flex items-center gap-1 hover:underline">
                          <Plus size={14} /> Add New
                        </button>
                      )}
                    </div>
                    
                    {!isAddingNewAddress && addresses.length > 0 ? (
                      <div className="grid grid-cols-1 gap-4">
                        {addresses.map(addr => (
                          <div 
                            key={addr.id} 
                            onClick={() => setSelectedAddressId(addr.id)}
                            className={`p-4 rounded-2xl border cursor-pointer transition-all flex items-start gap-3 ${selectedAddressId === addr.id ? 'border-indigo-600 ring-1 ring-indigo-600/30 bg-indigo-50/30' : 'border-gray-200 hover:border-indigo-300'}`}
                          >
                            <input 
                              type="radio" 
                              name="address" 
                              checked={selectedAddressId === addr.id}
                              onChange={() => setSelectedAddressId(addr.id)}
                              className="mt-1"
                            />
                            <div>
                              <h4 className="text-sm font-bold text-gray-800">{addr.addressLine}</h4>
                              <p className="text-xs text-gray-500">{addr.district}, {addr.state} - {addr.pincode}</p>
                              {addr.isDefault && <span className="inline-block mt-1 text-[9px] uppercase font-extrabold text-indigo-600 bg-indigo-100 px-2 py-0.5 rounded-full">Default</span>}
                            </div>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="text-xs font-bold text-gray-700">Full Name</label>
                          <input type="text" required value={fullName} onChange={(e) => setFullName(e.target.value)} placeholder="e.g. Alice Cooper" className="input-field text-sm" />
                        </div>
                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="text-xs font-bold text-gray-700">Address Line / Flat / Building</label>
                          <input type="text" required value={addressLine} onChange={(e) => setAddressLine(e.target.value)} placeholder="e.g. 4B, Emerald Heights, Linking Road" className="input-field text-sm" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700">District / City</label>
                          <input type="text" required value={district} onChange={(e) => setDistrict(e.target.value)} placeholder="e.g. Mumbai" className="input-field text-sm" />
                        </div>
                        <div className="space-y-1.5">
                          <label className="text-xs font-bold text-gray-700">State / Region</label>
                          <input type="text" required value={state} onChange={(e) => setState(e.target.value)} placeholder="e.g. Maharashtra" className="input-field text-sm" />
                        </div>
                        <div className="space-y-1.5 sm:col-span-2">
                          <label className="text-xs font-bold text-gray-700">Pincode / Zip Code</label>
                          <input type="text" required value={pincode} onChange={(e) => setPincode(e.target.value)} placeholder="e.g. 400050" className="input-field text-sm" />
                        </div>
                        <div className="space-y-3 sm:col-span-2 pt-2 border-t border-gray-100">
                          <div className="flex justify-between items-center">
                            <label className="text-xs font-bold text-gray-700">Exact Map Pin (Required)</label>
                            <button type="button" onClick={handleGetCurrentLocation} className="text-[10px] bg-indigo-50 text-indigo-700 hover:bg-indigo-100 font-extrabold uppercase px-2 py-1 rounded flex items-center gap-1 transition-colors"><Navigation size={12} /> Use My Current Location</button>
                          </div>
                          <MapPicker 
                            initialPosition={mapPos} 
                            onPositionChange={setMapPos} 
                            onAddressFetch={(data) => {
                              if (data.addressLine) setAddressLine(data.addressLine);
                              if (data.district) setDistrict(data.district);
                              if (data.state) setState(data.state);
                              if (data.pincode) setPincode(data.pincode);
                              toast.success('Address details auto-filled from map!', { icon: '📍' });
                            }}
                          />
                        </div>
                        {addresses.length > 0 && (
                          <div className="sm:col-span-2 flex justify-end">
                            <button type="button" onClick={() => setIsAddingNewAddress(false)} className="text-xs font-bold text-gray-500 hover:text-gray-800 underline">Cancel</button>
                          </div>
                        )}
                      </div>
                    )}

                    <div className="pt-4 flex justify-between">
                      <span className="hidden sm:inline"></span>
                      <button 
                        type="submit"
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs uppercase tracking-wider px-8 py-3 rounded-full shadow-lg shadow-indigo-600/10 transition-colors flex items-center gap-1.5"
                      >
                        Continue To Payment <ArrowRight size={14} />
                      </button>
                    </div>

                  </form>

                ) : (

                  /* CREDIT CARD DETAILS & PREVIEW */
                  <form onSubmit={handlePaymentSubmit} className="space-y-6">
                    <h3 className="text-xl font-extrabold text-gray-900 pb-3 border-b border-gray-100 flex items-center gap-2">
                      <CreditCard size={20} className="text-indigo-600" /> Secure Payment Details
                    </h3>

                    {/* Payment Method Selection */}
                    <div className="space-y-3">
                      <label className="text-xs font-bold text-gray-700">Select Payment Method</label>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {['Credit Card', 'Debit Card', 'UPI', 'Cash on Delivery'].map(method => (
                          <button
                            type="button"
                            key={method}
                            onClick={() => setPaymentMethod(method)}
                            className={`p-3 rounded-xl border text-xs font-bold transition-all ${paymentMethod === method ? 'border-indigo-600 bg-indigo-50 text-indigo-700' : 'border-gray-200 bg-white text-gray-600 hover:border-gray-300'}`}
                          >
                            {method}
                          </button>
                        ))}
                      </div>
                    </div>

                    {(paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card') && (
                      <>
                        {/* Highly polished real-time Credit Card visual representation */}
                        <div className="relative w-full max-w-sm mx-auto aspect-[1.586] rounded-2xl bg-gradient-to-br from-slate-800 via-slate-900 to-indigo-950 p-6 text-white shadow-2xl flex flex-col justify-between overflow-hidden">
                          {/* Overlay card chip decoration */}
                          <div className="absolute top-1/2 left-1/3 -translate-y-1/2 w-48 h-48 bg-indigo-500/5 rounded-full blur-2xl pointer-events-none"></div>
                          
                          <div className="flex justify-between items-center">
                            <div className="w-10 h-7 rounded-md bg-amber-500/20 border border-amber-500/20 flex items-center justify-center text-[10px] font-bold text-amber-300">CHIP</div>
                            <span className="font-extrabold text-sm tracking-wider uppercase">{cardType === 'visa' ? 'VISA' : 'MASTERCARD'}</span>
                          </div>

                          {/* Card Number display */}
                          <div className="text-lg sm:text-xl font-mono tracking-widest text-center py-2 select-all">
                            {cardNumber || '•••• •••• •••• ••••'}
                          </div>

                          <div className="flex justify-between items-end">
                            <div className="min-w-0 max-w-[70%]">
                              <span className="text-[8px] text-slate-400 block font-bold uppercase tracking-wider">Cardholder</span>
                              <span className="font-extrabold text-xs tracking-wider uppercase block truncate">{cardName || 'ALICE CUSTOMER'}</span>
                            </div>
                            <div className="flex gap-4">
                              <div>
                                <span className="text-[8px] text-slate-400 block font-bold uppercase tracking-wider">Expires</span>
                                <span className="font-mono text-xs block">{expiry || 'MM/YY'}</span>
                              </div>
                              <div>
                                <span className="text-[8px] text-slate-400 block font-bold uppercase tracking-wider">CVV</span>
                                <span className="font-mono text-xs block">{cvv ? '•••' : '000'}</span>
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Inputs */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                          
                          <div className="space-y-1.5 sm:col-span-2">
                            <label className="text-xs font-bold text-gray-700">Cardholder Name</label>
                            <input 
                              type="text" 
                              required={paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card'}
                              value={cardName}
                              onChange={(e) => setCardName(e.target.value.toUpperCase())}
                              placeholder="e.g. ALICE CUSTOMER"
                              className="input-field text-sm"
                            />
                          </div>
                          
                          <div className="space-y-1.5 sm:col-span-2">
                            <label className="text-xs font-bold text-gray-700">Card Number</label>
                            <div className="relative">
                              <input 
                                type="text" 
                                required={paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card'}
                                value={cardNumber}
                                onChange={handleCardNumberChange}
                                placeholder="4000 1234 5678 9010"
                                className="input-field text-sm pl-10"
                              />
                              <CreditCard className="absolute left-3 top-3 text-gray-400" size={16} />
                            </div>
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
                              Expiry Date <Calendar size={13} />
                            </label>
                            <input 
                              type="text" 
                              required={paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card'}
                              value={expiry}
                              onChange={(e) => {
                                let val = e.target.value.replace(/[^0-9]/g, '');
                                if (val.length >= 2) {
                                  val = val.substring(0, 2) + '/' + val.substring(2, 4);
                                }
                                setExpiry(val.substring(0, 5));
                              }}
                              placeholder="MM/YY"
                              className="input-field text-sm text-center"
                            />
                          </div>

                          <div className="space-y-1.5">
                            <label className="text-xs font-bold text-gray-700 flex items-center gap-1">
                              CVV Security <Lock size={13} />
                            </label>
                            <input 
                              type="password" 
                              required={paymentMethod === 'Credit Card' || paymentMethod === 'Debit Card'}
                              value={cvv}
                              onChange={(e) => setCvv(e.target.value.replace(/[^0-9]/g, '').substring(0, 4))}
                              placeholder="000"
                              className="input-field text-sm text-center"
                            />
                          </div>

                        </div>
                      </>
                    )}

                    {paymentMethod === 'UPI' && (
                      <div className="space-y-1.5">
                        <label className="text-xs font-bold text-gray-700">UPI ID</label>
                        <input 
                          type="text" 
                          required={paymentMethod === 'UPI'}
                          value={upiId}
                          onChange={(e) => setUpiId(e.target.value)}
                          placeholder="e.g. name@bank"
                          className="input-field text-sm"
                        />
                      </div>
                    )}

                    {paymentMethod === 'Cash on Delivery' && (
                      <div className="bg-emerald-50 text-emerald-700 p-4 rounded-xl border border-emerald-100 text-sm font-medium flex items-center gap-2">
                        <ShieldCheck size={20} className="text-emerald-500" />
                        You will pay ₹{totalAmount.toLocaleString('en-IN')} in cash upon delivery of your order.
                      </div>
                    )}

                    <div className="pt-4 flex justify-between items-center">
                      <button 
                        type="button"
                        onClick={() => setActiveStep(1)}
                        className="text-gray-500 hover:text-gray-800 text-xs font-bold flex items-center gap-1 p-2"
                      >
                        <ArrowLeft size={14} /> Back
                      </button>
                      
                      <button 
                        type="submit"
                        className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs uppercase tracking-wider px-8 py-3 rounded-full shadow-lg shadow-indigo-600/10 transition-colors flex items-center gap-1.5"
                      >
                        Confirm & Authorize ₹{totalAmount.toLocaleString('en-IN')} <ShieldCheck size={16} />
                      </button>
                    </div>

                  </form>
                )}

              </div>
            </div>

            {/* Right Column: Order Summary */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 space-y-6 sticky top-24">
                <h3 className="font-extrabold text-sm text-slate-800 pb-3 border-b border-gray-100 flex items-center gap-2">
                  <ShoppingBag size={16} className="text-indigo-600" /> Order Checkout Summary
                </h3>

                {/* Items */}
                <div className="space-y-3 max-h-48 overflow-y-auto pr-1">
                  {cartItems.map(item => {
                    const p = getProductDetails(item.productId);
                    return (
                      <div key={item.productId} className="flex gap-3 text-xs">
                        <img 
                          src={p.images[0]} 
                          alt={p.title} 
                          className="w-10 h-10 rounded border border-gray-250 object-cover bg-white flex-shrink-0"
                        />
                        <div className="min-w-0 flex-grow">
                          <h4 className="font-bold text-gray-800 truncate">{p.title}</h4>
                          <span className="text-gray-400">Qty: {item.quantity} • ₹{p.price.toLocaleString('en-IN')} each</span>
                        </div>
                        <span className="font-extrabold text-gray-700 self-center">₹{(p.price * item.quantity).toLocaleString('en-IN')}</span>
                      </div>
                    );
                  })}
                </div>

                {/* Subtotals sheet */}
                <div className="border-t border-gray-100 pt-4 text-xs space-y-2 text-gray-500">
                  <div className="flex justify-between font-bold">
                    <span>Cart Subtotal</span>
                    <span className="text-slate-800 font-extrabold">₹{cartSubtotal.toLocaleString('en-IN')}</span>
                  </div>

                  <div className="flex justify-between font-bold">
                    <span>Shipping Fee</span>
                    {shippingCost === 0 ? (
                      <span className="text-emerald-600 font-extrabold uppercase">Free Delivery</span>
                    ) : (
                      <span className="text-slate-800 font-extrabold">₹{shippingCost.toLocaleString('en-IN')}</span>
                    )}
                  </div>
                  
                  {shippingCost > 0 && (
                    <div className="bg-indigo-50 text-[10px] text-indigo-700 font-bold p-2.5 rounded-lg text-center">
                      ✨ Order over ₹1,00,000 for Free Standard Shipping!
                    </div>
                  )}

                  <div className="border-t border-gray-100 pt-4 flex justify-between items-center text-sm font-bold text-gray-700">
                    <span>Grand Total</span>
                    <span className="text-lg font-extrabold text-indigo-600">₹{totalAmount.toLocaleString('en-IN')}</span>
                  </div>
                </div>

                {/* Encrypted assurance */}
                <div className="flex items-center justify-center gap-1.5 text-[9px] text-gray-400 font-extrabold uppercase tracking-wider text-center pt-2">
                  <Award size={13} className="text-indigo-500" />
                  <span>256-Bit SSL Sandboxed Checkout</span>
                </div>

              </div>
            </div>

          </div>
        )}

      </div>
    </ShopLayout>
  );
};

export default Checkout;
