import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { FiHeart, FiShoppingCart } from 'react-icons/fi';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';

const ProductDetail = ({ onAddToCart }) => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [product, setProduct] = useState(null);
  const [similar, setSimilar] = useState([]);
  const [qty, setQty] = useState(1);
  const [selectedSize, setSelectedSize] = useState('');
  const [wishlisted, setWishlisted] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    setLoading(true);
    setQty(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    fetch(`${API_URL}/api/products/${encodeURIComponent(id)}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        setProduct(data);
        if (data?.sizes?.length > 0) {
          setSelectedSize(data.sizes[0]);
        } else {
          setSelectedSize('');
        }
        setLoading(false);

        if (data?.category) {
          fetch(`${API_URL}/api/products?category=${encodeURIComponent(data.category)}`)
            .then((r) => r.json())
            .then((list) => {
              if (Array.isArray(list)) {
                setSimilar(
                  list.filter((item) => (item._id || item.name) !== (data._id || data.name))
                );
              }
            })
            .catch(() => setSimilar([]));
        }
      })
      .catch(() => {
        setProduct(null);
        setLoading(false);
      });
  }, [id]);

  if (loading) {
    return (
      <main className="page-container">
        <p className="shop-status-msg">Loading product details...</p>
      </main>
    );
  }

  if (!product) {
    return (
      <main className="page-container" style={{ textAlign: 'center' }}>
        <p className="shop-status-msg">Product not found.</p>
        <button className="btn-black" onClick={() => navigate('/shop')}>
          Back to Shop
        </button>
      </main>
    );
  }

  const discount =
    product.mrp > product.price
      ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
      : 0;

  const handleAdd = () => {
    for (let i = 0; i < qty; i++) {
      onAddToCart(product);
    }
  };

  return (
    <main className="page-container">
      <div className="pd-layout">
        <div className="pd-gallery">
          <div className="pd-thumbs">
            <img src={product.image} alt={product.name} className="pd-thumb active" />
          </div>
          <div className="pd-main-img">
            <img src={product.image} alt={product.name} />
          </div>
        </div>

        <div className="pd-info">
          <h1 className="pd-title">{product.name}</h1>

          <div className="pd-price-row">
            <span className="pd-price">₹{product.price}</span>
            <span className="pd-mrp">₹{product.mrp}</span>
            {discount > 0 && <span className="pd-discount">{discount}% off</span>}
          </div>

          <hr className="pd-divider" />

          {product.sizes && product.sizes.length > 0 && (
            <div className="pd-section">
              <p className="pd-label">SIZE</p>
              <div className="filter-size-list" style={{ marginTop: 6 }}>
                {product.sizes.map((sz) => (
                  <button
                    key={sz}
                    className={`size-pill ${selectedSize === sz ? 'active' : ''}`}
                    onClick={() => setSelectedSize(sz)}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="pd-section">
            <p className="pd-label">QUANTITY</p>
            <div className="pd-qty-box">
              <button onClick={() => setQty((q) => Math.max(1, q - 1))}>-</button>
              <span>{qty}</span>
              <button onClick={() => setQty((q) => q + 1)}>+</button>
            </div>
          </div>

          <button
            className={`pd-wishlist-btn ${wishlisted ? 'active' : ''}`}
            onClick={() => setWishlisted(!wishlisted)}
          >
            <FiHeart />
            <span>{wishlisted ? 'Wishlisted' : 'Wishlist'}</span>
          </button>

          <div className="pd-action-row">
            <button className="btn-black pd-action-btn" onClick={handleAdd}>
              ADD TO CART
            </button>
            <button className="btn-black pd-action-btn" onClick={handleAdd}>
              BUY NOW
            </button>
          </div>
        </div>
      </div>

      {similar.length > 0 && (
        <section className="pd-similar-section">
          <h2 className="pd-similar-heading">Similar Products</h2>
          <div className="product-grid">
            {similar.map((item, idx) => (
              <div className="product-card" key={item._id || `${item.name}-${idx}`}>
                <div
                  className="product-img-wrap"
                  style={{ cursor: 'pointer' }}
                  onClick={() =>
                    navigate(`/product/${encodeURIComponent(item._id || item.name)}`)
                  }
                >
                  <img src={item.image} alt={item.name} />
                </div>
                <div className="product-info">
                  <h3
                    className="product-title"
                    style={{ cursor: 'pointer' }}
                    onClick={() =>
                      navigate(`/product/${encodeURIComponent(item._id || item.name)}`)
                    }
                  >
                    {item.name}
                  </h3>
                  <div className="product-price-row">
                    <span className="product-price">₹{item.price}</span>
                    <span className="product-mrp">₹{item.mrp}</span>
                  </div>
                  <button className="btn-buy-now" onClick={() => onAddToCart(item)}>
                    <FiShoppingCart />
                    <span>Buy Now</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}
    </main>
  );
};

export default ProductDetail;
