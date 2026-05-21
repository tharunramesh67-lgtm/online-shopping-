import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, Eye, Star, ShoppingCart } from 'lucide-react';

const ProductCard = ({ product, wishlist, onToggleWishlist, onAddToCart }) => {
  const inWishlist = wishlist.includes(product.id);
  const isOutOfStock = product.stock === 0;
  const isLowStock = product.stock > 0 && product.stock <= 5;

  return (
    <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300 flex flex-col group relative">
      {/* Badge overlays */}
      <div className="absolute top-3 left-3 z-10 flex flex-col gap-1">
        {product.featured && (
          <span className="bg-indigo-600 text-white font-extrabold text-[9px] uppercase px-2 py-0.5 rounded-full shadow shadow-indigo-600/10">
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
        onClick={(e) => onToggleWishlist(e, product.id)}
        className="absolute top-3 right-3 z-10 bg-white/80 hover:bg-white text-gray-600 hover:text-rose-500 p-2 rounded-full shadow-sm hover:shadow transition-all backdrop-blur-sm"
        title={inWishlist ? "Remove from Wishlist" : "Add to Wishlist"}
      >
        <Heart size={14} className={inWishlist ? "fill-rose-500 text-rose-500" : ""} />
      </button>

      {/* Image wrapper */}
      <Link to={`/product/${product.id}`} className="block relative aspect-square overflow-hidden bg-gray-50 border-b border-gray-100">
        <img 
          src={product.images[0]} 
          alt={product.title} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {/* Hover Quick View Overlay */}
        <div className="absolute inset-0 bg-black/20 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity duration-300">
          <span className="bg-white/95 backdrop-blur-sm text-slate-900 font-extrabold text-xs px-4 py-2 rounded-full shadow-lg flex items-center gap-1.5 transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300">
            <Eye size={12} /> Inspect Product
          </span>
        </div>
      </Link>

      {/* Text Details */}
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
            onClick={(e) => onAddToCart(e, product)}
            disabled={isOutOfStock}
            className={`p-2 rounded-full transition-all ${isOutOfStock ? 'bg-gray-100 text-gray-300 cursor-not-allowed' : 'bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white shadow shadow-indigo-600/5'}`}
            title="Add to Cart"
          >
            <ShoppingCart size={16} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
