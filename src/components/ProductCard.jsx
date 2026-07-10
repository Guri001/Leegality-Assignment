import React from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import '../styles/ProductCard.css';

function ProductCard({ product }) {
  const { addToCart } = useCart();
  const navigate = useNavigate();

  const handleAddToCart = () => {
    addToCart(product);
    navigate('/cart');
  };

  return (
    <div className="product-card">
      <Link to={`/product/${product.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
        <div className="product-image-container">
          <img src={product.thumbnail} alt={product.title} className="product-image" />
        </div>
        
        <div className="product-details">
          <h4 className="product-category">{product.category}</h4>
          <h3 className="product-title">{product.title}</h3>
          
          <div className="product-price-rating">
            <span className="product-price">${product.price.toFixed(2)}</span>
            <div className="product-rating">
              <span className="star filled">★</span>
              <span className="rating-number">{product.rating.toFixed(1)}</span>
            </div>
          </div>
        </div>
      </Link>

      <button 
        className="add-to-cart-btn" 
        onClick={handleAddToCart}
        disabled={product.stock === 0}
      >
        {product.stock === 0 ? 'Out of Stock' : 'Add to Cart'}
      </button>
    </div>
  );
}

export default ProductCard;
