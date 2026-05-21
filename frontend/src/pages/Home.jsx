// Home.jsx - Storefront Homepage with premium aesthetics
import React, { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import ShopLayout from '../layouts/ShopLayout';
import ProductCard from '../components/ProductCard';
import { mockDb } from '../utils/mockDb';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { 
  Sparkles, Zap, Shield, ArrowRight, Star, ShoppingCart, Heart, Eye
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

const Home = () => {
  const { t } = useTranslation();
  const { userInfo } = useSelector((state) => state.auth);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [trendingProducts, setTrendingProducts] = useState([]);
  const [recentProducts, setRecentProducts] = useState([]);
  const [topVendors, setTopVendors] = useState([]);
  const [categories, setCategories] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  const navigate = useNavigate();
  const location = useLocation();

  const loadHomeData = () => {
    const prods = mockDb.getProducts();
    setFeaturedProducts(prods.filter(p => p.featured));
    
    // Generate trending (sort by rating)
    const trending = [...prods].sort((a, b) => b.rating - a.rating).slice(0, 4);
    setTrendingProducts(trending);
    
    // Generate recent (reverse order)
    const recent = [...prods].reverse().slice(0, 4);
    setRecentProducts(recent);

    // Get top vendors
    const vendors = mockDb.getUsers().filter(u => u.role === 'vendor');
    setTopVendors(vendors.slice(0, 4));

    setCategories(mockDb.getCategories());
    if (userInfo) {
      setWishlist(mockDb.getWishlist(userInfo.id));
    }
  };

  useEffect(() => {
    loadHomeData();
    window.addEventListener('db-updated', loadHomeData);
    return () => {
      window.removeEventListener('db-updated', loadHomeData);
    };
  }, [userInfo]);

  const handleAddToCart = (e, product) => {
    e.preventDefault();
    if (!userInfo) {
      toast.warning('Please log in as a customer in the Demo Bar to shop!');
      navigate(`/login?redirect=${location.pathname}`);
      return;
    }
    if (product.stock === 0) {
      toast.error('This product is out of stock!');
      return;
    }
    
    const cart = mockDb.getCart(userInfo.id);
    const existing = cart.find(item => item.productId === product.id);
    
    if (existing) {
      if (existing.quantity >= product.stock) {
        toast.error(`Only ${product.stock} items available in stock!`);
        return;
      }
      existing.quantity += 1;
    } else {
      cart.push({ productId: product.id, quantity: 1 });
    }
    
    mockDb.updateCart(userInfo.id, cart);
    toast.success(`Added ${product.title} to your cart!`, {
      icon: '🛒'
    });
  };

  const handleToggleWishlist = (e, productId) => {
    e.preventDefault();
    if (!userInfo) {
      toast.warning('Please log in to manage your wishlist!');
      navigate(`/login?redirect=${location.pathname}`);
      return;
    }
    let updatedWish = [...wishlist];
    if (updatedWish.includes(productId)) {
      updatedWish = updatedWish.filter(id => id !== productId);
      toast.info('Removed from wishlist');
    } else {
      updatedWish.push(productId);
      toast.success('Added to wishlist!', { icon: '❤️' });
    }
    mockDb.updateWishlist(userInfo.id, updatedWish);
  };

  return (
    <ShopLayout>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
        
        {/* Majestic Hero Banner */}
        <section className="relative overflow-hidden rounded-3xl bg-slate-900 text-white shadow-2xl py-20 px-8 sm:px-16 flex flex-col md:flex-row items-center gap-12">
          {/* Background overlay decorations */}
          <div className="absolute inset-0 bg-gradient-to-r from-indigo-900/60 to-violet-900/60 z-0"></div>
          <div className="absolute top-[-20%] right-[-20%] w-[60%] h-[100%] rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none"></div>
          <div className="absolute bottom-[-20%] left-[-20%] w-[60%] h-[100%] rounded-full bg-violet-600/10 blur-[120px] pointer-events-none"></div>

          {/* Hero text */}
          <div className="relative z-10 flex-1 space-y-6 text-center md:text-left">
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold uppercase bg-indigo-500/20 text-indigo-300 border border-indigo-500/30">
              Merchant Marketplace
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight leading-none bg-gradient-to-r from-white via-slate-100 to-indigo-200 bg-clip-text text-transparent">
              {t('home.hero_title')}
            </h1>
            <p className="text-slate-300 text-base max-w-lg mx-auto md:mx-0 leading-relaxed font-medium">
              {t('home.hero_subtitle')}
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
              <Link 
                to="/shop" 
                className="bg-white text-slate-900 font-extrabold px-8 py-3 rounded-full hover:bg-slate-100 transition-all flex items-center justify-center gap-2 text-sm shadow-xl shadow-black/10"
              >
                {t('home.browse_catalog')} <ArrowRight size={16} />
              </Link>
            </div>
          </div>

        </section>

        {/* Circular Categories List */}
        <section className="space-y-6 text-center">
          <div className="max-w-xl mx-auto space-y-2">
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">{t('home.categories_title')}</h2>
            <p className="text-xs text-gray-400">{t('home.categories_subtitle')}</p>
          </div>
          
          <div className="flex flex-wrap justify-center gap-8 pt-4">
            {categories.map((cat) => {
              // Map mock category icons
              let bgClass = "bg-indigo-50 text-indigo-600";
              if (cat.name === 'Fashion') bgClass = "bg-emerald-50 text-emerald-600";
              if (cat.name === 'Home & Living') bgClass = "bg-amber-50 text-amber-600";
              if (cat.name === 'Fitness') bgClass = "bg-rose-50 text-rose-600";
              if (cat.name === 'Books') bgClass = "bg-sky-50 text-sky-600";

              return (
                <Link 
                  key={cat.id} 
                  to={`/shop?category=${encodeURIComponent(cat.name)}`}
                  className="flex flex-col items-center gap-3 group transition-transform duration-200 hover:scale-105"
                >
                  <div className={`w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold shadow-md shadow-black/5 group-hover:shadow-lg transition-shadow duration-200 ${bgClass}`}>
                    {cat.name.charAt(0)}
                  </div>
                  <span className="text-xs font-bold text-gray-700 group-hover:text-indigo-600 transition-colors">
                    {cat.name}
                  </span>
                </Link>
              );
            })}
          </div>
        </section>



        {/* Featured Products Grid */}
        <section className="space-y-6">
          <div className="flex justify-between items-end">
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Featured New Arrivals</h2>
              <p className="text-xs text-gray-400">Handpicked premium products preseeded in the mock local database</p>
            </div>
            <Link 
              to="/shop" 
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1"
            >
              See All Products <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
            {featuredProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                wishlist={wishlist} 
                onToggleWishlist={handleToggleWishlist} 
                onAddToCart={handleAddToCart} 
              />
            ))}
          </div>
        </section>

        {/* Trending Products Grid */}
        <section className="space-y-6">
          <div className="flex justify-between items-end">
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Trending Now</h2>
              <p className="text-xs text-gray-400">The most popular and highly rated items across the marketplace</p>
            </div>
            <Link 
              to="/shop?sort=rating" 
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1"
            >
              See All Trending <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
            {trendingProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                wishlist={wishlist} 
                onToggleWishlist={handleToggleWishlist} 
                onAddToCart={handleAddToCart} 
              />
            ))}
          </div>
        </section>

        {/* Recently Added Grid */}
        <section className="space-y-6">
          <div className="flex justify-between items-end">
            <div className="space-y-2">
              <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Recently Added</h2>
              <p className="text-xs text-gray-400">Fresh stock directly from our top marketplace vendors</p>
            </div>
            <Link 
              to="/shop" 
              className="text-xs font-bold text-indigo-600 hover:text-indigo-800 transition-colors flex items-center gap-1"
            >
              Shop New Arrivals <ArrowRight size={14} />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
            {recentProducts.map((product) => (
              <ProductCard 
                key={product.id} 
                product={product} 
                wishlist={wishlist} 
                onToggleWishlist={handleToggleWishlist} 
                onAddToCart={handleAddToCart} 
              />
            ))}
          </div>
        </section>

        {/* Top Vendors */}
        <section className="space-y-6">
          <div className="space-y-2 text-center max-w-xl mx-auto">
            <h2 className="text-2xl font-extrabold text-gray-900 tracking-tight">Top Vendors</h2>
            <p className="text-xs text-gray-400">Discover trusted stores supplying the best products</p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 pt-4">
            {topVendors.map((vendor) => (
              <div key={vendor.id} className="bg-white rounded-2xl p-6 border border-gray-100 shadow-sm hover:shadow-md transition-shadow text-center space-y-4">
                <div className="w-16 h-16 rounded-full bg-indigo-100 text-indigo-600 font-bold text-2xl flex items-center justify-center mx-auto shadow-inner">
                  {vendor.vendorDetails?.storeName?.charAt(0) || vendor.name?.charAt(0) || 'V'}
                </div>
                <div>
                  <h4 className="font-extrabold text-gray-900 truncate">{vendor.vendorDetails?.storeName || 'Vendor Store'}</h4>
                  <p className="text-xs text-gray-500 mt-1">{vendor.name}</p>
                </div>
                <div className="text-xs font-bold bg-indigo-50 text-indigo-700 py-1.5 px-3 rounded-full inline-block">
                  {vendor.vendorDetails?.followedCount || 0} Followers
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Feature Value Props */}
        <section className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-8">
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex gap-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center flex-shrink-0">
              <Zap size={20} />
            </div>
            <div className="space-y-1.5">
              <h4 className="font-bold text-sm text-gray-900">Premium Catalog</h4>
              <p className="text-xs text-gray-450 leading-relaxed">
                Browse our premium selection, filter products by category instantly, search with live auto-suggestions, and manage your wishlist.
              </p>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex gap-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center flex-shrink-0">
              <Zap size={20} />
            </div>
            <div className="space-y-1.5">
              <h4 className="font-bold text-sm text-gray-900">Multi-Role Platform</h4>
              <p className="text-xs text-gray-455 leading-relaxed">
                Experience full buyer, merchant, and operator loops! Adding products, making purchases, and managing user roles operates dynamically.
              </p>
            </div>
          </div>
          
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6 flex gap-4 hover:shadow-md transition-shadow">
            <div className="w-12 h-12 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center flex-shrink-0">
              <Shield size={20} />
            </div>
            <div className="space-y-1.5">
              <h4 className="font-bold text-sm text-gray-900">Simulated Supabase DB</h4>
              <p className="text-xs text-gray-450 leading-relaxed">
                No complex backend server configuration required. LocalStorage synchronization tracks orders, stock reductions, and vendor state changes.
              </p>
            </div>
          </div>
        </section>

      </div>
    </ShopLayout>
  );
};

export default Home;
