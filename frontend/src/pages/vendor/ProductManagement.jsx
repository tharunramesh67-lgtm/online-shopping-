// ProductManagement.jsx - Vendor product manager & uploader simulator
import React, { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import DashboardLayout from '../../layouts/DashboardLayout';
import { mockDb } from '../../utils/mockDb';
import { toast } from 'react-toastify';
import { 
  Plus, Edit, Trash2, UploadCloud, X, HelpCircle, AlertCircle, ShoppingBag
} from 'lucide-react';

const ProductManagement = () => {
  const { userInfo } = useSelector((state) => state.auth);
  const navigate = useNavigate();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categories, setCategories] = useState([]);
  const [brands, setBrands] = useState([]);
  const [isApproved, setIsApproved] = useState(false);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editProduct, setEditProduct] = useState(null); // null = Add mode, object = Edit mode

  // Form Fields State
  const [title, setTitle] = useState('');
  const [price, setPrice] = useState('');
  const [stock, setStock] = useState('');
  const [category, setCategory] = useState('');
  const [brand, setBrand] = useState('');
  const [description, setDescription] = useState('');
  const [imageUrl, setImageUrl] = useState('');



  // File Upload Simulator State
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  const fetchVendorProducts = () => {
    if (!userInfo || userInfo.role !== 'vendor') {
      navigate('/profile');
      return;
    }

    // Check if vendor is approved
    const dbUser = mockDb.getUsers().find(u => u.id === userInfo.id);
    const approved = dbUser?.status === 'active';
    setIsApproved(approved);

    setProducts(mockDb.getProducts().filter(p => p.vendorId === userInfo.id));
    setCategories(mockDb.getCategories());
    setBrands(mockDb.getBrands());
    setLoading(false);
  };

  useEffect(() => {
    fetchVendorProducts();
  }, [userInfo]);

  useEffect(() => {
    window.addEventListener('db-updated', fetchVendorProducts);
    return () => {
      window.removeEventListener('db-updated', fetchVendorProducts);
    };
  }, [userInfo]);

  const handleOpenAddModal = () => {
    setEditProduct(null);
    setTitle('');
    setPrice('');
    setStock('');
    setCategory(categories[0]?.name || 'Electronics');
    setBrand(brands[0]?.name || 'Apple');
    setDescription('');
    setImageUrl('');
    setUploadProgress(0);
    setIsModalOpen(true);
  };

  const handleOpenEditModal = (product) => {
    setEditProduct(product);
    setTitle(product.title);
    setPrice(product.price);
    setStock(product.stock);
    setCategory(product.category);
    setBrand(product.brand);
    setDescription(product.description);
    setImageUrl(product.images[0]);
    setUploadProgress(100);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (window.confirm('Are you sure you want to permanently delete this product?')) {
      mockDb.deleteProduct(id);
      toast.error('Listing deleted successfully');
    }
  };



  // Simulated drag-and-drop photo uploader
  const handleSimulatedUpload = (e) => {
    setIsUploading(true);
    setUploadProgress(10);
    
    // Simulate progression bar
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 100;
        }
        return prev + 25;
      });
    }, 150);

    setTimeout(() => {
      // Pick random Unsplash image depending on category
      let mockImg = 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&q=80&w=400'; // Watch
      if (category.toLowerCase() === 'fashion') {
        mockImg = 'https://images.unsplash.com/photo-1525507119028-ed4c629a60a3?auto=format&fit=crop&q=80&w=400'; // Clothes
      } else if (category.toLowerCase() === 'home & living') {
        mockImg = 'https://images.unsplash.com/photo-1524758631624-e2822e304c36?auto=format&fit=crop&q=80&w=400'; // Chair
      } else if (category.toLowerCase() === 'fitness') {
        mockImg = 'https://images.unsplash.com/photo-1517838277536-f5f99be501cd?auto=format&fit=crop&q=80&w=400'; // Gym
      } else if (category.toLowerCase() === 'books') {
        mockImg = 'https://images.unsplash.com/photo-1544947950-fa07a98d237f?auto=format&fit=crop&q=80&w=400'; // Book
      }

      setImageUrl(mockImg);
      setIsUploading(false);
      toast.success('Product image uploaded successfully!');
    }, 800);
  };

  const handleFormSubmit = (e) => {
    e.preventDefault();
    if (!title || !price || !stock) {
      toast.error('All asterisk fields are required');
      return;
    }

    const finalImg = imageUrl || 'https://images.unsplash.com/photo-1531403009284-440f080d1e12?auto=format&fit=crop&q=80&w=500';

    const productPayload = {
      title,
      price: Number(price),
      stock: Number(stock),
      category,
      brand,
      description,
      images: [finalImg],
      vendorId: userInfo.id,
      vendorName: userInfo.vendorDetails?.storeName || 'Merchant Store',
      featured: editProduct ? editProduct.featured : false
    };

    if (editProduct) {
      productPayload.id = editProduct.id;
    }

    try {
      mockDb.saveProduct(productPayload);
      setIsModalOpen(false);
      toast.success(editProduct ? 'Product details updated successfully!' : 'New product listing created successfully!');
    } catch (err) {
      toast.error('Failed to save product');
    }
  };

  return (
    <DashboardLayout role="vendor">
      <div className="space-y-8 max-w-6xl mx-auto">
        
        {/* Header content */}
        <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-extrabold text-gray-900 tracking-tight">Manage Catalog listings</h2>
            <p className="text-xs text-gray-400">List, edit, or restock your product offerings in the catalog</p>
          </div>
          {isApproved ? (
            <button 
              onClick={handleOpenAddModal}
              className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs uppercase tracking-wider px-6 py-2.5 rounded-full shadow-md shadow-indigo-600/10 transition-colors flex items-center gap-1.5 self-start sm:self-auto"
            >
              <Plus size={16} /> Add Product listing
            </button>
          ) : (
            <div className="bg-amber-50 text-amber-600 border border-amber-200 text-xs px-4 py-2 rounded-lg font-bold flex items-center gap-2 self-start sm:self-auto">
              <AlertCircle size={14} /> Pending Approval to Add Products
            </div>
          )}
        </div>

        {/* Listings Table grid */}
        <div className="bg-white rounded-3xl border border-gray-150 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-gray-500">
              <thead className="text-[10px] uppercase font-extrabold tracking-wider bg-gray-50 text-gray-700">
                <tr>
                  <th className="px-6 py-4">Product details</th>
                  <th className="px-6 py-4">Category</th>
                  <th className="px-6 py-4">Base price</th>
                  <th className="px-6 py-4">Current Stock</th>
                  <th className="px-6 py-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-400">Loading catalog...</td>
                  </tr>
                ) : products.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-6 py-12 text-center text-gray-400 space-y-2">
                      <ShoppingBag size={36} className="mx-auto stroke-[1.5] text-gray-200" />
                      <p>You haven't listed any products yet. Click 'Add Product Listing' to begin!</p>
                    </td>
                  </tr>
                ) : (
                  products.map((product) => {
                    const isOutOfStock = product.stock === 0;
                    const isLowStock = product.stock > 0 && product.stock <= 5;

                    return (
                      <tr key={product.id} className="hover:bg-gray-50/50 transition-colors">
                        <td className="px-6 py-4 flex items-center gap-3">
                          <img 
                            src={product.images[0]} 
                            alt={product.title} 
                            className="w-10 h-10 object-cover bg-white border rounded" 
                          />
                          <div className="min-w-0">
                            <span className="font-extrabold text-slate-800 block truncate">{product.title}</span>
                            <span className="text-[10px] text-gray-400 block mt-0.5">Brand: {product.brand}</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 font-semibold text-gray-650">
                          {product.category}
                        </td>
                        <td className="px-6 py-4 font-extrabold text-slate-800 text-sm">
                          ₹{product.price.toLocaleString('en-IN')}
                        </td>
                        <td className="px-6 py-4">
                          {isOutOfStock ? (
                            <span className="bg-slate-700 text-white font-extrabold text-[9px] uppercase px-2.5 py-0.5 rounded-full">Sold Out</span>
                          ) : isLowStock ? (
                            <span className="bg-rose-100 text-rose-800 font-extrabold text-[9px] uppercase px-2.5 py-0.5 rounded-full animate-pulse">Low: {product.stock} items</span>
                          ) : (
                            <span className="bg-emerald-50 text-emerald-800 font-semibold px-2.5 py-0.5 rounded-full">{product.stock} in stock</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-right space-x-3">
                          {isApproved ? (
                            <>
                              <button 
                                onClick={() => handleOpenEditModal(product)}
                                className="text-indigo-600 hover:text-indigo-800 p-1.5 hover:bg-indigo-50 rounded-lg transition-colors inline-block"
                                title="Edit Listing"
                              >
                                <Edit size={16} />
                              </button>
                              <button 
                                onClick={() => handleDelete(product.id)}
                                className="text-rose-500 hover:text-rose-700 p-1.5 hover:bg-rose-50 rounded-lg transition-colors inline-block"
                                title="Delete Listing"
                              >
                                <Trash2 size={16} />
                              </button>
                            </>
                          ) : (
                            <span className="text-gray-400 text-[10px] uppercase font-bold">Locked</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Interactive slide-in / modal overlay */}
        {isModalOpen && (
          <>
            {/* Backdrop */}
            <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm z-50 transition-opacity" onClick={() => setIsModalOpen(false)}></div>
            
            {/* Modal Box */}
            <div className="fixed inset-y-0 right-0 max-w-xl w-full bg-white shadow-2xl z-50 flex flex-col h-full transform transition-all duration-300 animate-in slide-in-from-right overflow-y-auto">
              
              <div className="p-6 border-b border-gray-100 flex justify-between items-center">
                <h3 className="font-extrabold text-slate-800 text-base flex items-center gap-1.5">
                  {editProduct ? 'Edit Catalog Listing' : 'List New Product'} 
                  <span className="text-xs bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded uppercase font-bold tracking-wider">Demo Suite</span>
                </h3>
                <button 
                  onClick={() => setIsModalOpen(false)}
                  className="text-gray-400 hover:text-gray-600 p-1.5 rounded-full hover:bg-gray-100"
                >
                  <X size={18} />
                </button>
              </div>

              <form onSubmit={handleFormSubmit} className="p-6 space-y-5 flex-grow">
                
                {/* Title */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700">Product Title *</label>
                  <input 
                    type="text" 
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Sony ANC Earbuds"
                    className="input-field text-xs"
                  />
                </div>

                {/* Price and Stock */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Sale Price (₹) *</label>
                    <input 
                      type="number" 
                      required
                      min="0"
                      value={price}
                      onChange={(e) => setPrice(e.target.value)}
                      placeholder="e.g. 199"
                      className="input-field text-xs"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Initial Stock *</label>
                    <input 
                      type="number" 
                      required
                      min="0"
                      value={stock}
                      onChange={(e) => setStock(e.target.value)}
                      placeholder="e.g. 15"
                      className="input-field text-xs"
                    />
                  </div>
                </div>

                {/* Category and Brand */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Select Category</label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="input-field text-xs font-semibold text-gray-750 cursor-pointer"
                    >
                      {categories.map(cat => <option key={cat.id} value={cat.name}>{cat.name}</option>)}
                    </select>
                  </div>
                  
                  <div className="space-y-1.5">
                    <label className="text-xs font-bold text-gray-700">Select Brand</label>
                    <select
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      className="input-field text-xs font-semibold text-gray-750 cursor-pointer"
                    >
                      {brands.map(b => <option key={b.id} value={b.name}>{b.name}</option>)}
                    </select>
                  </div>
                </div>

                {/* Image Upload Simulator Dropzone */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700">Product Image</label>
                  
                  {imageUrl ? (
                    <div className="relative aspect-video w-48 rounded-xl overflow-hidden border bg-gray-50 flex items-center justify-center group">
                      <img src={imageUrl} alt="Uploaded" className="w-full h-full object-cover" />
                      <button 
                        type="button"
                        onClick={() => setImageUrl('')}
                        className="absolute top-2 right-2 bg-slate-900/60 text-white p-1 rounded-full hover:bg-slate-900 shadow transition-colors"
                      >
                        <X size={12} />
                      </button>
                    </div>
                  ) : (
                    <div className="border-2 border-dashed border-gray-250 hover:border-indigo-500 rounded-2xl p-6 text-center bg-gray-50/50 space-y-3 transition-colors relative">
                      {isUploading ? (
                        <div className="space-y-2">
                          <div className="w-12 h-12 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto animate-spin border-b-2 border-indigo-600"></div>
                          <span className="text-[10px] text-gray-400 font-bold block">Reading files... {uploadProgress}%</span>
                          <div className="w-24 h-1.5 bg-gray-200 rounded-full mx-auto overflow-hidden">
                            <div className="bg-indigo-600 h-full transition-all" style={{ width: `${uploadProgress}%` }}></div>
                          </div>
                        </div>
                      ) : (
                        <label className="cursor-pointer block space-y-2" htmlFor="simulatedFile">
                          <UploadCloud size={28} className="mx-auto text-gray-400" />
                          <div>
                            <span className="text-xs font-bold text-indigo-600 block">Click to upload product image</span>
                            <span className="text-[10px] text-gray-400">Renders Unsplash categories thumbnails automatically</span>
                          </div>
                          <input 
                            type="file" 
                            id="simulatedFile" 
                            className="hidden" 
                            onChange={handleSimulatedUpload}
                          />
                        </label>
                      )}
                    </div>
                  )}
                </div>

                {/* Product Description */}
                <div className="space-y-1.5">
                  <label className="text-xs font-bold text-gray-700">Product Description</label>
                  <textarea 
                    rows="4"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Enter specifications and detailed features of the product..."
                    className="input-field text-xs resize-none"
                  ></textarea>
                </div>

                {/* Submit */}
                <div className="pt-6 border-t border-gray-100 flex gap-4">
                  <button 
                    type="button" 
                    onClick={() => setIsModalOpen(false)}
                    className="flex-1 border border-gray-200 text-slate-700 font-extrabold text-xs uppercase py-3 rounded-full hover:bg-gray-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-grow bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold text-xs uppercase tracking-wider py-3 rounded-full shadow-lg shadow-indigo-600/10 transition-colors"
                  >
                    {editProduct ? 'Save Detail Changes' : 'Confirm Listing'}
                  </button>
                </div>

              </form>

            </div>
          </>
        )}

      </div>
    </DashboardLayout>
  );
};

export default ProductManagement;
