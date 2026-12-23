import React, { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { FiSearch, FiPackage, FiCheckCircle, FiTruck } from 'react-icons/fi';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
const STEPS = ['Order Placed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'];

const TrackOrder = () => {
  const { orderId: paramId } = useParams();
  const [queryId, setQueryId] = useState(paramId || '');
  const [order, setOrder] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const fetchOrder = async (id) => {
    if (!id.trim()) return;
    setLoading(true);
    setError('');
    try {
      const res = await fetch(`${API_URL}/api/orders/${encodeURIComponent(id.trim())}`);
      const data = await res.json();
      if (!res.ok) {
        setOrder(null);
        setError(data.error || 'Order not found');
      } else {
        setOrder(data);
      }
    } catch {
      setOrder(null);
      setError('Unable to reach server');
    }
    setLoading(false);
  };

  useEffect(() => {
    if (paramId) {
      setQueryId(paramId);
      fetchOrder(paramId);
    }
  }, [paramId]);

  const handleSubmit = (e) => {
    e.preventDefault();
    fetchOrder(queryId);
  };

  const currentStepIdx = order ? Math.max(0, STEPS.indexOf(order.status)) : 0;

  return (
    <main className="page-container">
      <div className="track-box">
        <h1 className="track-title">
          <FiTruck style={{ marginRight: 10, verticalAlign: 'middle' }} />
          Track Your Order
        </h1>
        <p className="track-subtitle">Enter your Order ID (e.g. SZ123456) to check live status</p>

        <form onSubmit={handleSubmit} className="track-search-form">
          <input
            type="text"
            placeholder="Enter Order ID (e.g. SZ482910)"
            value={queryId}
            onChange={(e) => setQueryId(e.target.value)}
            required
          />
          <button type="submit" className="btn-black">
            <FiSearch style={{ marginRight: 6, verticalAlign: 'middle' }} />
            Track
          </button>
        </form>

        {loading && <p className="shop-status-msg">Checking order status...</p>}
        {error && <p className="login-error-msg" style={{ textAlign: 'center', marginTop: 16 }}>{error}</p>}

        {order && (
          <div className="track-result">
            <div className="track-result-header">
              <div>
                <strong>Order #{order.orderId}</strong>
                <p>Placed on {new Date(order.createdAt).toLocaleDateString()}</p>
              </div>
              <span className="track-status-pill">{order.status}</span>
            </div>

            <div className="track-timeline">
              {STEPS.map((step, idx) => (
                <div
                  key={step}
                  className={`track-step ${idx <= currentStepIdx ? 'done' : ''}`}
                >
                  <div className="track-step-dot">
                    {idx <= currentStepIdx ? <FiCheckCircle /> : <FiPackage />}
                  </div>
                  <span>{step}</span>
                </div>
              ))}
            </div>

            <div className="track-details-grid">
              <div className="track-card">
                <h4>Delivery Address</h4>
                <p><strong>{order.address?.name}</strong></p>
                <p>{order.address?.street}</p>
                <p>{order.address?.city} - {order.address?.pincode}</p>
                <p>Phone: {order.address?.phone}</p>
              </div>

              <div className="track-card">
                <h4>Items Ordered</h4>
                {order.items?.map((item, idx) => (
                  <div className="track-item-row" key={idx}>
                    <span>{item.name} × {item.qty}</span>
                    <strong>₹{item.price * item.qty}</strong>
                  </div>
                ))}
                <div className="track-item-total">
                  <span>Total</span>
                  <strong>₹{order.total}</strong>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </main>
  );
};

export default TrackOrder;
