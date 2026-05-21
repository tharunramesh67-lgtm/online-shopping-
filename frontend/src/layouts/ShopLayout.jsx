// ShopLayout.jsx - Premium layout for customer storefront with interactive elements
import React, { useState, useEffect } from 'react';
import { useSelector, useDispatch } from 'react-redux';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { switchRole, logout } from '../features/authSlice';
import { mockDb } from '../utils/mockDb';
import { 
  ShoppingBag, Heart, Search, User, Menu, X, ArrowRight, 
  Sparkles, ShieldCheck, Store, LogOut, ChevronDown, ShoppingCart
} from 'lucide-react';
import { toast } from 'react-toastify';
import { useTranslation } from 'react-i18next';
import { Globe } from 'lucide-react';

const ShopLayout = ({ children }) => {
  const { userInfo } = useSelector((state) => state.auth);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Search input state
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');

  // Cart Drawer open/close
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [wishlistCount, setWishlistCount] = useState(0);

  // Profile dropdown open/close
  const [isProfileOpen, setIsProfileOpen] = useState(false);

  // Language dropdown open/close
  const { t, i18n } = useTranslation();
  const [isLangOpen, setIsLangOpen] = useState(false);
  
  const languages = [
    { code: 'en', name: 'English' },
    { code: 'hi', name: 'हिंदी' },
    { code: 'ta', name: 'தமிழ்' },
    { code: 'ml', name: 'മലയാളം' },
    { code: 'kn', name: 'ಕನ್ನಡ' }
  ];

  // Demo bar collapse/expand
  const [isDemoBarCollapsed, setIsDemoBarCollapsed] = useState(false);

  // Synchronize cart and wishlist counts from mockDb
  const syncLocalData = () => {
    if (userInfo) {
      const cart = mockDb.getCart(userInfo.id);
      setCartItems(cart);
      const wishlist = mockDb.getWishlist(userInfo.id);
      setWishlistCount(wishlist.length);
    } else {
      setCartItems([]);
      setWishlistCount(0);
    }
  };

  useEffect(() => {
    syncLocalData();
    // Listen to custom DB updates
    window.addEventListener('db-updated', syncLocalData);
    return () => {
      window.removeEventListener('db-updated', syncLocalData);
    };
  }, [userInfo]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const raw = searchQuery.trim();
    if (!raw) { navigate('/shop'); return; }
    navigate(`/shop?search=${encodeURIComponent(raw)}`);
  };


  const handleLogout = () => {
    dispatch(logout());
    navigate('/login');
  };

  // Cart calculations
  const totalCartCount = cartItems.reduce((acc, item) => acc + item.quantity, 0);
  
  const getProductDetails = (prodId) => {
    return mockDb.getProductById(prodId) || {
      title: 'Unknown Product',
      price: 0,
      images: ['https://via.placeholder.com/150'],
      stock: 0
    };
  };

  const cartSubtotal = cartItems.reduce((acc, item) => {
    const p = getProductDetails(item.productId);
    return acc + (p.price * item.quantity);
  }, 0);

  const handleUpdateQuantity = (productId, change) => {
    const updated = cartItems.map(item => {
      if (item.productId === productId) {
        const p = getProductDetails(productId);
        const newQty = Math.max(1, Math.min(p.stock, item.quantity + change));
        return { ...item, quantity: newQty };
      }
      return item;
    });
    mockDb.updateCart(userInfo.id, updated);
  };

  const handleRemoveItem = (productId) => {
    const updated = cartItems.filter(item => item.productId !== productId);
    mockDb.updateCart(userInfo.id, updated);
    toast.info('Item removed from cart');
  };

  return (
    <div className="min-h-screen flex flex-col bg-gray-50 relative font-sans">
      


      {/* Main Shop Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40 border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          
          {/* Logo */}
          <Link to="/home" className="flex items-center gap-2 flex-shrink-0">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-md shadow-indigo-500/20 text-white">
              <ShoppingBag size={20} />
            </div>
            <span className="text-xl font-bold bg-gradient-to-r from-indigo-600 to-violet-600 bg-clip-text text-transparent">
              OmniBazaar
            </span>
          </Link>

          {/* Navigation Links */}
          <nav className="hidden md:flex items-center gap-6 text-sm font-semibold text-gray-600">
            <Link to="/home" className="hover:text-indigo-600 transition-colors">{t('navbar.home')}</Link>
            <Link to="/shop" className="hover:text-indigo-600 transition-colors">{t('navbar.shop')}</Link>
            <div className="relative group cursor-pointer py-2">
              <span className="flex items-center gap-1 hover:text-indigo-600 transition-colors">
                {t('navbar.categories')} <ChevronDown size={14} />
              </span>
              <div className="absolute top-full left-0 bg-white shadow-xl border border-gray-100 rounded-xl py-2 w-48 opacity-0 pointer-events-none group-hover:opacity-100 group-hover:pointer-events-auto transition-all duration-200 transform translate-y-2">
                {mockDb.getCategories().map(cat => (
                  <Link 
                    key={cat.id} 
                    to={`/shop?category=${encodeURIComponent(cat.name)}`}
                    className="block px-4 py-2 hover:bg-indigo-50 hover:text-indigo-600 text-sm transition-colors text-gray-700"
                  >
                    {cat.name}
                  </Link>
                ))}
              </div>
            </div>
          </nav>

          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="hidden sm:flex items-center relative flex-1 max-w-md mx-4">
            <input 
              type="text" 
              placeholder="Search products..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-full py-1.5 pl-10 pr-10 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:border-transparent transition-all"
            />
            <Search className="absolute left-3.5 text-gray-400" size={16} />
            {searchQuery && (
              <button 
                type="button" 
                onClick={() => setSearchQuery('')}
                className="absolute right-3.5 text-gray-400 hover:text-gray-650 p-1"
              >
                <X size={14} />
              </button>
            )}
          </form>


          {/* Right Action Icons */}
          <div className="flex items-center gap-4">
            
            {/* Language Switcher */}
            <div className="relative">
              <button 
                onClick={() => setIsLangOpen(!isLangOpen)}
                className="text-gray-600 hover:text-indigo-600 relative p-1.5 rounded-full hover:bg-gray-100 transition-all flex items-center"
                title="Change Language"
              >
                <Globe size={20} />
                <span className="text-[10px] font-extrabold ml-1 uppercase">{i18n.language}</span>
              </button>
              {isLangOpen && (
                <>
                  <div className="fixed inset-0 z-30" onClick={() => setIsLangOpen(false)}></div>
                  <div className="absolute right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 py-2 w-32 z-40 transform origin-top-right transition-all">
                    {languages.map((lng) => (
                      <button
                        key={lng.code}
                        onClick={() => { i18n.changeLanguage(lng.code); setIsLangOpen(false); }}
                        className={`w-full text-left px-4 py-2 text-xs font-bold transition-colors ${i18n.language === lng.code ? 'bg-indigo-50 text-indigo-600' : 'text-gray-600 hover:bg-gray-50'}`}
                      >
                        {lng.name}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            {/* Wishlist */}
            <Link 
              to="/profile?tab=wishlist" 
              className="text-gray-600 hover:text-indigo-600 relative p-1.5 rounded-full hover:bg-gray-100 transition-all"
              title="My Wishlist"
            >
              <Heart size={20} />
              {wishlistCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white font-extrabold text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center ring-2 ring-white">
                  {wishlistCount}
                </span>
              )}
            </Link>

            {/* Cart Button */}
            <button 
              onClick={() => setIsCartOpen(true)}
              className="text-gray-600 hover:text-indigo-600 relative p-1.5 rounded-full hover:bg-gray-100 transition-all"
              title="Open Cart"
            >
              <ShoppingBag size={20} />
              {totalCartCount > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-indigo-600 text-white font-extrabold text-[9px] w-4.5 h-4.5 rounded-full flex items-center justify-center ring-2 ring-white">
                  {totalCartCount}
                </span>
              )}
            </button>

            {/* User Dropdown */}
            {userInfo ? (
              <div className="relative">
                <button 
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center gap-2 border border-gray-200 rounded-full pl-2 pr-3 py-1 hover:shadow-sm bg-white transition-all focus:outline-none"
                >
                  <img 
                    src={userInfo.profileImage || 'https://via.placeholder.com/150'} 
                    alt="avatar" 
                    className="w-7 h-7 rounded-full object-cover ring-2 ring-indigo-500/10"
                  />
                  <span className="hidden sm:inline text-xs font-semibold text-gray-700 max-w-[80px] truncate">
                    {userInfo.name.split(' ')[0]}
                  </span>
                  <ChevronDown size={14} className="text-gray-400" />
                </button>

                {isProfileOpen && (
                  <>
                    <div className="fixed inset-0 z-30" onClick={() => setIsProfileOpen(false)}></div>
                    <div className="absolute right-0 mt-2 bg-white rounded-xl shadow-xl border border-gray-100 py-2 w-52 z-40 transform origin-top-right transition-all animate-in fade-in slide-in-from-top-2">
                      <div className="px-4 py-2 border-b border-gray-100">
                        <p className="text-xs text-gray-400">Signed in as</p>
                        <p className="text-sm font-bold text-gray-800 truncate">{userInfo.email}</p>
                        <span className="inline-block mt-1 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider rounded bg-indigo-50 text-indigo-700">
                          {userInfo.role}
                        </span>
                      </div>
                      
                      <Link 
                        to="/profile" 
                        onClick={() => setIsProfileOpen(false)}
                        className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 text-sm text-gray-700 hover:text-indigo-600 transition-colors"
                      >
                        <User size={15} /> {t('navbar.customer_center')}
                      </Link>

                      {userInfo.role === 'vendor' && (
                        <Link 
                          to="/vendor/dashboard" 
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 text-sm text-gray-700 hover:text-indigo-600 transition-colors"
                        >
                          <Store size={15} /> {t('navbar.vendor_panel')}
                        </Link>
                      )}

                      {userInfo.role === 'admin' && (
                        <Link 
                          to="/admin/dashboard" 
                          onClick={() => setIsProfileOpen(false)}
                          className="flex items-center gap-2 px-4 py-2 hover:bg-gray-50 text-sm text-gray-700 hover:text-indigo-600 transition-colors"
                        >
                          <ShieldCheck size={15} /> {t('navbar.admin_console')}
                        </Link>
                      )}

                      <button 
                        onClick={() => { setIsProfileOpen(false); handleLogout(); }}
                        className="flex items-center gap-2 px-4 py-2 w-full text-left hover:bg-red-50 hover:text-red-600 text-sm text-gray-700 transition-colors border-t border-gray-100"
                      >
                        <LogOut size={15} /> {t('navbar.logout')}
                      </button>
                    </div>
                  </>
                )}
              </div>
            ) : (
              <Link 
                to="/login" 
                className="bg-indigo-600 text-white px-4 py-1.5 rounded-full text-xs font-bold hover:bg-indigo-700 shadow-md shadow-indigo-600/10 transition-all"
              >
                {t('navbar.login')}
              </Link>
            )}

          </div>

        </div>
      </header>

      {/* Cart Slider Drawer */}
      {isCartOpen && (
        <>
          {/* Overlay */}
          <div 
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 transition-opacity"
            onClick={() => setIsCartOpen(false)}
          ></div>
          
          {/* Drawer container */}
          <div className="fixed inset-y-0 right-0 max-w-md w-full bg-white shadow-2xl z-50 flex flex-col h-full transform transition-all duration-300 animate-in slide-in-from-right">
            
            {/* Drawer Header */}
            <div className="p-6 border-b border-gray-100 flex items-center justify-between">
              <div className="flex items-center gap-2 font-bold text-gray-900 text-lg">
                <ShoppingCart size={22} className="text-indigo-600" />
                <span>Shopping Cart ({totalCartCount})</span>
              </div>
              <button 
                onClick={() => setIsCartOpen(false)}
                className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Drawer Body - Items List */}
            <div className="flex-grow overflow-y-auto p-6 space-y-4">
              {cartItems.length === 0 ? (
                <div className="h-full flex flex-col justify-center items-center text-center text-gray-400 space-y-4">
                  <ShoppingBag size={64} className="stroke-[1.5] text-gray-200" />
                  <div>
                    <h4 className="font-bold text-gray-700 text-base">Your Cart is Empty</h4>
                    <p className="text-xs text-gray-400 mt-1 max-w-[240px]">Explore our catalog and find the best premium electronics today!</p>
                  </div>
                  <Link 
                    to="/shop" 
                    onClick={() => setIsCartOpen(false)}
                    className="bg-indigo-600 text-white font-bold text-xs px-6 py-2.5 rounded-full hover:bg-indigo-700 shadow-md shadow-indigo-600/10 transition-all flex items-center gap-1.5"
                  >
                    Browse Catalog <ArrowRight size={14} />
                  </Link>
                </div>
              ) : (
                cartItems.map((item) => {
                  const p = getProductDetails(item.productId);
                  return (
                    <div key={item.productId} className="flex gap-4 p-3 bg-gray-50 border border-gray-150 rounded-xl hover:shadow-sm transition-all group">
                      <img 
                        src={p.images[0]} 
                        alt={p.title} 
                        className="w-16 h-16 rounded-lg object-cover bg-white border border-gray-200 flex-shrink-0"
                      />
                      <div className="flex-grow min-w-0 flex flex-col justify-between">
                        <div>
                          <h5 className="font-bold text-sm text-gray-900 truncate pr-4 group-hover:text-indigo-600 transition-colors">
                            {p.title}
                          </h5>
                          <span className="text-xs text-gray-400 block mt-0.5">By {p.vendorName}</span>
                        </div>
                        <div className="flex items-center justify-between mt-2">
                          {/* Quantity selector */}
                          <div className="flex items-center border border-gray-200 bg-white rounded-full">
                            <button 
                              onClick={() => handleUpdateQuantity(item.productId, -1)}
                              className="px-2.5 py-0.5 text-gray-500 hover:text-gray-800 font-bold"
                            >
                              -
                            </button>
                            <span className="text-xs font-bold text-gray-800 px-2 min-w-[20px] text-center">
                              {item.quantity}
                            </span>
                            <button 
                              onClick={() => handleUpdateQuantity(item.productId, 1)}
                              className="px-2.5 py-0.5 text-gray-500 hover:text-gray-800 font-bold"
                            >
                              +
                            </button>
                          </div>
                          
                          {/* Price */}
                          <span className="font-extrabold text-sm text-gray-900">₹{(p.price * item.quantity).toLocaleString('en-IN')}</span>
                        </div>
                      </div>
                      
                      {/* Delete */}
                      <button 
                        onClick={() => handleRemoveItem(item.productId)}
                        className="text-gray-300 hover:text-red-500 self-start p-1 transition-colors"
                        title="Remove Item"
                      >
                        <X size={16} />
                      </button>
                    </div>
                  );
                })
              )}
            </div>

            {/* Drawer Footer */}
            {cartItems.length > 0 && (
              <div className="p-6 border-t border-gray-150 bg-gray-50/50 space-y-4">
                <div className="flex justify-between items-center text-gray-700">
                  <span className="text-sm font-semibold">Subtotal</span>
                  <span className="text-xl font-extrabold text-gray-900">₹{cartSubtotal.toLocaleString('en-IN')}</span>
                </div>
                <p className="text-[10px] text-gray-400 text-center">Shipping is computed at the secure checkout page.</p>
                <button 
                  onClick={() => { setIsCartOpen(false); navigate('/checkout'); }}
                  className="w-full bg-gradient-to-r from-indigo-600 to-violet-600 text-white font-extrabold py-3 px-4 rounded-full hover:from-indigo-700 hover:to-violet-700 shadow-lg shadow-indigo-600/20 transition-all flex items-center justify-center gap-2 text-sm"
                >
                  Proceed to Checkout <ArrowRight size={16} />
                </button>
              </div>
            )}

          </div>
        </>
      )}

      {/* Main Page Content */}
      <main className="flex-grow pt-4">
        {children}
      </main>

      {/* Premium Footer */}
      <footer className="bg-slate-900 text-slate-300 border-t border-slate-800 py-12 px-4 sm:px-6 lg:px-8 mt-16">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <ShoppingBag size={18} />
              </div>
              <span className="text-lg font-bold text-white">OmniBazaar</span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Experience the future of multi-vendor shopping, driven by responsive search, interactive features, and secure, high-speed simulated Supabase architecture.
            </p>
          </div>
          <div>
            <h5 className="font-extrabold text-sm text-white mb-4">Quick Links</h5>
            <ul className="space-y-2 text-xs text-slate-400">
              <li><Link to="/home" className="hover:text-indigo-400 transition-colors">Home Landing</Link></li>
              <li><Link to="/shop" className="hover:text-indigo-400 transition-colors">Products Storefront</Link></li>
              <li><Link to="/profile" className="hover:text-indigo-400 transition-colors">My Profile & Orders</Link></li>
              <li><Link to="/support" className="hover:text-indigo-400 transition-colors text-indigo-300 font-bold">{t('navbar.support')} 📞</Link></li>
            </ul>
          </div>

          <div>
            <h5 className="font-extrabold text-sm text-white mb-4">Platform Info</h5>
            <p className="text-xs text-slate-400 leading-relaxed">
              Experience the best customer experience with multi-vendor shopping, high-speed simulated Supabase architecture, and secure local checkout.
            </p>
          </div>
        </div>
        <div className="max-w-7xl mx-auto border-t border-slate-800 mt-10 pt-6 text-center text-xs text-slate-500 flex flex-col sm:flex-row justify-between items-center gap-4">
          <p>&copy; {new Date().getFullYear()} OmniBazaar Multi-Vendor Platform. Built with React, Redux & Supabase.</p>
          <div className="flex gap-4">
            <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded border border-slate-700">MERN Structure</span>
            <span className="text-[10px] bg-slate-800 text-indigo-400 px-2 py-0.5 rounded border border-slate-700 font-bold">Supabase DB Enabled</span>
          </div>
        </div>
      </footer>

    </div>
  );
};

export default ShopLayout;
