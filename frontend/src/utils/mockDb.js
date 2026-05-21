// mockDb.js - Client-Side Mock Database using LocalStorage

const DB_KEY = 'ai_store_db_v2';

const initialUsers = [
  {
    id: 'user_customer',
    name: 'Alice Customer',
    email: 'customer@demo.com',
    role: 'customer',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
    profileImage: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=120',
    status: 'active',
    wishlist: ['prod_2', 'prod_5'],
    cart: [
      { productId: 'prod_1', quantity: 1 }
    ]
  },
  {
    id: 'user_vendor',
    name: 'Bob Vendor',
    email: 'vendor@demo.com',
    role: 'vendor',
    avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=120',
    profileImage: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?auto=format&fit=crop&q=80&w=120',
    status: 'active',
    vendorDetails: {
      storeName: 'Bob Tech Hub',
      description: 'Your premier source for high-quality electronics, smartphones, and audio gears.',
      banner: 'https://images.unsplash.com/photo-1468436139062-f60a71c5c892?auto=format&fit=crop&q=80&w=800',
      followedCount: 128
    }
  },
  {
    id: 'user_admin',
    name: 'Charlie Admin',
    email: 'admin@demo.com',
    role: 'admin',
    avatar: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=120',
    profileImage: 'https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?auto=format&fit=crop&q=80&w=120',
    status: 'active'
  }
];

const initialCategories = [
  { id: 'cat_electronics', name: 'Electronics', slug: 'electronics' },
  { id: 'cat_fashion', name: 'Fashion', slug: 'fashion' },
  { id: 'cat_home', name: 'Home & Living', slug: 'home-living' },
  { id: 'cat_fitness', name: 'Fitness', slug: 'fitness' },
  { id: 'cat_books', name: 'Books', slug: 'books' }
];

const initialBrands = [
  { id: 'brand_apple', name: 'Apple' },
  { id: 'brand_sony', name: 'Sony' },
  { id: 'brand_nike', name: 'Nike' },
  { id: 'brand_ikea', name: 'Ikea' },
  { id: 'brand_samsung', name: 'Samsung' }
];

const initialProducts = [];

const initialVendorRequests = [];

const initialOrders = [];

export const getDb = () => {
  const dbStr = localStorage.getItem(DB_KEY);
  if (!dbStr) {
    const defaultDb = {
      users: initialUsers,
      categories: initialCategories,
      brands: initialBrands,
      products: initialProducts,
      vendorRequests: initialVendorRequests,
      orders: initialOrders
    };
    localStorage.setItem(DB_KEY, JSON.stringify(defaultDb));
    return defaultDb;
  }
  return JSON.parse(dbStr);
};

export const saveDb = (db) => {
  localStorage.setItem(DB_KEY, JSON.stringify(db));
  // Fire same-tab custom event
  window.dispatchEvent(new Event('db-updated'));
  // Fire cross-tab sync via storage event
  localStorage.setItem('db_sync_ping', Date.now().toString());
};

