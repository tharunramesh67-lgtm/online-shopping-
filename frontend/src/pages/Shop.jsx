// Shop.jsx - Advanced storefront browsing page with side filters and sorting
import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, useLocation, Link } from 'react-router-dom';
import ShopLayout from '../layouts/ShopLayout';
import { mockDb } from '../utils/mockDb';
import { useSelector } from 'react-redux';
import { toast } from 'react-toastify';
import { 
  Filter, RotateCcw, Search, Star, ShoppingCart, Heart, Eye, ArrowUpDown, ChevronRight
} from 'lucide-react';


const Shop = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const location = useLocation();

  // Master product database
  const [allProducts, setAllProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [wishlist, setWishlist] = useState([]);

  // Filters State (read initially from URL or default)
  const [searchQuery, setSearchQuery] = useState(searchParams.get('search') || '');
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [selectedBrand, setSelectedBrand] = useState(searchParams.get('brand') || 'All');
  const [maxPrice, setMaxPrice] = useState(150000);
  const [inStockOnly, setInStockOnly] = useState(false);
  const [sortBy, setSortBy] = useState('featured');

  // Load database
  const loadShopData = () => {
    setAllProducts(mockDb.getProducts());
    setCategories(mockDb.getCategories());
    
    // Extract unique brands dynamically from products
    const prods = mockDb.getProducts();
    const uniqueBrands = ['All', ...new Set(prods.map(p => p.brand))];
    setBrands(uniqueBrands);

    if (userInfo) {
      setWishlist(mockDb.getWishlist(userInfo.id));
    }
  };

  useEffect(() => {
    loadShopData();
    window.addEventListener('db-updated', loadShopData);
    return () => {
      window.removeEventListener('db-updated', loadShopData);
    };
  }, [userInfo]);

  // Synchronize state with searchParams when URL changes
  useEffect(() => {
    setSearchQuery(searchParams.get('search') || '');
    setSelectedCategory(searchParams.get('category') || 'All');
    setSelectedBrand(searchParams.get('brand') || 'All');
  }, [searchParams]);

  // Apply filters and sorting
  useEffect(() => {
    let result = [...allProducts];

    // 1. Text Search Filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      result = result.filter(p => 
        p.title.toLowerCase().includes(q) || 
        p.description.toLowerCase().includes(q) || 
        p.brand.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q)
      );
    }

    // 2. Category Filter
    if (selectedCategory !== 'All') {
      result = result.filter(p => p.category.toLowerCase() === selectedCategory.toLowerCase());
    }

    // 3. Brand Filter
    if (selectedBrand !== 'All') {
      result = result.filter(p => p.brand.toLowerCase() === selectedBrand.toLowerCase());
    }

    // 4. Price Filter
    result = result.filter(p => p.price <= maxPrice);

    // 5. In Stock Filter
    if (inStockOnly) {
      result = result.filter(p => p.stock > 0);
    }

    // 6. Sorting
    if (sortBy === 'price-low') {
      result.sort((a, b) => a.price - b.price);
    } else if (sortBy === 'price-high') {
      result.sort((a, b) => b.price - a.price);
    } else if (sortBy === 'rating') {
      result.sort((a, b) => b.rating - a.rating);
    } else {
      // default: featured first, then standard ID order
      result.sort((a, b) => {
        if (a.featured && !b.featured) return -1;
        if (!a.featured && b.featured) return 1;
        return 0;
      });
    }

    setFilteredProducts(result);
  }, [allProducts, searchQuery, selectedCategory, selectedBrand, maxPrice, inStockOnly, sortBy]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setSelectedCategory('All');
    setSelectedBrand('All');
    setMaxPrice(150000);
    setInStockOnly(false);
    setSortBy('featured');
    setSearchParams({});
    toast.info('Browsing filters reset');
  };

  const handleAddToCart = (e, product) => {
    e.preventDefault();
    if (!userInfo) {
      toast.warning('Please sign in as a customer to shop products!');
      navigate(`/login?redirect=${location.pathname}${location.search}`);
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
        toast.error(`Only ${product.stock} items left in stock!`);
        return;
      }
      existing.quantity += 1;
    } else {
      cart.push({ productId: product.id, quantity: 1 });
    }
    
    mockDb.updateCart(userInfo.id, cart);
    toast.success(`Added ${product.title} to cart!`, { icon: '🛒' });
  };

  const handleToggleWishlist = (e, productId) => {
    e.preventDefault();
    if (!userInfo) {
      toast.warning('Please sign in to save products in wishlist!');
      navigate(`/login?redirect=${location.pathname}${location.search}`);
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
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Breadcrumb navigator */}
        <div className="flex items-center gap-1.5 text-xs text-gray-400 pb-6">
          <Link to="/home" className="hover:text-indigo-600 transition-colors">Home</Link>
          <ChevronRight size={12} />
          <span className="text-gray-600 font-semibold">Browse Shop</span>
        </div>

        <div className="flex flex-col lg:flex-row gap-8">
          
          {/* 1. Sidebar Filters */}
          <aside className="w-full lg:w-64 flex-shrink-0 space-y-6">
            <div className="bg-white rounded-2xl border border-gray-150 p-6 space-y-6 shadow-sm">
              
              {/* Header */}
              <div className="flex items-center justify-between pb-4 border-b border-gray-100">
                <span className="font-extrabold text-sm text-gray-900 flex items-center gap-2">
                  <Filter size={16} className="text-indigo-600" /> Catalog Filters
                </span>
                <button 
                  onClick={handleResetFilters}
                  className="text-gray-400 hover:text-indigo-600 transition-colors p-1"
                  title="Clear Filters"
                >
                  <RotateCcw size={14} />
                </button>
              </div>

              {/* Text Search inside Sidebar */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-700 block">Keyword Search</label>
                <div className="relative">
                  <input 
                    type="text" 
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search titles, brands..."
                    className="w-full bg-gray-50 border border-gray-250 rounded-xl py-1.5 pl-8 pr-3 text-xs focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                  <Search className="absolute left-2.5 top-2.5 text-gray-400" size={13} />
                </div>
              </div>

              {/* Categories */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-700 block">Filter Category</label>
                <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                  <button 
                    onClick={() => { setSelectedCategory('All'); setSearchParams(prev => { prev.delete('category'); return prev; }); }}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors ${selectedCategory === 'All' ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
                  >
                    All Categories
                  </button>
                  {categories.map((cat) => (
                    <button 
                      key={cat.id} 
                      onClick={() => { setSelectedCategory(cat.name); setSearchParams(prev => { prev.set('category', cat.name); return prev; }); }}
                      className={`w-full text-left px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex justify-between items-center ${selectedCategory.toLowerCase() === cat.name.toLowerCase() ? 'bg-indigo-50 text-indigo-700' : 'text-gray-600 hover:bg-gray-50'}`}
                    >
                      <span>{cat.name}</span>
                    </button>
                  ))}
                </div>
              </div>

              {/* Brand Filter */}
              <div className="space-y-2">
                <label className="text-xs font-bold text-gray-700 block">Filter Brand</label>
                <select 
                  value={selectedBrand}
                  onChange={(e) => setSelectedBrand(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-250 rounded-xl py-1.5 px-3 text-xs font-semibold text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                >
                  {brands.map(b => (
                    <option key={b} value={b}>{b === 'All' ? 'All Brands' : b}</option>
                  ))}
                </select>
              </div>

              {/* Price Range Slider */}
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-bold text-gray-700">
                  <span>Price Range</span>
                  <span className="text-indigo-600 font-extrabold">₹{maxPrice.toLocaleString('en-IN')} max</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="150000" 
                  step="1000"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(Number(e.target.value))}
                  className="w-full h-1.5 bg-gray-100 rounded-lg appearance-none cursor-pointer accent-indigo-600"
                />
                <div className="flex justify-between text-[10px] text-gray-400 font-bold">
                  <span>₹0</span>
                  <span>₹1,50,000</span>
                </div>
              </div>

              {/* Stock Status toggle */}
              <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                <label className="text-xs font-bold text-gray-700 cursor-pointer select-none" htmlFor="inStockFilter">
                  In Stock Only
                </label>
                <input 
                  type="checkbox" 
                  id="inStockFilter"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 border-gray-300 focus:ring-indigo-500 cursor-pointer"
                />
              </div>

            </div>
          </aside>

          {/* 2. Main Shop Content Grid */}
          <main className="flex-1 space-y-6">
            
            {/* Header Content */}
            <div className="bg-white rounded-2xl border border-gray-150 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
              <span className="text-sm font-bold text-gray-700">
                Found <span className="text-indigo-600">{filteredProducts.length}</span> matching products
              </span>
              
              <div className="flex items-center gap-2">
                <span className="text-xs text-gray-400 font-bold flex items-center gap-1">
                  <ArrowUpDown size={12} /> Sort By
                </span>
                <select 
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-gray-50 border border-gray-250 rounded-full py-1 px-4 text-xs font-bold text-gray-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 cursor-pointer"
                >
                  <option value="featured">Featured Picks</option>
                  <option value="price-low">Price: Low to High</option>
                  <option value="price-high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            {/* Active filters pill display */}
            {(searchQuery || selectedCategory !== 'All' || selectedBrand !== 'All' || maxPrice < 150000 || inStockOnly) && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] text-gray-450 font-extrabold uppercase tracking-wide">Active Filters:</span>
                
                {searchQuery && (
                  <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold px-3 py-0.5 rounded-full flex items-center gap-1.5">
                    Search: "{searchQuery}"
                    <button onClick={() => setSearchQuery('')} className="hover:text-indigo-900 font-black">×</button>
                  </span>
                )}
                {selectedCategory !== 'All' && (
                  <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold px-3 py-0.5 rounded-full flex items-center gap-1.5">
                    Category: {selectedCategory}
                    <button onClick={() => { setSelectedCategory('All'); setSearchParams(p => { p.delete('category'); return p; }); }} className="hover:text-indigo-900 font-black">×</button>
                  </span>
                )}
                {selectedBrand !== 'All' && (
                  <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold px-3 py-0.5 rounded-full flex items-center gap-1.5">
                    Brand: {selectedBrand}
                    <button onClick={() => setSelectedBrand('All')} className="hover:text-indigo-900 font-black">×</button>
                  </span>
                )}
                {maxPrice < 150000 && (
                  <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold px-3 py-0.5 rounded-full flex items-center gap-1.5">
                    Under: ₹{maxPrice.toLocaleString('en-IN')}
                    <button onClick={() => setMaxPrice(150000)} className="hover:text-indigo-900 font-black">×</button>
                  </span>
                )}
                {inStockOnly && (
                  <span className="bg-indigo-50 border border-indigo-100 text-indigo-700 text-xs font-bold px-3 py-0.5 rounded-full flex items-center gap-1.5">
                    In Stock
                    <button onClick={() => setInStockOnly(false)} className="hover:text-indigo-900 font-black">×</button>
                  </span>
                )}

                <button 
                  onClick={handleResetFilters}
                  className="text-[10px] text-gray-400 hover:text-red-500 font-extrabold underline pl-1.5"
                >
                  Clear All
                </button>
              </div>
            )}

            {/* Products Grid */}
            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-3xl border border-gray-150 py-16 px-4 flex flex-col justify-center items-center text-center text-gray-400 space-y-4 shadow-sm">
                <Search size={64} className="stroke-[1.5] text-gray-200" />
                <div>
                  <h4 className="font-bold text-gray-700 text-lg">No Matching Products</h4>
                  <p className="text-xs text-gray-400 mt-1 max-w-[280px]">We couldn't find any products in our database matching your current search parameters.</p>
                </div>
                <button 
                  onClick={handleResetFilters}
                  className="bg-indigo-600 text-white font-bold text-xs px-6 py-2.5 rounded-full hover:bg-indigo-700 shadow-md shadow-indigo-600/10 transition-all"
                >
                  Clear Browsing Filters
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredProducts.map((product) => {
                  const inWishlist = wishlist.includes(product.id);
                  const isOutOfStock = product.stock === 0;
                  const isLowStock = product.stock > 0 && product.stock <= 5;

                  return (
                    <div 
                      key={product.id} 
                      className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col group relative"
                    >
                      {/* Badge overlays */}
                      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
                        {product.featured && (
                          <span className="bg-indigo-600 text-white font-extrabold text-[9px] uppercase px-2 py-0.5 rounded-full shadow">
                            Featured
                          </span>
                        )}
                        {isOutOfStock ? (
                          <span className="bg-slate-700 text-white font-extrabold text-[9px] uppercase px-2 py-0.5 rounded-full">
                            Out Of Stock
                          </span>
                        ) : isLowStock ? (
                          <span className="bg-rose-500 text-white font-extrabold text-[9px] uppercase px-2 py-0.5 rounded-full animate-pulse">
                            Only {product.stock} Left!
                          </span>
                        ) : null}
                      </div>

                      {/* Wishlist toggle button */}
                      <button 
                        onClick={(e) => handleToggleWishlist(e, product.id)}
                        className="absolute top-3 right-3 z-10 bg-white/80 hover:bg-white text-gray-600 hover:text-rose-500 p-2 rounded-full shadow-sm hover:shadow transition-all backdrop-blur-sm"
                      >
                        <Heart size={14} className={inWishlist ? "fill-rose-500 text-rose-500" : ""} />
                      </button>

                      {/* Image Link */}
                      <Link to={`/product/${product.id}`} className="block relative aspect-square overflow-hidden bg-gray-50 border-b border-gray-100">
                        <img 
                          src={product.images[0]} 
                          alt={product.title} 
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                        />
                        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300">
                          <span className="bg-white/95 backdrop-blur-sm text-slate-900 font-extrabold text-xs px-4 py-2 rounded-full shadow-lg flex items-center gap-1.5 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
                            <Eye size={12} /> Inspect Product
                          </span>
                        </div>
                      </Link>

                      {/* Info Text */}
                      <div className="p-5 flex-grow flex flex-col justify-between space-y-4">
                        <div className="space-y-1">
                          <div className="flex items-center justify-between text-[10px] text-gray-400 font-bold uppercase">
                            <span>{product.brand}</span>
                            <div className="flex items-center gap-0.5 text-amber-500">
                              <Star size={10} fill="currentColor" />
                              <span>{product.rating}</span>
                            </div>
                          </div>
                          <Link to={`/product/${product.id}`} className="block font-bold text-sm text-slate-800 hover:text-indigo-600 transition-colors truncate">
                            {product.title}
                          </Link>
                          <p className="text-xs text-gray-400 line-clamp-2 leading-relaxed">
                            {product.description}
                          </p>
                        </div>

                        <div className="flex items-center justify-between pt-2">
                          <span className="font-extrabold text-base text-gray-900">₹{product.price.toLocaleString('en-IN')}</span>
                          <button 
                            onClick={(e) => handleAddToCart(e, product)}
                            disabled={isOutOfStock}
                            className={`p-2 rounded-full transition-all ${isOutOfStock ? 'bg-gray-100 text-gray-300 cursor-not-allowed' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white shadow shadow-indigo-600/5'}`}
                          >
                            <ShoppingCart size={16} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

          </main>

        </div>
      </div>
    </ShopLayout>
  );
};

export default Shop;
