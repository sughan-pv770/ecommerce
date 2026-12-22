import React, { useEffect, useState } from 'react';
import { FiEdit2, FiTrash2, FiPlus } from 'react-icons/fi';
import { CATEGORIES } from '../data/categories';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const emptyForm = {
  name: '',
  category: CATEGORIES[0].name,
  price: '',
  mrp: '',
  image: '',
  sizes: '',
};

const AddProduct = () => {
  const [products, setProducts] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  const fetchProducts = () => {
    fetch(`${API_URL}/api/products`)
      .then((res) => res.json())
      .then((data) => setProducts(Array.isArray(data) ? data : []))
      .catch(() => setProducts([]));
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatusMsg('');
    const payload = {
      name: form.name,
      category: form.category,
      price: Number(form.price),
      mrp: Number(form.mrp),
      image: form.image,
      sizes: form.sizes
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    const url = editingId
      ? `${API_URL}/api/products/${editingId}`
      : `${API_URL}/api/products`;
    const method = editingId ? 'PUT' : 'POST';

    const res = await fetch(url, {
      method,
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    if (res.ok) {
      setForm(emptyForm);
      setEditingId(null);
      setStatusMsg(editingId ? 'Product updated!' : 'Product added!');
      fetchProducts();
    } else {
      setStatusMsg('Error saving product. Check all fields.');
    }
  };

  const handleEdit = (product) => {
    setEditingId(product._id || product.name);
    setForm({
      name: product.name,
      category: product.category,
      price: String(product.price),
      mrp: String(product.mrp),
      image: product.image,
      sizes: Array.isArray(product.sizes) ? product.sizes.join(', ') : '',
    });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleDelete = async (product) => {
    const id = product._id || product.name;
    const res = await fetch(`${API_URL}/api/products/${encodeURIComponent(id)}`, {
      method: 'DELETE',
    });
    if (res.ok) {
      setStatusMsg('Product deleted!');
      fetchProducts();
    }
  };

  return (
    <main className="page-container">
      <div className="crud-layout">
        <div className="crud-form-card">
          <h2>{editingId ? 'Edit Product' : 'Add New Product'}</h2>
          <form onSubmit={handleSubmit} className="crud-form">
            <label>
              Product Name
              <input
                type="text"
                placeholder="e.g. Hublot Big Bang"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </label>

            <label>
              Category
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>

            <div className="crud-row">
              <label>
                Selling Price (₹)
                <input
                  type="number"
                  placeholder="2999"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: e.target.value })}
                  required
                />
              </label>
              <label>
                MRP (₹)
                <input
                  type="number"
                  placeholder="6000"
                  value={form.mrp}
                  onChange={(e) => setForm({ ...form, mrp: e.target.value })}
                  required
                />
              </label>
            </div>

            <label>
              Image URL
              <input
                type="url"
                placeholder="https://..."
                value={form.image}
                onChange={(e) => setForm({ ...form, image: e.target.value })}
                required
              />
            </label>

            <label>
              Sizes (comma separated, optional)
              <input
                type="text"
                placeholder="41, 42, 43 or S, M, L"
                value={form.sizes}
                onChange={(e) => setForm({ ...form, sizes: e.target.value })}
              />
            </label>

            <div className="crud-actions">
              <button type="submit" className="btn-black" style={{ flex: 1 }}>
                <FiPlus style={{ marginRight: 6, verticalAlign: 'middle' }} />
                {editingId ? 'Update Product' : 'Add Product'}
              </button>
              {editingId && (
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => {
                    setEditingId(null);
                    setForm(emptyForm);
                  }}
                >
                  Cancel
                </button>
              )}
            </div>
            {statusMsg && <p className="crud-status">{statusMsg}</p>}
          </form>
        </div>

        <div className="crud-list-card">
          <h2>Manage Products ({products.length})</h2>
          <div className="crud-table">
            {products.map((p, idx) => (
              <div className="crud-item" key={p._id || `${p.name}-${idx}`}>
                <img src={p.image} alt={p.name} className="crud-item-img" />
                <div className="crud-item-info">
                  <strong>{p.name}</strong>
                  <span>
                    {p.category} • ₹{p.price} <del>₹{p.mrp}</del>
                  </span>
                </div>
                <div className="crud-item-btns">
                  <button onClick={() => handleEdit(p)} title="Edit">
                    <FiEdit2 />
                  </button>
                  <button
                    className="delete-btn"
                    onClick={() => handleDelete(p)}
                    title="Delete"
                  >
                    <FiTrash2 />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </main>
  );
};

export default AddProduct;
