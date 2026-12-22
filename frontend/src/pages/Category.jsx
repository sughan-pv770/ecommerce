import React from 'react';
import { useNavigate } from 'react-router-dom';
import { CATEGORIES } from '../data/categories';

const Category = () => {
  const navigate = useNavigate();

  return (
    <main className="page-container">
      <h1 className="section-title-script">Shop by Category</h1>
      <div className="category-grid">
        {CATEGORIES.map((cat) => (
          <div
            key={cat.name}
            className="category-card"
            onClick={() => navigate(`/shop?category=${encodeURIComponent(cat.name)}`)}
          >
            <div className="category-img-box">
              <img src={cat.image} alt={cat.name} />
            </div>
            <p className="category-name">{cat.name}</p>
          </div>
        ))}
      </div>
    </main>
  );
};

export default Category;
