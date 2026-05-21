// CategoryManagement.jsx - Admin console to manage product categories and brand entities
import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate, Link } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { mockDb } from '../../utils/mockDb';
import { toast } from 'react-toastify';
import { 
  Plus, Trash2, Tags, Award, ArrowLeft, FolderOpen, ShieldCheck, CheckCircle2
} from 'lucide-react';

const CategoryManagement = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  // Tab State
  const [activeTab, setActiveTab] = useState('categories'); // categories, brands

  // Lists
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);

  // Form inputs
  const [newCatName, setNewCatName] = useState('');
  const [newBrandName, setNewBrandName] = useState('');

  const loadData = () => {
    if (!userInfo || userInfo.role !== 'admin') {
      navigate('/profile');
      return;
    }
    setCategories(mockDb.getCategories());
    setBrands(mockDb.getBrands());
  };

  useEffect(() => {
    loadData();
  }, [userInfo]);

  useEffect(() => {
    window.addEventListener('db-updated', loadData);
    return () => {
      window.removeEventListener('db-updated', loadData);
    };
  }, [userInfo]);

  // Handle Add Category
  const handleAddCategory = (e) => {
    e.preventDefault();
    if (!newCatName.trim()) {
      toast.error('Category Name is required!');
      return;
    }

    try {
      mockDb.addCategory(newCatName.trim());
      setNewCatName('');
      toast.success(`Category "${newCatName.trim()}" created successfully!`, {
        icon: '🏷️'
      });
      loadData();
    } catch (error) {
      toast.error(error.message || 'Error adding category');
    }
  };

  // Handle Delete Category
  const handleDeleteCategory = (catId, catName) => {
    if (window.confirm(`Are you sure you want to delete category "${catName}"? This may affect items tied to it.`)) {
      try {
        mockDb.deleteCategory(catId);
        toast.error(`Category "${catName}" deleted.`);
        loadData();
      } catch (error) {
        toast.error('Error deleting category');
      }
    }
  };

  // Handle Add Brand
  const handleAddBrand = (e) => {
    e.preventDefault();
    if (!newBrandName.trim()) {
      toast.error('Brand Name is required!');
      return;
    }

    try {
      mockDb.addBrand(newBrandName.trim());
      setNewBrandName('');
      toast.success(`Brand brand "${newBrandName.trim()}" registered!`, {
        icon: '👑'
      });
      loadData();
    } catch (error) {
      toast.error(error.message || 'Error registering brand');
    }
  };

  // Handle Delete Brand
  const handleDeleteBrand = (brandId, brandName) => {
    if (window.confirm(`Are you sure you want to delete brand "${brandName}"?`)) {
      try {
        mockDb.deleteBrand(brandId);
        toast.error(`Brand brand "${brandName}" deleted.`);
        loadData();
      } catch (error) {
        toast.error('Error deleting brand');
      }
    }
  };

  return (
    <DashboardLayout role="admin">
      <div className="space-y-8 max-w-5xl mx-auto animate-in fade-in duration-200">
        
        {/* Header navigation */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">Category & Brand Console</h2>
            <p className="text-xs text-gray-400">Establish product taxonomy and recognized trade partners</p>
          </div>
          <Link 
            to="/admin/dashboard"
            className="text-xs font-bold text-gray-500 hover:text-indigo-600 transition-colors flex items-center gap-1 self-start sm:self-auto"
          >
            <ArrowLeft size={12} /> Back to Dashboard
          </Link>
        </div>

        {/* Tab Selector bar */}
        <div className="flex border-b border-gray-200 gap-2">
          <button 
            onClick={() => setActiveTab('categories')}
            className={`px-4 py-2.5 font-bold text-xs uppercase tracking-wider border-b-2 flex items-center gap-1.5 transition-all ${activeTab === 'categories' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            <Tags size={14} /> Product Categories ({categories.length})
          </button>
          <button 
            onClick={() => setActiveTab('brands')}
            className={`px-4 py-2.5 font-bold text-xs uppercase tracking-wider border-b-2 flex items-center gap-1.5 transition-all ${activeTab === 'brands' ? 'border-indigo-600 text-indigo-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
          >
            <Award size={14} /> Merchant Brands ({brands.length})
          </button>
        </div>

        {/* Dynamic Body Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Column 1: Creation Forms */}
          <div className="lg:col-span-1 bg-white rounded-3xl border border-gray-150 p-6 shadow-sm space-y-4">
            {activeTab === 'categories' ? (
              
              /* ADD CATEGORY FORM */
              <form onSubmit={handleAddCategory} className="space-y-4">
                <div className="space-y-2">
                  <h4 className="font-extrabold text-sm text-slate-800 flex items-center gap-1.5">
                    <FolderOpen size={16} className="text-indigo-600" /> Create Category
                  </h4>
                  <p className="text-[10px] text-gray-400">Add a new taxonomy category so vendors can associate their products.</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-700 uppercase">Category Name</label>
                  <input 
                    type="text" 
                    required
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="e.g. Sports Equipment"
                    className="input-field text-xs"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-750 text-white font-extrabold text-xs uppercase py-2.5 rounded-xl shadow transition-colors flex items-center justify-center gap-1"
                >
                  <Plus size={14} /> Add Category
                </button>
              </form>

            ) : (

              /* ADD BRAND FORM */
              <form onSubmit={handleAddBrand} className="space-y-4">
                <div className="space-y-2">
                  <h4 className="font-extrabold text-sm text-slate-800 flex items-center gap-1.5">
                    <Award size={16} className="text-indigo-600" /> Register Brand
                  </h4>
                  <p className="text-[10px] text-gray-400">Define a registered brand so merchants can tag product models correctly.</p>
                </div>

                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-gray-700 uppercase">Brand Name</label>
                  <input 
                    type="text" 
                    required
                    value={newBrandName}
                    onChange={(e) => setNewBrandName(e.target.value)}
                    placeholder="e.g. Nike"
                    className="input-field text-xs"
                  />
                </div>

                <button 
                  type="submit"
                  className="w-full bg-indigo-600 hover:bg-indigo-750 text-white font-extrabold text-xs uppercase py-2.5 rounded-xl shadow transition-colors flex items-center justify-center gap-1"
                >
                  <Plus size={14} /> Register Brand
                </button>
              </form>

            )}
          </div>

          {/* Column 2 & 3: Lists table */}
          <div className="lg:col-span-2 bg-white rounded-3xl border border-gray-150 shadow-sm p-6 space-y-4">
            
            {activeTab === 'categories' ? (
              
              /* CATEGORIES LIST TABLE */
              <div className="space-y-4 animate-in fade-in duration-200">
                <h3 className="font-extrabold text-xs text-gray-400 uppercase tracking-widest pb-2 border-b border-gray-100 flex justify-between items-center">
                  <span>Available Categories taxonomy</span>
                  <span className="bg-indigo-50 text-indigo-700 text-[9px] px-2 py-0.5 rounded font-extrabold">{categories.length} Total</span>
                </h3>

                <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto pr-2 space-y-1">
                  {categories.map(cat => (
                    <div key={cat.id} className="flex justify-between items-center py-3 bg-gray-50/50 border border-gray-100 rounded-xl px-4 hover:border-indigo-100 transition-colors">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center text-[10px] font-black uppercase">
                          {cat.name.charAt(0)}
                        </span>
                        <span className="font-extrabold text-xs text-slate-800">{cat.name}</span>
                      </div>
                      
                      <button 
                        onClick={() => handleDeleteCategory(cat.id, cat.name)}
                        className="text-gray-400 hover:text-rose-600 p-1.5 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete Category"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            ) : (

              /* BRANDS LIST TABLE */
              <div className="space-y-4 animate-in fade-in duration-200">
                <h3 className="font-extrabold text-xs text-gray-400 uppercase tracking-widest pb-2 border-b border-gray-100 flex justify-between items-center">
                  <span>Registered Brands portfolio</span>
                  <span className="bg-indigo-50 text-indigo-700 text-[9px] px-2 py-0.5 rounded font-extrabold">{brands.length} Total</span>
                </h3>

                <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto pr-2 space-y-1">
                  {brands.map(b => (
                    <div key={b.id} className="flex justify-between items-center py-3 bg-gray-50/50 border border-gray-100 rounded-xl px-4 hover:border-indigo-100 transition-colors">
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded bg-amber-50 text-amber-600 flex items-center justify-center text-[10px] font-black uppercase">
                          {b.name.charAt(0)}
                        </span>
                        <span className="font-extrabold text-xs text-slate-800">{b.name}</span>
                      </div>
                      
                      <button 
                        onClick={() => handleDeleteBrand(b.id, b.name)}
                        className="text-gray-400 hover:text-rose-600 p-1.5 hover:bg-rose-50 rounded-lg transition-colors"
                        title="Delete Brand"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))}
                </div>
              </div>

            )}

          </div>

        </div>

      </div>
    </DashboardLayout>
  );
};

export default CategoryManagement;