// Database operation hooks
export const mockDb = {
  // Users
  getUsers: () => getDb().users,
  getUserByIdentifier: (identifier) => {
    if (!identifier) return undefined;
    return getDb().users.find(u => 
      (u.email && u.email.toLowerCase() === identifier.toLowerCase()) || 
      (u.phone && u.phone === identifier)
    );
  },
  getUserByEmail: (email) => {
    if (!email) return undefined;
    return getDb().users.find(u => u.email && u.email.toLowerCase() === email.toLowerCase());
  },
  updateUser: (userId, updatedFields) => {
    const db = getDb();
    db.users = db.users.map(u => u.id === userId ? { ...u, ...updatedFields } : u);
    saveDb(db);
    return db.users.find(u => u.id === userId);
  },
  createUser: (userDetails) => {
    const db = getDb();
    const { name, email, phone, password, role, status = 'active' } = userDetails;
    if (email && db.users.some(u => u.email && u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('User with this email already exists');
    }
    if (phone && db.users.some(u => u.phone === phone)) {
      throw new Error('User with this phone number already exists');
    }
    const newUser = {
      id: `user_${Date.now()}`,
      name,
      email,
      phone,
      password,
      role,
      status,
      profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120',
      wishlist: [],
      cart: [],
      addresses: []
    };
    db.users.push(newUser);
    saveDb(db);
    return newUser;
  },
  registerUser: (name, email, phone, role = 'customer') => {
    const db = getDb();
    if (email && db.users.some(u => u.email && u.email.toLowerCase() === email.toLowerCase())) {
      throw new Error('User with this email already exists');
    }
    if (phone && db.users.some(u => u.phone === phone)) {
      throw new Error('User with this phone number already exists');
    }
    const newUser = {
      id: `user_${Date.now()}`,
      name,
      email,
      phone,
      role,
      status: 'active',
      profileImage: 'https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&q=80&w=120',
      wishlist: [],
      cart: [],
      addresses: []
    };
    db.users.push(newUser);
    saveDb(db);
    return newUser;
  },

  addUserAddress: (userId, addressDetails) => {
    const db = getDb();
    const user = db.users.find(u => u.id === userId);
    if (!user) return null;
    
    if (!user.addresses) user.addresses = [];
    
    const newAddress = {
      id: `addr_${Date.now()}`,
      ...addressDetails
    };
    
    // If it's the first address or set as default, update others
    if (user.addresses.length === 0 || addressDetails.isDefault) {
      user.addresses.forEach(a => a.isDefault = false);
      newAddress.isDefault = true;
    }
    
    user.addresses.push(newAddress);
    saveDb(db);
    return user;
  },

  removeUserAddress: (userId, addressId) => {
    const db = getDb();
    const user = db.users.find(u => u.id === userId);
    if (!user || !user.addresses) return null;
    
    user.addresses = user.addresses.filter(a => a.id !== addressId);
    
    // Ensure there's a default if addresses remain
    if (user.addresses.length > 0 && !user.addresses.some(a => a.isDefault)) {
      user.addresses[0].isDefault = true;
    }
    
    saveDb(db);
    return user;
  },

  // Products
  getProducts: () => getDb().products,
  getProductById: (id) => getDb().products.find(p => p.id === id),
  saveProduct: (product) => {
    const db = getDb();
    if (product.id) {
      db.products = db.products.map(p => p.id === product.id ? { ...p, ...product } : p);
    } else {
      const newProduct = {
        ...product,
        id: `prod_${Date.now()}`,
        rating: 5.0,
        reviewsCount: 0
      };
      db.products.push(newProduct);
    }
    saveDb(db);
  },
  deleteProduct: (id) => {
    const db = getDb();
    db.products = db.products.filter(p => p.id !== id);
    saveDb(db);
  },

  // Categories & Brands
  getCategories: () => getDb().categories,
  addCategory: (name) => {
    const db = getDb();
    const slug = name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)+/g, '');
    const newCat = { id: `cat_${Date.now()}`, name, slug };
    db.categories.push(newCat);
    saveDb(db);
    return newCat;
  },
  deleteCategory: (id) => {
    const db = getDb();
    db.categories = db.categories.filter(c => c.id !== id);
    saveDb(db);
  },
  getBrands: () => getDb().brands,
  addBrand: (name) => {
    const db = getDb();
    const newBrand = { id: `brand_${Date.now()}`, name };
    db.brands.push(newBrand);
    saveDb(db);
    return newBrand;
  },
  deleteBrand: (id) => {
    const db = getDb();
    db.brands = db.brands.filter(b => b.id !== id);
    saveDb(db);
  },

  // Vendor Onboarding & Requests
  getVendorRequests: () => getDb().vendorRequests,
  submitVendorOnboarding: (userId, onboardingData) => {
    const db = getDb();
    const user = db.users.find(u => u.id === userId);
    
    // Check for existing request
    const existingReqIdx = db.vendorRequests.findIndex(r => r.userId === userId);
    
    const newRequest = {
      id: existingReqIdx !== -1 ? db.vendorRequests[existingReqIdx].id : `req_${Date.now()}`,
      userId,
      userName: user?.name || 'Unknown User',
      userEmail: user?.email || '',
      storeName: onboardingData.storeName,
      description: onboardingData.description,
      companyName: onboardingData.companyName,
      registrationNumber: onboardingData.registrationNumber,
      companyAddress: onboardingData.companyAddress,
      contactNumber: onboardingData.contactNumber,
      location: onboardingData.location,
      documentName: onboardingData.documentName || 'business_license.pdf',
      documentSize: onboardingData.documentSize || '142 KB',
      status: 'pending',
      date: new Date().toISOString()
    };

    if (existingReqIdx !== -1) {
      db.vendorRequests[existingReqIdx] = newRequest;
    } else {
      db.vendorRequests.push(newRequest);
    }

    // Set user status to pending_approval in db
    db.users = db.users.map(u => u.id === userId ? { ...u, status: 'pending_approval' } : u);
    
    saveDb(db);
    return newRequest;
  },
  submitVendorRequest: (userId, storeName, description) => {
    const db = getDb();
    const user = db.users.find(u => u.id === userId);
    const newRequest = {
      id: `req_${Date.now()}`,
      userId,
      name: user?.name || 'Unknown User',
      email: user?.email || '',
      storeName,
      description,
      status: 'pending',
      date: new Date().toISOString()
    };
    db.vendorRequests.push(newRequest);
    saveDb(db);
    return newRequest;
  },
  handleVendorApproval: (reqId, status) => {
    const db = getDb();
    const reqIndex = db.vendorRequests.findIndex(r => r.id === reqId);
    if (reqIndex === -1) return;

    db.vendorRequests[reqIndex].status = status;
    const request = db.vendorRequests[reqIndex];

    if (status === 'approved') {
      db.users = db.users.map(u => {
        if (u.id === request.userId) {
          return {
            ...u,
            role: 'vendor',
            status: 'active',
            vendorDetails: {
              storeName: request.storeName,
              description: request.description,
              banner: 'https://images.unsplash.com/photo-1468436139062-f60a71c5c892?auto=format&fit=crop&q=80&w=800',
              followedCount: 0,
              companyName: request.companyName || request.storeName,
              registrationNumber: request.registrationNumber || '',
              companyAddress: request.companyAddress || '',
              contactNumber: request.contactNumber || '',
              location: request.location || null,
              documentName: request.documentName || '',
              documentSize: request.documentSize || ''
            }
          };
        }
        return u;
      });
    } else {
      db.users = db.users.map(u => {
        if (u.id === request.userId) {
          return {
            ...u,
            status: 'rejected'
          };
        }
        return u;
      });
    }
    
    saveDb(db);
    return request;
  },
  approveVendorRequest: (reqId) => {
    return mockDb.handleVendorApproval(reqId, 'approved');
  },
  rejectVendorRequest: (reqId) => {
    return mockDb.handleVendorApproval(reqId, 'rejected');
  },

  // Cart & Wishlist Ops
  getCart: (userId) => {
    const user = getDb().users.find(u => u.id === userId);
    return user ? user.cart || [] : [];
  },
  updateCart: (userId, cartItems) => {
    const db = getDb();
    db.users = db.users.map(u => u.id === userId ? { ...u, cart: cartItems } : u);
    saveDb(db);
  },
  getWishlist: (userId) => {
    const user = getDb().users.find(u => u.id === userId);
    return user ? user.wishlist || [] : [];
  },
  updateWishlist: (userId, wishlistItems) => {
    const db = getDb();
    db.users = db.users.map(u => u.id === userId ? { ...u, wishlist: wishlistItems } : u);
    saveDb(db);
  },

  // Orders
  getOrders: () => getDb().orders,
  createOrder: (userId, cartItems, shippingAddress, total, paymentMethod = 'Credit Card') => {
    const db = getDb();
    const user = db.users.find(u => u.id === userId);
    
    // Format items
    const orderItems = cartItems.map(item => {
      const prod = db.products.find(p => p.id === item.productId);
      return {
        productId: item.productId,
        title: prod ? prod.title : 'Product',
        price: prod ? prod.price : 0,
        quantity: item.quantity,
        image: prod ? prod.images[0] : '',
        vendorId: prod ? prod.vendorId : 'user_vendor'
      };
    });

    const newOrder = {
      id: `ord_${Math.floor(100 + Math.random() * 900)}`,
      customerId: userId,
      customerName: user ? user.name : 'Guest Customer',
      items: orderItems,
      total,
      status: 'pending',
      paymentMethod,
      shippingAddress,
      date: new Date().toISOString()
    };

    db.orders.push(newOrder);

    // Subtract stock levels
    cartItems.forEach(item => {
      db.products = db.products.map(p => {
        if (p.id === item.productId) {
          const newStock = Math.max(0, p.stock - item.quantity);
          return { ...p, stock: newStock };
        }
        return p;
      });
    });

    // Clear user cart
    db.users = db.users.map(u => u.id === userId ? { ...u, cart: [] } : u);
    
    saveDb(db);
    return newOrder;
  },
  updateOrderStatus: (orderId, status) => {
    const db = getDb();
    db.orders = db.orders.map(o => o.id === orderId ? { ...o, status } : o);
    saveDb(db);
    return db.orders.find(o => o.id === orderId);
  }
};
