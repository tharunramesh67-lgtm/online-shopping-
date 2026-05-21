// App.jsx - Main entry point configuring React Router routes
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import { ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

// Platform Storefront & Checkout Pages
import Home from './pages/Home';
import Shop from './pages/Shop';
import ProductDetails from './pages/ProductDetails';
import Checkout from './pages/Checkout';
import Profile from './pages/Profile'; // Upgraded customer dashboard
import Login from './pages/Login';
import Register from './pages/Register';
import VendorLogin from './pages/VendorLogin';
import VendorRegister from './pages/VendorRegister';
import AdminLogin from './pages/AdminLogin';
import Support from './pages/Support';

// Vendor Dashboard Pages
import VendorDashboard from './pages/vendor/VendorDashboard';
import ProductManagement from './pages/vendor/ProductManagement';

// Admin Operator Pages
import AdminDashboard from './pages/admin/AdminDashboard';
import VendorApproval from './pages/admin/VendorApproval';
import CategoryManagement from './pages/admin/CategoryManagement';

function App() {
  const { userInfo } = useSelector((state) => state.auth);

  return (
    <Router>
      <div className="min-h-screen bg-gray-50 flex flex-col justify-between">
        
        {/* Core Routed Body Content */}
        <div className="flex-grow">
          <Routes>
            {/* Storefront storefront routes */}
            <Route path="/" element={<Login />} />
            <Route path="/login" element={<Login />} />
            <Route path="/home" element={<Home />} />
            <Route path="/shop" element={<Shop />} />
            <Route path="/product/:id" element={<ProductDetails />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/profile" element={<Profile />} />
            <Route path="/support" element={<Support />} />
            <Route path="/register" element={<Register />} />
            <Route path="/vendor-login" element={<VendorLogin />} />
            <Route path="/vendor-register" element={<VendorRegister />} />
            <Route path="/admin-login" element={<AdminLogin />} />

            {/* Vendor Portal routes */}
            <Route path="/vendor/dashboard" element={<VendorDashboard />} />
            <Route path="/vendor/products" element={<ProductManagement />} />

            {/* Admin Console routes */}
            <Route path="/admin/dashboard" element={<AdminDashboard />} />
            <Route path="/admin/vendors" element={<VendorApproval />} />
            <Route path="/admin/categories" element={<CategoryManagement />} />
          </Routes>
        </div>

      </div>
      
      {/* Platform notifications container */}
      <ToastContainer 
        position="top-right" 
        autoClose={3000} 
        hideProgressBar={false}
        newestOnTop={false}
        closeOnClick
        rtl={false}
        pauseOnFocusLoss
        draggable
        pauseOnHover
        theme="light"
      />
    </Router>
  );
}

export default App;
