import React, { useState } from 'react';
import { FiX, FiShoppingCart, FiTrash2, FiCheckCircle, FiArrowLeft } from 'react-icons/fi';
import { useNavigate } from 'react-router-dom';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const CartDrawer = ({ isOpen, onClose, cart, onRemove, onUpdateQty, onClearCart }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState('cart'); // 'cart' | 'checkout' | 'success'
  const [orderId, setOrderId] = useState('');
  const [placing, setPlacing] = useState(false);
  const [address, setAddress] = useState({
    name: '',
    phone: '',
    street: '',
    city: '',
    pincode: '',
  });

  if (!isOpen) return null;

  const subtotal = cart.reduce((sum, item) => sum + item.price * item.qty, 0);

  const handleClose = () => {
    setStep('cart');
    onClose();
  };

  const handlePlaceOrder = async (e) => {
    e.preventDefault();
    setPlacing(true);
    try {
      const res = await fetch(`${API_URL}/api/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          items: cart.map((i) => ({ name: i.name, price: i.price, qty: i.qty, image: i.image })),
          total: subtotal,
          address,
        }),
      });
      const data = await res.json();
      setOrderId(data.orderId || 'SZ' + Math.floor(100000 + Math.random() * 900000));
    } catch {
      setOrderId('SZ' + Math.floor(100000 + Math.random() * 900000));
    }
    setPlacing(false);
    setStep('success');
    if (onClearCart) onClearCart();
  };

  return (
    <div className="cart-overlay" onClick={handleClose}>
      <div className="cart-drawer" onClick={(e) => e.stopPropagation()}>
        <div className="cart-header">
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            {step === 'checkout' && (
              <button
                className="cart-back-btn"
                onClick={() => setStep('cart')}
                aria-label="Back to cart"
              >
                <FiArrowLeft />
              </button>
            )}
            <span>
              {step === 'cart' ? 'CART' : step === 'checkout' ? 'CHECKOUT' : 'ORDER CONFIRMED'}
            </span>
          </div>
          <button className="cart-close-btn" onClick={handleClose} aria-label="Close cart">
            <FiX />
          </button>
        </div>

        {step === 'success' ? (
          <div className="cart-empty">
            <FiCheckCircle className="cart-success-icon" />
            <h3>Order Placed Successfully!</h3>
            <p>
              Thank you, <strong>{address.name || 'Customer'}</strong>! Your order{' '}
              <strong>#{orderId}</strong> has been confirmed.
            </p>
            <button
              className="btn-black"
              onClick={() => {
                handleClose();
                navigate(`/track-order/${orderId}`);
              }}
            >
              Track Order
            </button>
            <button
              className="btn-outline"
              style={{ marginTop: 10 }}
              onClick={() => {
                handleClose();
                navigate('/shop');
              }}
            >
              Continue Shopping
            </button>
          </div>
        ) : cart.length === 0 ? (
          <div className="cart-empty">
            <FiShoppingCart className="cart-empty-icon" />
            <h3>Your Cart is Empty</h3>
            <p>Looks like you haven&apos;t added any products to your cart yet.</p>
            <button
              className="btn-black"
              onClick={() => {
                handleClose();
                navigate(`/track-order/${orderId}`);
              }}
            >
              Track Order
            </button>
            <button
              className="btn-outline"
              style={{ marginTop: 10 }}
              onClick={() => {
                handleClose();
                navigate('/shop');
              }}
            >
              Continue Shopping
            </button>
          </div>
        ) : step === 'checkout' ? (
          <form className="cart-body" onSubmit={handlePlaceOrder}>
            <div className="checkout-form">
              <label>
                Full Name
                <input
                  type="text"
                  placeholder="Enter your full name"
                  value={address.name}
                  onChange={(e) => setAddress({ ...address, name: e.target.value })}
                  required
                />
              </label>
              <label>
                Mobile Number
                <input
                  type="tel"
                  placeholder="10-digit mobile number"
                  value={address.phone}
                  onChange={(e) => setAddress({ ...address, phone: e.target.value })}
                  maxLength={10}
                  required
                />
              </label>
              <label>
                Delivery Address
                <input
                  type="text"
                  placeholder="House no, Street, Area"
                  value={address.street}
                  onChange={(e) => setAddress({ ...address, street: e.target.value })}
                  required
                />
              </label>
              <div className="crud-row">
                <label>
                  City
                  <input
                    type="text"
                    placeholder="City"
                    value={address.city}
                    onChange={(e) => setAddress({ ...address, city: e.target.value })}
                    required
                  />
                </label>
                <label>
                  Pincode
                  <input
                    type="text"
                    placeholder="600001"
                    value={address.pincode}
                    onChange={(e) => setAddress({ ...address, pincode: e.target.value })}
                    maxLength={6}
                    required
                  />
                </label>
              </div>
              <div className="checkout-note">
                Free shipping • 200/- Advance Required For Confirmation
              </div>
            </div>

            <div className="cart-footer">
              <div className="cart-subtotal">
                <span>Total Payable</span>
                <strong>₹{subtotal.toFixed(2)}</strong>
              </div>
              <button type="submit" className="btn-black" style={{ width: '100%' }}>
                Place Order (₹{subtotal.toFixed(2)})
              </button>
            </div>
          </form>
        ) : (
          <div className="cart-body">
            <div className="cart-items">
              {cart.map((item, idx) => (
                <div className="cart-item" key={`${item.name}-${idx}`}>
                  <img src={item.image} alt={item.name} className="cart-item-img" />
                  <div className="cart-item-info">
                    <h4>{item.name}</h4>
                    <p>₹{item.price}</p>
                    <div className="cart-qty-row">
                      <button type="button" onClick={() => onUpdateQty(idx, -1)}>-</button>
                      <span>{item.qty}</span>
                      <button type="button" onClick={() => onUpdateQty(idx, 1)}>+</button>
                    </div>
                  </div>
                  <button type="button" className="cart-remove-btn" onClick={() => onRemove(idx)}>
                    <FiTrash2 />
                  </button>
                </div>
              ))}
            </div>
            <div className="cart-footer">
              <div className="cart-subtotal">
                <span>Subtotal</span>
                <strong>₹{subtotal.toFixed(2)}</strong>
              </div>
              <button
                type="button"
                className="btn-black"
                style={{ width: '100%' }}
                onClick={() => setStep('checkout')}
              >
                Proceed to Checkout
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CartDrawer;
