import React, { useEffect, useState } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { FiSearch, FiHeart, FiShoppingCart, FiPlus, FiMinus } from 'react-icons/fi';
import { CATEGORIES } from '../data/categories';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const Shop = ({ onAddToCart }) => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const initialCategory = searchParams.get('category') || '';

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [catSearch, setCatSearch] = useState('');
  const [selectedCategories, setSelectedCategories] = useState(
    initialCategory ? [initialCategory] : []
  );
  const [selectedSize, setSelectedSize] = useState('');
  const [showSizes, setShowSizes] = useState(false);
  const [maxPrice, setMaxPrice] = useState(20000);
  const [sort, setSort] = useState('featured');
  const [visibleCount, setVisibleCount] = useState(8);
  const [wishlist, setWishlist] = useState([]);

  useEffect(() => {
    if (initialCategory) {
      setSelectedCategories([initialCategory]);
    }
  }, [initialCategory]);

  useEffect(() => {
    setLoading(true);
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    if (selectedCategories.length > 0) params.append('category', selectedCategories.join(','));
    if (selectedSize) params.append('size', selectedSize);
    params.append('minPrice', '0');
    params.append('maxPrice', String(maxPrice));
    params.append('sort', sort);

    fetch(`${API_URL}/api/products?${params.toString()}`)
      .then((res) => res.json())
      .then((data) => {
        setProducts(Array.isArray(data) ? data : []);
        setLoading(false);
      })
      .catch(() => {
        setProducts([]);
        setLoading(false);
      });
  }, [search, selectedCategories, selectedSize, maxPrice, sort]);

  const toggleCategory = (name) => {
    setSelectedCategories((prev) =>
      prev.includes(name) ? prev.filter((c) => c !== name) : [...prev, name]
    );
  };

  const toggleWishlist = (name) => {
    setWishlist((prev) =>
      prev.includes(name) ? prev.filter((item) => item !== name) : [...prev, name]
    );
  };

  const filteredCategories = CATEGORIES.filter((c) =>
    c.name.toLowerCase().includes(catSearch.toLowerCase())
  );

  const visibleProducts = products.slice(0, visibleCount);

  return (
    <main className="shop-layout">
      <aside className="shop-sidebar">
        <h2 className="filter-heading">FILTER</h2>

        <div className="filter-block">
          <p className="filter-label">CATEGORIES</p>
          <div className="filter-cat-search">
            <FiSearch />
            <input
              type="text"
              placeholder="Search categories"
              value={catSearch}
              onChange={(e) => setCatSearch(e.target.value)}
            />
          </div>
          <div className="filter-checkbox-list">
            {filteredCategories.map((cat) => (
              <label key={cat.name} className="filter-checkbox-item">
                <input
                  type="checkbox"
                  checked={selectedCategories.includes(cat.name)}
                  onChange={() => toggleCategory(cat.name)}
                />
                <span>{cat.name}</span>
              </label>
            ))}
          </div>
        </div>

        <div className="filter-block">
          <button className="filter-accordion-btn" onClick={() => setShowSizes(!showSizes)}>
            <span>SIZE</span>
            {showSizes ? <FiMinus /> : <FiPlus />}
          </button>
          {showSizes && (
            <div className="filter-size-list">
              {['S', 'M', 'L', 'XL', '30', '32', '34', '41', '42', '43', '44', '45'].map((sz) => (
                <button
                  key={sz}
                  className={`size-pill ${selectedSize === sz ? 'active' : ''}`}
                  onClick={() => setSelectedSize(selectedSize === sz ? '' : sz)}
                >
                  {sz}
                </button>
              ))}
            </div>
          )}
        </div>

        <div className="filter-block">
          <p className="filter-label">PRICE</p>
          <input
            type="range"
            min="0"
            max="20000"
            step="100"
            value={maxPrice}
            onChange={(e) => setMaxPrice(Number(e.target.value))}
            className="price-slider"
          />
          <p className="price-range-text">₹0.00 to ₹{maxPrice.toFixed(2)}</p>
        </div>
      </aside>

      <section className="shop-main">
        <div className="shop-topbar">
          <div className="shop-search-box">
            <input
              type="text"
              placeholder="Search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <button className="shop-search-btn" aria-label="Search products">
              <FiSearch />
            </button>
          </div>

          <span className="shop-product-count">{products.length} Products</span>

          <select
            className="shop-sort-select"
            value={sort}
            onChange={(e) => setSort(e.target.value)}
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>

        {loading ? (
          <p className="shop-status-msg">Loading products...</p>
        ) : visibleProducts.length === 0 ? (
          <p className="shop-status-msg">No products match your filters.</p>
        ) : (
          <div className="product-grid">
            {visibleProducts.map((product, idx) => (
              <div className="product-card" key={product._id || `${product.name}-${idx}`}>
                <div
                  className="product-img-wrap"
                  style={{ cursor: 'pointer' }}
                  onClick={() =>
                    navigate(`/product/${encodeURIComponent(product._id || product.name)}`)
                  }
                >
                  <img src={product.image} alt={product.name} />
                  <button
                    className={`wishlist-btn ${wishlist.includes(product.name) ? 'active' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      toggleWishlist(product.name);
                    }}
                    aria-label="Toggle wishlist"
                  >
                    <FiHeart />
                  </button>
                </div>

                <div className="product-info">
                  <h3
                    className="product-title"
                    style={{ cursor: 'pointer' }}
                    onClick={() =>
                      navigate(`/product/${encodeURIComponent(product._id || product.name)}`)
                    }
                  >
                    {product.name}
                  </h3>
                  <div className="product-price-row">
                    <span className="product-price">₹{product.price}</span>
                    <span className="product-mrp">₹{product.mrp}</span>
                  </div>

                  {product.sizes && product.sizes.length > 0 && (
                    <div className="product-sizes">
                      {product.sizes.map((s) => (
                        <span key={s} className="product-size-tag">
                          {s}
                        </span>
                      ))}
                    </div>
                  )}

                  <button
                    className="btn-buy-now"
                    onClick={() => onAddToCart(product)}
                  >
                    <FiShoppingCart />
                    <span>Buy Now</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {visibleCount < products.length && (
          <div className="load-more-wrap">
            <button
              className="btn-black"
              onClick={() => setVisibleCount((c) => c + 8)}
            >
              Load More Product
            </button>
          </div>
        )}
      </section>
    </main>
  );
};

export default Shop;
