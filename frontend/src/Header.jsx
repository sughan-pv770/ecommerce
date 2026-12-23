import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import './Header.css';
import { FiMail, FiPhone, FiSearch, FiUser, FiHeart, FiShoppingBag, FiPlusSquare, FiTruck } from 'react-icons/fi';
import { CATEGORIES } from './data/categories';

const Header = ({ cartCount = 0, onOpenCart }) => {
  const [showDropdown, setShowDropdown] = useState(false);
  const navigate = useNavigate();

  return (
    <div className="site-header">
      <div className="top-bar">
        <div className="top-bar-left">
          <span className="top-bar-item">
            <FiMail className="top-bar-icon" />
            shoppingzone980@gmail.com
          </span>
          <span className="top-bar-item">
            <FiPhone className="top-bar-icon" />
            9825390920
          </span>
        </div>
        <div className="top-bar-right">
          <span>Free shipping. Easy Exchange Available.</span>
          <span>200/- Advance Required For Confirmation</span>
        </div>
      </div>

      <header
        className="header-container"
        onMouseLeave={() => setShowDropdown(false)}
      >
        <Link to="/" className="header-logo-wrap">
          <img
            className="header-logo"
            src="https://cdn.cartpe.in/images/store_logo_sm/69906fd20664a.jpeg"
            alt="Shopping Zone"
          />
        </Link>

        <nav className="menu">
          <Link to="/" className="menu-link">HOME</Link>
          <Link to="/shop" className="menu-link">SHOP</Link>
          <div
            className="menu-category-trigger"
            onMouseEnter={() => setShowDropdown(true)}
          >
            <Link to="/category" className="menu-link">CATEGORY</Link>
          </div>
        </nav>

        <div className="header-icons">
          <FiPlusSquare onClick={() => navigate('/add-product')} title="Add Product" />
          <FiTruck onClick={() => navigate('/track-order')} title="Track Order" />
          <FiSearch onClick={() => navigate('/shop')} title="Search" />
          <FiUser onClick={() => navigate('/login')} title="Login" />
          <FiHeart onClick={() => navigate('/shop')} title="Wishlist" />
          <div className="cart-icon-wrap" onClick={onOpenCart} title="Cart">
            <FiShoppingBag />
            <span className="cart-badge">{cartCount}</span>
          </div>
        </div>

        {showDropdown && (
          <div className="category-dropdown">
            {CATEGORIES.map((cat) => (
              <div
                key={cat.name}
                className="dropdown-cat-item"
                onClick={() => {
                  setShowDropdown(false);
                  navigate(`/shop?category=${encodeURIComponent(cat.name)}`);
                }}
              >
                <img src={cat.image} alt={cat.name} />
                <span>{cat.name}</span>
              </div>
            ))}
          </div>
        )}
      </header>
    </div>
  );
};

export default Header;
