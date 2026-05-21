// ProductDetails.jsx - Detailed page with Zoom, Stock Levels, Reviews, and Product Insights
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate, useLocation } from 'react-router-dom';
import ShopLayout from '../layouts/ShopLayout';
import { mockDb } from '../utils/mockDb';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { 
  Star, ShoppingBag, Heart, ShieldCheck, Truck, RefreshCw, ChevronRight, 
  Sparkles, CheckCircle2, AlertTriangle, HelpCircle, ArrowLeft, MessageSquare, MapPin, MessageCircle
} from 'lucide-react';
import MapPicker from '../components/MapPicker';

const ProductDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { userInfo } = useSelector((state) => state.auth);

  const [product, setProduct] = useState(null);
  const [relatedProducts, setRelatedProducts] = useState([]);
  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState('');
  const [wishlist, setWishlist] = useState([]);
  const [activeTab, setActiveTab] = useState('description');

  const loadProductData = () => {
    const prod = mockDb.getProductById(id);
    if (!prod) {
      toast.error('Product not found in database');
      navigate('/shop');
      return;
    }
    const vendorUser = mockDb.getUsers().find(u => u.id === (prod.vendorId || 'user_vendor'));
    setProduct({ ...prod, vendorDetails: vendorUser?.vendorDetails });
    setSelectedImage(prod.images[0]);

    // Fetch related products (same category, exclude current)
    const all = mockDb.getProducts();
    const related = all.filter(p => p.category === prod.category && p.id !== prod.id);
    setRelatedProducts(related.slice(0, 4));

    if (userInfo) {
      setWishlist(mockDb.getWishlist(userInfo.id));
    }
  };

  useEffect(() => {
    loadProductData();
    // Scroll to top when route id changes
    window.scrollTo(0, 0);
  }, [id, userInfo]);

  // Handle db changes reactively
  useEffect(() => {
    window.addEventListener('db-updated', loadProductData);
    return () => {
      window.removeEventListener('db-updated', loadProductData);
    };
  }, [id, userInfo]);

  if (!product) return null;

  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;
  const inWishlist = wishlist.includes(product.id);

  const handleAddToCart = () => {
    if (!userInfo) {
      toast.warning('Please select a customer profile in the Demo Bar to shop!');
      navigate(`/login?redirect=${location.pathname}`);
      return;
    }
    if (isOutOfStock) {
      toast.error('Product is out of stock!');
      return;
    }
    
    const cart = mockDb.getCart(userInfo.id);
    const existing = cart.find(item => item.productId === product.id);
    
    if (existing) {
      const newQty = existing.quantity + quantity;
      if (newQty > product.stock) {
        toast.error(`Only ${product.stock} items left in stock. You already have ${existing.quantity} in your cart.`);
        return;
      }
      existing.quantity = newQty;
    } else {
      cart.push({ productId: product.id, quantity });
    }

    mockDb.updateCart(userInfo.id, cart);
    toast.success(`Successfully added ${quantity} item(s) of ${product.title} to your cart!`, {
      icon: '🛒'
    });
  };

  const handleToggleWishlist = () => {
    if (!userInfo) {
      toast.warning('Please log in to manage your wishlist!');
      navigate(`/login?redirect=${location.pathname}`);
      return;
    }
    let updatedWish = [...wishlist];
    if (updatedWish.includes(product.id)) {
      updatedWish = updatedWish.filter(item => item !== product.id);
      toast.info('Removed from wishlist');
    } else {
      updatedWish.push(product.id);
      toast.success('Added to wishlist!', { icon: '❤️' });
    }
    mockDb.updateWishlist(userInfo.id, updatedWish);
  };

  return (
    <ShopLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation Breadcrumb */}
        <div className="flex items-center justify-between pb-6">
          <div className="flex items-center gap-1.5 text-xs text-gray-400">
            <Link to="/home" className="hover:text-indigo-600 transition-colors">Home</Link>
            <ChevronRight size={12} />
            <Link to="/shop" className="hover:text-indigo-600 transition-colors">Browse Shop</Link>
            <ChevronRight size={12} />
            <span className="text-gray-600 font-semibold truncate max-w-[200px]">{product.title}</span>
          </div>
          <Link to="/shop" className="text-xs font-bold text-gray-500 hover:text-indigo-600 transition-colors flex items-center gap-1">
            <ArrowLeft size={12} /> Back to Catalog
          </Link>
        </div>

        {/* Product Info Section */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-2 gap-12 mb-12">
          
          {/* Column 1: Image Gallery */}
          <div className="space-y-4">
            <div className="relative aspect-square rounded-2xl border border-gray-150 overflow-hidden bg-gray-50 flex items-center justify-center group cursor-zoom-in">
              <img 
                src={selectedImage} 
                alt={product.title} 
                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
              />
              
              {/* Floating badges */}
              <div className="absolute top-4 left-4 z-10">
                {isOutOfStock ? (
                  <span className="bg-slate-700 text-white font-extrabold text-[10px] uppercase px-3 py-1 rounded-full flex items-center gap-1">
                    <AlertTriangle size={10} /> Out of Stock
                  </span>
                ) : isLowStock ? (
                  <span className="bg-rose-500 text-white font-extrabold text-[10px] uppercase px-3 py-1 rounded-full flex items-center gap-1 animate-pulse">
                    <AlertTriangle size={10} /> Low Stock: Only {product.stock} Left!
                  </span>
                ) : (
                  <span className="bg-emerald-500 text-white font-extrabold text-[10px] uppercase px-3 py-1 rounded-full flex items-center gap-1">
                    <CheckCircle2 size={10} /> In Stock
                  </span>
                )}
              </div>
            </div>
            
            {/* Multiple thumbnails mocked */}
            <div className="flex gap-3">
              {product.images.map((img, idx) => (
                <button
                  key={idx}
                  onClick={() => setSelectedImage(img)}
                  className={`w-20 h-20 rounded-xl border-2 overflow-hidden bg-gray-50 transition-all ${selectedImage === img ? 'border-indigo-600 scale-95 shadow-sm' : 'border-gray-250 hover:border-gray-400'}`}
                >
                  <img src={img} alt="thumb" className="w-full h-full object-cover" />
                </button>
              ))}
              {/* Additional Mock Thumbnails for UI excellence */}
              <button 
                onClick={() => setSelectedImage('https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=500')}
                className="w-20 h-20 rounded-xl border border-gray-250 overflow-hidden bg-gray-50 hover:border-gray-400 flex items-center justify-center opacity-60 hover:opacity-100 transition-opacity"
              >
                <img src="https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=500" alt="thumb-mock" className="w-full h-full object-cover" />
              </button>
              <button 
                onClick={() => setSelectedImage('https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=500')}
                className="w-20 h-20 rounded-xl border border-gray-250 overflow-hidden bg-gray-50 hover:border-gray-400 flex items-center justify-center opacity-60 hover:opacity-100 transition-opacity"
              >
                <img src="https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?auto=format&fit=crop&q=80&w=500" alt="thumb-mock-2" className="w-full h-full object-cover" />
              </button>
            </div>
          </div>

          {/* Column 2: Details & Actions */}
          <div className="flex flex-col justify-between space-y-6">
            
            {/* Standard Brand and Title */}
            <div className="space-y-3">
              <div className="flex justify-between items-center text-xs font-bold text-gray-400 uppercase tracking-widest">
                <span>{product.brand}</span>
                <span className="text-gray-300">|</span>
                <span className="text-indigo-600">{product.category}</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-gray-900 leading-tight">
                {product.title}
              </h1>
              
              {/* Star rating summary */}
              <div className="flex items-center gap-4 text-xs font-bold text-gray-500">
                <div className="flex items-center text-amber-500 gap-0.5">
                  <Star size={14} fill="currentColor" />
                  <Star size={14} fill="currentColor" />
                  <Star size={14} fill="currentColor" />
                  <Star size={14} fill="currentColor" />
                  <Star size={14} fill="currentColor" className="opacity-40" />
                  <span className="ml-1 text-slate-800">{product.rating}</span>
                </div>
                <span>•</span>
                <span className="flex items-center gap-1"><MessageSquare size={13} /> {product.reviewsCount} Reviews</span>
                <span>•</span>
                <span className="text-gray-400">Sold by {product.vendorName}</span>
              </div>
            </div>

            {/* Price display */}
            <div className="p-4 bg-gray-50 border border-gray-150 rounded-2xl flex items-center justify-between">
              <div className="space-y-0.5">
                <span className="text-[10px] text-gray-400 uppercase font-extrabold tracking-wider">Sale Price</span>
                <p className="text-3xl font-extrabold text-slate-900">₹{product.price.toLocaleString('en-IN')}</p>
              </div>
              <div className="text-right text-[10px] text-gray-400 font-extrabold">
                <p className="text-emerald-600">✓ In stock & ready to ship</p>
              </div>
            </div>

            {/* Premium Guarantee Panel */}
            <div className="bg-gradient-to-tr from-indigo-900 to-indigo-950 text-white rounded-2xl p-5 border border-indigo-700/30 shadow-lg relative overflow-hidden space-y-3">
              <div className="absolute top-[-40px] right-[-40px] w-24 h-24 bg-indigo-500/10 rounded-full blur-2xl"></div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1 text-[10px] font-extrabold uppercase text-indigo-400 tracking-wider">
                  <ShieldCheck size={11} /> OmniBazaar Guarantee
                </span>
                <span className="bg-indigo-600 text-white text-[9px] font-extrabold px-2 py-0.5 rounded uppercase">
                  Verified Merchant
                </span>
              </div>
              <h4 className="font-extrabold text-xs text-white">Quality Assurance:</h4>
              <p className="text-[11px] text-indigo-200 leading-relaxed">
                This {product.brand} {product.category.toLowerCase()} is sourced directly from certified partners. Our verification process ensures excellent build quality, premium performance, and full compliance with standard safety listings.
              </p>
            </div>

            {/* Quantity Selector and Buttons */}
            <div className="space-y-4 pt-2">
              <div className="flex flex-wrap items-center gap-4">
                
                {/* Quantity selector */}
                {!isOutOfStock && (
                  <div className="flex items-center border border-gray-200 bg-white rounded-full p-1 shadow-sm">
                    <button 
                      onClick={() => setQuantity(prev => Math.max(1, prev - 1))}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 font-bold"
                    >
                      -
                    </button>
                    <span className="text-sm font-extrabold text-gray-800 px-4 min-w-[30px] text-center">
                      {quantity}
                    </span>
                    <button 
                      onClick={() => setQuantity(prev => Math.min(product.stock, prev + 1))}
                      className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-100 font-bold"
                    >
                      +
                    </button>
                  </div>
                )}

                {/* Add to Cart Button */}
                <button 
                  onClick={handleAddToCart}
                  disabled={isOutOfStock}
                  className={`flex-1 font-extrabold py-3 px-6 rounded-full text-xs uppercase tracking-wider flex items-center justify-center gap-2 shadow-lg transition-all ${isOutOfStock ? 'bg-gray-100 border border-gray-200 text-gray-400 cursor-not-allowed shadow-none' : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-600/10'}`}
                >
                  <ShoppingBag size={15} /> Add to Shopping Cart
                </button>

                {/* Wishlist Button */}
                <button 
                  onClick={handleToggleWishlist}
                  className={`p-3 rounded-full border transition-all ${inWishlist ? 'bg-rose-50 border-rose-200 text-rose-500 hover:bg-rose-100' : 'bg-white border-gray-200 text-gray-500 hover:bg-gray-50 shadow-sm'}`}
                  title={inWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
                >
                  <Heart size={16} className={inWishlist ? "fill-rose-500" : ""} />
                </button>

              </div>
              
              {/* Contact Vendor */}
              <div className="pt-2">
                <a 
                  href={`https://wa.me/919876543210?text=I%20am%20interested%20in%20your%20product:%20${encodeURIComponent(product.title)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full bg-green-50 hover:bg-green-100 border border-green-200 text-green-700 font-extrabold py-2 px-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 transition-all"
                >
                  <MessageCircle size={15} /> Chat with Vendor on WhatsApp
                </a>
              </div>
              
              {/* Product trust assurances */}
              <div className="grid grid-cols-3 gap-2 pt-2 border-t border-gray-100 text-[10px] text-gray-400 text-center font-bold">
                <div className="flex flex-col items-center gap-1 p-2 bg-gray-50 rounded-xl">
                  <Truck size={14} className="text-indigo-600" />
                  <span>Free Shipping</span>
                </div>
                <div className="flex flex-col items-center gap-1 p-2 bg-gray-50 rounded-xl">
                  <RefreshCw size={14} className="text-indigo-600" />
                  <span>30-Day Returns</span>
                </div>
                <div className="flex flex-col items-center gap-1 p-2 bg-gray-50 rounded-xl">
                  <ShieldCheck size={14} className="text-indigo-600" />
                  <span>Secure Payments</span>
                </div>
              </div>

            </div>

          </div>

        </div>

        {/* Tab Description & Reviews */}
        <div className="bg-white rounded-3xl border border-gray-100 shadow-sm overflow-hidden mb-12">
          
          {/* Tab Headers */}
          <div className="flex bg-gray-50 border-b border-gray-100 px-6 py-2 gap-4">
            <button 
              onClick={() => setActiveTab('description')}
              className={`px-4 py-2 font-bold text-xs uppercase tracking-wider border-b-2 transition-all ${activeTab === 'description' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
            >
              Description & Specifications
            </button>
            <button 
              onClick={() => setActiveTab('reviews')}
              className={`px-4 py-2 font-bold text-xs uppercase tracking-wider border-b-2 transition-all ${activeTab === 'reviews' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
            >
              Customer Reviews ({product.reviewsCount})
            </button>
            {product.vendorDetails?.location?.lat && (
              <button 
                onClick={() => setActiveTab('location')}
                className={`px-4 py-2 font-bold text-xs uppercase tracking-wider border-b-2 transition-all ${activeTab === 'location' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
              >
                Vendor Location
              </button>
            )}
          </div>

          {/* Tab Body */}
          <div className="p-6 sm:p-8 min-h-48 text-sm text-gray-600 leading-relaxed">
            {activeTab === 'description' ? (
              <div className="space-y-4">
                <p className="font-medium text-gray-700 text-base">{product.description}</p>
                <div className="border-t border-gray-100 pt-4 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex justify-between border-b border-gray-50 py-2">
                    <span className="font-bold text-gray-400 text-xs uppercase">Brand</span>
                    <span className="font-bold text-gray-700">{product.brand}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-50 py-2">
                    <span className="font-bold text-gray-400 text-xs uppercase">Category</span>
                    <span className="font-bold text-gray-700">{product.category}</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-50 py-2">
                    <span className="font-bold text-gray-400 text-xs uppercase">Vendor Stock Status</span>
                    <span className="font-bold text-indigo-600">{product.stock} items available</span>
                  </div>
                  <div className="flex justify-between border-b border-gray-50 py-2">
                    <span className="font-bold text-gray-400 text-xs uppercase">Rating Score</span>
                    <span className="font-bold text-amber-500">{product.rating} / 5.0</span>
                  </div>
                </div>
              </div>
            ) : activeTab === 'reviews' ? (
              <div className="space-y-6">
                
                {/* Seed Reviews */}
                <div className="p-4 bg-gray-50 border border-gray-150 rounded-2xl flex items-center gap-4">
                  <div className="text-3xl font-black text-gray-900">{product.rating}</div>
                  <div>
                    <div className="flex items-center text-amber-500 gap-0.5">
                      <Star size={12} fill="currentColor" /><Star size={12} fill="currentColor" /><Star size={12} fill="currentColor" /><Star size={12} fill="currentColor" /><Star size={12} fill="currentColor" />
                    </div>
                    <p className="text-xs text-gray-400 mt-0.5">Average customer recommendation score</p>
                  </div>
                </div>

                <div className="divide-y divide-gray-100">
                  <div className="py-4 space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span className="text-gray-800">Sarah K.</span>
                      <span className="text-gray-400">2 days ago</span>
                    </div>
                    <div className="flex text-amber-500"><Star size={10} fill="currentColor" /><Star size={10} fill="currentColor" /><Star size={10} fill="currentColor" /><Star size={10} fill="currentColor" /><Star size={10} fill="currentColor" /></div>
                    <p className="text-xs text-gray-550 leading-relaxed">Absolutely fantastic! Arrived extremely quickly in custom protective wrapping. Exceeded my high expectations for this {product.category.toLowerCase()}. Will definitely order from {product.vendorName} again!</p>
                  </div>
                  
                  <div className="py-4 space-y-2">
                    <div className="flex justify-between items-center text-xs font-bold">
                      <span className="text-gray-800">Michael R.</span>
                      <span className="text-gray-400">1 week ago</span>
                    </div>
                    <div className="flex text-amber-500"><Star size={10} fill="currentColor" /><Star size={10} fill="currentColor" /><Star size={10} fill="currentColor" /><Star size={10} fill="currentColor" /><Star size={10} fill="currentColor" className="opacity-20" /></div>
                    <p className="text-xs text-gray-550 leading-relaxed">Very solid quality and durability. Easy onboarding as well. Minor issue with outer retail carton box being slightly compressed, but product itself is flawless!</p>
                  </div>
                </div>

              </div>
            ) : activeTab === 'location' && product.vendorDetails?.location?.lat ? (
              <div className="space-y-4">
                <h3 className="font-extrabold text-gray-900 flex items-center gap-2 text-lg">
                  <MapPin size={20} className="text-indigo-600" /> Vendor Retail Location
                </h3>
                <p className="text-gray-600 font-medium">
                  {product.vendorDetails.storeName} is located at:<br/>
                  {product.vendorDetails.location.addressLine}, {product.vendorDetails.location.district}, {product.vendorDetails.location.state} - {product.vendorDetails.location.pincode}
                </p>
                <div className="mt-4 pointer-events-none">
                  {/* Wrap in pointer-events-none to make map view-only here */}
                  <MapPicker 
                    initialPosition={{ lat: product.vendorDetails.location.lat, lng: product.vendorDetails.location.lng }} 
                  />
                </div>
              </div>
            ) : null}
          </div>

        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <section className="space-y-6 mb-16">
            <div className="space-y-1">
              <h3 className="text-xl font-extrabold text-gray-900 tracking-tight">Similar Items You Might Like</h3>
              <p className="text-xs text-gray-400">Handpicked alternatives preselected within standard {product.category.toLowerCase()}</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {relatedProducts.map((p) => (
                <Link 
                  key={p.id} 
                  to={`/product/${p.id}`}
                  className="bg-white rounded-2xl border border-gray-150 overflow-hidden shadow-sm hover:shadow-lg transition-all p-3 flex flex-col group"
                >
                  <div className="aspect-square rounded-xl overflow-hidden bg-gray-50 border border-gray-100 flex items-center justify-center">
                    <img src={p.images[0]} alt={p.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300" />
                  </div>
                  <div className="pt-3 space-y-1 flex-grow flex flex-col justify-between">
                    <div>
                      <h4 className="font-bold text-xs text-slate-800 hover:text-indigo-600 transition-colors truncate">{p.title}</h4>
                      <p className="text-[10px] text-gray-400">By {p.vendorName}</p>
                    </div>
                    <div className="flex items-center justify-between pt-2">
                      <span className="font-extrabold text-xs text-gray-900">₹{p.price.toLocaleString('en-IN')}</span>
                      <span className="text-[10px] font-bold text-amber-500 flex items-center gap-0.5"><Star size={10} fill="currentColor" /> {p.rating}</span>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>
        )}

      </div>
    </ShopLayout>
  );
};

export default ProductDetails;
