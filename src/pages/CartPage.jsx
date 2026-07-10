import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useCart } from '../context/CartContext';
import '../styles/CartPage.css';

function CartPage() {
  const { cartItems, updateQuantity, removeFromCart, cartTotal, clearCart } = useCart();
  const navigate = useNavigate();

  const [isOpen, setIsOpen] = useState(false);
  const [step, setStep] = useState('form');
  const [cardName, setCardName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [cardExpiry, setCardExpiry] = useState('');
  const [cardCvv, setCardCvv] = useState('');
  const [focusedField, setFocusedField] = useState('');
  const [errors, setErrors] = useState({});

  const handleCardNumberChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 16) value = value.slice(0, 16);
    const formatted = value.replace(/(\d{4})(?=\d)/g, '$1 ');
    setCardNumber(formatted);
    if (errors.cardNumber) setErrors({ ...errors, cardNumber: '' });
  };

  const handleExpiryChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 4) value = value.slice(0, 4);
    
    let formatted = value;
    if (value.length > 2) {
      formatted = `${value.slice(0, 2)}/${value.slice(2)}`;
    }
    setCardExpiry(formatted);
    if (errors.cardExpiry) setErrors({ ...errors, cardExpiry: '' });
  };

  const handleCvvChange = (e) => {
    let value = e.target.value.replace(/\D/g, '');
    if (value.length > 3) value = value.slice(0, 3);
    setCardCvv(value);
    if (errors.cardCvv) setErrors({ ...errors, cardCvv: '' });
  };

  const handlePay = (e) => {
    e.preventDefault();
    const newErrors = {};

    if (!cardName.trim()) newErrors.cardName = 'Name on card is required';
    if (cardNumber.replace(/\s/g, '').length !== 16) {
      newErrors.cardNumber = 'Enter a valid 16-digit card number';
    }
    
    const expiryParts = cardExpiry.split('/');
    if (expiryParts.length !== 2 || expiryParts[0].length !== 2 || expiryParts[1].length !== 2) {
      newErrors.cardExpiry = 'Enter a valid expiry (MM/YY)';
    } else {
      const month = parseInt(expiryParts[0], 10);
      if (month < 1 || month > 12) {
        newErrors.cardExpiry = 'Month must be 01-12';
      }
    }
    
    if (cardCvv.length !== 3) {
      newErrors.cardCvv = 'CVV must be 3 digits';
    }

    if (Object.keys(newErrors).length > 0) {
      setErrors(newErrors);
      return;
    }

    setStep('processing');
    setTimeout(() => {
      setStep('success');
    }, 2000);
  };

  const handleSuccessClose = () => {
    clearCart();
    setIsOpen(false);
    setStep('form');
    setCardName('');
    setCardNumber('');
    setCardExpiry('');
    setCardCvv('');
    navigate('/');
  };

  if (cartItems.length === 0) {
    return (
      <div className="cart-empty-state">
        <div className="empty-cart-icon">
          <svg viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="9" cy="21" r="1"></circle>
            <circle cx="20" cy="21" r="1"></circle>
            <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"></path>
          </svg>
        </div>
        <h2>Your Cart is Empty</h2>
        <p>Looks like you haven't added anything to your cart yet.</p>
        <Link to="/" className="btn-primary" style={{ textDecoration: 'none' }}>
          Continue Shopping
        </Link>
      </div>
    );
  }

  return (
    <div className="cart-page">
      <div className="cart-header">
        <h2>Shopping Cart</h2>
        <span className="cart-count">{cartItems.length} {cartItems.length === 1 ? 'Item' : 'Items'}</span>
      </div>

      <div className="cart-content">
        <div className="cart-items-list">
          {cartItems.map((item) => (
            <div key={item.id} className="cart-item">
              <img src={item.thumbnail} alt={item.title} className="cart-item-image" />
              
              <div className="cart-item-details">
                <h3 className="cart-item-title">{item.title}</h3>
                <p className="cart-item-brand">{item.brand}</p>
                
                <div className="cart-item-actions">
                  <div className="quantity-controls">
                    <button 
                      onClick={() => updateQuantity(item.id, item.quantity - 1)}
                      disabled={item.quantity <= 1}
                    >
                      -
                    </button>
                    <span>{item.quantity}</span>
                    <button 
                      onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    >
                      +
                    </button>
                  </div>
                  <button className="remove-btn" onClick={() => removeFromCart(item.id)}>
                    Remove
                  </button>
                </div>
              </div>
              
              <div className="cart-item-price">
                ${(item.price * item.quantity).toFixed(2)}
              </div>
            </div>
          ))}
        </div>

        <div className="cart-summary">
          <h3>Order Summary</h3>
          <div className="summary-row">
            <span>Subtotal</span>
            <span>${cartTotal.toFixed(2)}</span>
          </div>
          <div className="summary-row">
            <span>Shipping</span>
            <span>Free</span>
          </div>
          <div className="summary-row total-row">
            <span>Total</span>
            <span>${cartTotal.toFixed(2)}</span>
          </div>
          
          <button className="btn-primary checkout-btn" onClick={() => setIsOpen(true)}>
            Proceed to Checkout
          </button>
        </div>
      </div>

      {isOpen && (
        <div className="modal-overlay" onClick={() => { if(step !== 'processing') setIsOpen(false); }}>
          <div className={`modal-container ${step === 'success' ? 'success-mode' : ''}`} onClick={(e) => e.stopPropagation()}>
            
            {step !== 'processing' && (
              <button 
                className="modal-close" 
                onClick={() => step === 'success' ? handleSuccessClose() : setIsOpen(false)}
                aria-label="Close modal"
              >
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="18" y1="6" x2="6" y2="18"></line>
                  <line x1="6" y1="6" x2="18" y2="18"></line>
                </svg>
              </button>
            )}

            {step === 'form' && (
              <div className="modal-checkout-form">
                <div className="modal-header">
                  <h3>Secure Checkout</h3>
                  <p className="order-total-summary">Total: <strong>${cartTotal.toFixed(2)}</strong></p>
                </div>

                <div className="credit-card-mockup-wrapper">
                  <div className={`credit-card-mockup ${focusedField === 'cardCvv' ? 'flip' : ''}`}>
                    <div className="card-face card-front">
                      <div className="card-top">
                        <div className="card-chip"></div>
                        <div className="card-brand-logo">VISA</div>
                      </div>
                      <div className="card-number-display">
                        {cardNumber || '•••• •••• •••• ••••'}
                      </div>
                      <div className="card-bottom">
                        <div className="card-holder-display">
                          <span className="card-label">Card Holder</span>
                          <div className="card-value">{cardName.toUpperCase() || 'YOUR NAME'}</div>
                        </div>
                        <div className="card-expiry-display">
                          <span className="card-label">Expires</span>
                          <div className="card-value">{cardExpiry || 'MM/YY'}</div>
                        </div>
                      </div>
                    </div>
                    <div className="card-face card-back">
                      <div className="card-magnetic-strip"></div>
                      <div className="card-signature-area">
                        <div className="card-cvv-display">{cardCvv || '•••'}</div>
                      </div>
                    </div>
                  </div>
                </div>

                <form onSubmit={handlePay}>
                  <div className="form-group">
                    <label>Cardholder Name</label>
                    <input 
                      type="text" 
                      placeholder="e.g. John Doe"
                      value={cardName}
                      onChange={(e) => {
                        setCardName(e.target.value);
                        if (errors.cardName) setErrors({ ...errors, cardName: '' });
                      }}
                      onFocus={() => setFocusedField('cardName')}
                      onBlur={() => setFocusedField('')}
                      className={errors.cardName ? 'input-error' : ''}
                      required
                    />
                    {errors.cardName && <span className="error-text">{errors.cardName}</span>}
                  </div>

                  <div className="form-group">
                    <label>Card Number</label>
                    <input 
                      type="text" 
                      placeholder="0000 0000 0000 0000"
                      value={cardNumber}
                      onChange={handleCardNumberChange}
                      onFocus={() => setFocusedField('cardNumber')}
                      onBlur={() => setFocusedField('')}
                      className={errors.cardNumber ? 'input-error' : ''}
                      required
                    />
                    {errors.cardNumber && <span className="error-text">{errors.cardNumber}</span>}
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label>Expiry Date</label>
                      <input 
                        type="text" 
                        placeholder="MM/YY"
                        value={cardExpiry}
                        onChange={handleExpiryChange}
                        onFocus={() => setFocusedField('cardExpiry')}
                        onBlur={() => setFocusedField('')}
                        className={errors.cardExpiry ? 'input-error' : ''}
                        required
                      />
                      {errors.cardExpiry && <span className="error-text">{errors.cardExpiry}</span>}
                    </div>

                    <div className="form-group">
                      <label>CVV</label>
                      <input 
                        type="password" 
                        placeholder="•••"
                        value={cardCvv}
                        onChange={handleCvvChange}
                        onFocus={() => setFocusedField('cardCvv')}
                        onBlur={() => setFocusedField('')}
                        className={errors.cardCvv ? 'input-error' : ''}
                        required
                      />
                      {errors.cardCvv && <span className="error-text">{errors.cardCvv}</span>}
                    </div>
                  </div>

                  <button type="submit" className="btn-primary pay-now-btn">
                    Pay Now — ${cartTotal.toFixed(2)}
                  </button>
                </form>
              </div>
            )}

            {step === 'processing' && (
              <div className="modal-processing-state">
                <div className="payment-spinner"></div>
                <h3>Processing Payment</h3>
                <p>Please do not refresh or close this window. We are securely authorizing your card details...</p>
              </div>
            )}

            {step === 'success' && (
              <div className="modal-success-state">
                <div className="success-checkmark-wrapper">
                  <div className="success-checkmark-circle">
                    <svg viewBox="0 0 24 24" width="48" height="48" fill="none" stroke="#10b981" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" className="checkmark-svg">
                      <polyline points="20 6 9 17 4 12"></polyline>
                    </svg>
                  </div>
                </div>
                <h3>Payment Successful!</h3>
                <p>Your order has been placed. We've sent a confirmation email with details of your purchase.</p>
                <button className="btn-primary continue-shopping-btn" onClick={handleSuccessClose}>
                  Continue Shopping
                </button>
              </div>
            )}

          </div>
        </div>
      )}
    </div>
  );
}

export default CartPage;
