const express = require('express');
const cors = require('cors');

const mongoose = require('mongoose');
const dns = require('dns');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
require('dotenv').config();

dns.setServers(['8.8.8.8', '1.1.1.1']);

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;
const JWT_SECRET = process.env.JWT_SECRET || 'shoppingzone_secret_key';

app.use(cors());
app.use(express.json());

const productSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    category: { type: String, required: true },
    price: { type: Number, required: true },
    mrp: { type: Number, required: true },
    image: { type: String, required: true },
    sizes: [{ type: String }],
    featured: { type: Boolean, default: true },
  },
  { timestamps: true }
);

const Product = mongoose.model('Product', productSchema);

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    email: { type: String, required: true, unique: true, lowercase: true },
    mobile: { type: String, required: true },
    password: { type: String, required: true },
  },
  { timestamps: true }
);

const User = mongoose.model('User', userSchema);

const orderSchema = new mongoose.Schema(
  {
    orderId: { type: String, required: true, unique: true },
    items: [
      {
        name: String,
        price: Number,
        qty: Number,
        image: String,
      },
    ],
    total: { type: Number, required: true },
    address: {
      name: String,
      phone: String,
      street: String,
      city: String,
      pincode: String,
    },
    status: {
      type: String,
      enum: ['Order Placed', 'Packed', 'Shipped', 'Out for Delivery', 'Delivered'],
      default: 'Order Placed',
    },
  },
  { timestamps: true }
);

const Order = mongoose.model('Order', orderSchema);
const memoryUsers = [];
const memoryOrders = [];

const seedProducts = [
  {
    name: 'Classic Black Leather Wallet',
    category: 'Wallet',
    price: 799,
    mrp: 1599,
    image: 'https://cdn.cartpe.in/images/category_image_sm/6a2bd28384d08.png',
    sizes: [],
    featured: true,
  },
  {
    name: 'Nikkee Airforce 1 Travis Sc',
    category: 'Shoe',
    price: 3500,
    mrp: 7000,
    image: 'https://cdn.cartpe.in/images/category_image_sm/6a2bb5e1c16b3.png',
    sizes: ['41', '42', '43', '44', '45'],
    featured: true,
  },
  {
    name: 'Hublot Big Bang Automatic',
    category: 'Watch',
    price: 2999,
    mrp: 6000,
    image: 'https://cdn.cartpe.in/images/category_image_sm/6a2bd9f92b575.png',
    sizes: [],
    featured: true,
  },
  {
    name: 'Fosil Gilmore Rose-Gold Watch',
    category: 'Watch',
    price: 1699,
    mrp: 10999,
    image: 'https://cdn.cartpe.in/images/category_image_sm/6a2bd9f92b575.png',
    sizes: [],
    featured: true,
  },
  {
    name: 'Slim Fit Formal Trousers',
    category: 'Formals',
    price: 1499,
    mrp: 2999,
    image: 'https://cdn.cartpe.in/images/category_image_sm/6a2bd5a91364a.png',
    sizes: ['30', '32', '34', '36'],
    featured: true,
  },
  {
    name: 'Premium Crewneck Sweatshirt',
    category: 'Sweatshirts',
    price: 1299,
    mrp: 2499,
    image: 'https://cdn.cartpe.in/images/category_image_sm/6a2ba1e99ae2f.png',
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true,
  },
  {
    name: 'Aviator Polarized Sunglasses',
    category: 'Sunglasses',
    price: 899,
    mrp: 1999,
    image: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?w=500&q=80',
    sizes: [],
    featured: true,
  },
  {
    name: 'Matte Black Wayfarer Shades',
    category: 'Sunglasses',
    price: 999,
    mrp: 2299,
    image: 'https://images.unsplash.com/photo-1572635196237-14b3f281503f?w=500&q=80',
    sizes: [],
    featured: true,
  },
  {
    name: 'Oversized Essential Hoodie',
    category: 'Hoodies',
    price: 1599,
    mrp: 3299,
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&q=80',
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true,
  },
  {
    name: 'Tactical Olive Cargo Pants',
    category: 'Cargos',
    price: 1799,
    mrp: 3499,
    image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=500&q=80',
    sizes: ['30', '32', '34', '36'],
    featured: true,
  },
  {
    name: 'Urban Runner White Sneakers',
    category: 'Shoe',
    price: 2799,
    mrp: 5499,
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=500&q=80',
    sizes: ['41', '42', '43', '44'],
    featured: true,
  },
  {
    name: 'Minimalist Tan Bifold Wallet',
    category: 'Wallet',
    price: 699,
    mrp: 1499,
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=500&q=80',
    sizes: [],
    featured: true,
  },
  {
    name: 'RFID Protected Carbon Wallet',
    category: 'Wallet',
    price: 899,
    mrp: 1799,
    image: 'https://images.unsplash.com/photo-1606503825008-909a67e63c3d?w=500&q=80',
    sizes: [],
    featured: true,
  },
  {
    name: 'Casio G-Shock M-1010 White',
    category: 'Watch',
    price: 1600,
    mrp: 3200,
    image: 'https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=500&q=80',
    sizes: [],
    featured: true,
  },
  {
    name: 'Casio G-Shock M-1009 Stealth',
    category: 'Watch',
    price: 1600,
    mrp: 3200,
    image: 'https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=500&q=80',
    sizes: [],
    featured: true,
  },
  {
    name: 'Chronograph Steel Watch',
    category: 'Watch',
    price: 3499,
    mrp: 6999,
    image: 'https://images.unsplash.com/photo-1547996160-81dfa63595aa?w=500&q=80',
    sizes: [],
    featured: true,
  },
  {
    name: 'Air Max Street Sneakers',
    category: 'Shoe',
    price: 3199,
    mrp: 6499,
    image: 'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?w=500&q=80',
    sizes: ['40', '41', '42', '43', '44'],
    featured: true,
  },
  {
    name: 'Classic Canvas Low-Tops',
    category: 'Shoe',
    price: 1899,
    mrp: 3599,
    image: 'https://images.unsplash.com/photo-1525966222134-fcfa99b8ae77?w=500&q=80',
    sizes: ['40', '41', '42', '43'],
    featured: true,
  },
  {
    name: 'Charcoal Formal Blazer',
    category: 'Formals',
    price: 3999,
    mrp: 7999,
    image: 'https://images.unsplash.com/photo-1507679799987-c73779587ccf?w=500&q=80',
    sizes: ['38', '40', '42', '44'],
    featured: true,
  },
  {
    name: 'Crisp White Formal Shirt',
    category: 'Formals',
    price: 1199,
    mrp: 2399,
    image: 'https://images.unsplash.com/photo-1620012253295-c15cc3e65df4?w=500&q=80',
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true,
  },
  {
    name: 'Navy Pleated Dress Pants',
    category: 'Formals',
    price: 1599,
    mrp: 2999,
    image: 'https://images.unsplash.com/photo-1473966968600-fa801b869a1a?w=500&q=80',
    sizes: ['30', '32', '34', '36'],
    featured: true,
  },
  {
    name: 'Fleece Pullover Sweatshirt',
    category: 'Sweatshirts',
    price: 1399,
    mrp: 2799,
    image: 'https://images.unsplash.com/photo-1578587018452-892bacefd3f2?w=500&q=80',
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true,
  },
  {
    name: 'Vintage Wash Sweatshirt',
    category: 'Sweatshirts',
    price: 1499,
    mrp: 2999,
    image: 'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?w=500&q=80',
    sizes: ['M', 'L', 'XL'],
    featured: true,
  },
  {
    name: 'Jet Black Zip Hoodie',
    category: 'Hoodies',
    price: 1699,
    mrp: 3399,
    image: 'https://images.unsplash.com/photo-1509942774463-acf339cf87d5?w=500&q=80',
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true,
  },
  {
    name: 'Sandstone Heavyweight Hoodie',
    category: 'Hoodies',
    price: 1899,
    mrp: 3699,
    image: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?w=500&q=80',
    sizes: ['S', 'M', 'L', 'XL'],
    featured: true,
  },
  {
    name: 'Retro Round Sunglasses',
    category: 'Sunglasses',
    price: 799,
    mrp: 1699,
    image: 'https://images.unsplash.com/photo-1508296695146-257a814070b4?w=500&q=80',
    sizes: [],
    featured: true,
  },
  {
    name: 'Black Ripstop Cargo Joggers',
    category: 'Cargos',
    price: 1699,
    mrp: 3299,
    image: 'https://images.unsplash.com/photo-1517438476312-10d79c077509?w=500&q=80',
    sizes: ['30', '32', '34', '36'],
    featured: true,
  },
  {
    name: 'Khaki Utility Cargo Pants',
    category: 'Cargos',
    price: 1899,
    mrp: 3699,
    image: 'https://images.unsplash.com/photo-1624378439575-d8705ad7ae80?w=500&q=80',
    sizes: ['30', '32', '34', '36'],
    featured: true,
  },
];

async function initDB() {
  if (!MONGO_URI) {
    console.warn('MONGO_URI is not set. Using in-memory fallback products.');
    return;
  }
  try {
    await mongoose.connect(MONGO_URI);
    console.log('Connected to MongoDB');
    const existing = await Product.find({}, 'name');
    const existingNames = new Set(existing.map((p) => p.name));
    const missing = seedProducts.filter((p) => !existingNames.has(p.name));
    if (missing.length > 0) {
      await Product.insertMany(missing);
      console.log(`Seeded ${missing.length} products to MongoDB`);
    }
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
}

initDB();

app.get('/health', (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? 'connected' : 'disconnected';
  res.status(200).json({ status: 'healthy', database: dbStatus });
});

app.get('/api/products', async (req, res) => {
  try {
    const { search = '', category = '', size = '', minPrice = 0, maxPrice = 20000, sort = 'featured' } = req.query;
    const minP = Number(minPrice) || 0;
    const maxP = Number(maxPrice) || 20000;

    if (mongoose.connection.readyState === 1) {
      const filter = {
        price: { $gte: minP, $lte: maxP },
      };
      if (search) {
        filter.name = { $regex: search, $options: 'i' };
      }
      if (category) {
        const cats = category.split(',').map((c) => c.trim()).filter(Boolean);
        if (cats.length > 0) filter.category = { $in: cats };
      }
      if (size) {
        filter.sizes = size;
      }

      let sortObj = { createdAt: -1 };
      if (sort === 'price-asc') sortObj = { price: 1 };
      else if (sort === 'price-desc') sortObj = { price: -1 };

      const products = await Product.find(filter).sort(sortObj);
      return res.json(products);
    }

    // Fallback if MongoDB is not connected
    let filtered = seedProducts.filter((p) => p.price >= minP && p.price <= maxP);
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter((p) => p.name.toLowerCase().includes(q));
    }
    if (category) {
      const cats = category.split(',').map((c) => c.trim().toLowerCase()).filter(Boolean);
      if (cats.length > 0) {
        filtered = filtered.filter((p) => cats.includes(p.category.toLowerCase()));
      }
    }
    if (size) {
      filtered = filtered.filter((p) => p.sizes.includes(size));
    }
    if (sort === 'price-asc') filtered.sort((a, b) => a.price - b.price);
    else if (sort === 'price-desc') filtered.sort((a, b) => b.price - a.price);

    res.json(filtered);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch products' });
  }
});

app.get('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (mongoose.connection.readyState === 1) {
      const product = await Product.findById(id);
      if (!product) return res.status(404).json({ error: 'Product not found' });
      return res.json(product);
    }
    const product = seedProducts.find((p) => p._id === id || p.name === id);
    if (!product) return res.status(404).json({ error: 'Product not found' });
    res.json(product);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch product' });
  }
});

app.post('/api/products', async (req, res) => {
  try {
    const { name, category, price, mrp, image, sizes } = req.body;
    if (!name || !category || price == null || mrp == null || !image) {
      return res.status(400).json({ error: 'All required fields must be provided' });
    }
    const parsedSizes = Array.isArray(sizes)
      ? sizes
      : typeof sizes === 'string'
      ? sizes.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    if (mongoose.connection.readyState === 1) {
      const product = await Product.create({
        name,
        category,
        price: Number(price),
        mrp: Number(mrp),
        image,
        sizes: parsedSizes,
      });
      return res.status(201).json(product);
    }

    const newProduct = {
      _id: String(Date.now()),
      name,
      category,
      price: Number(price),
      mrp: Number(mrp),
      image,
      sizes: parsedSizes,
      featured: true,
    };
    seedProducts.unshift(newProduct);
    res.status(201).json(newProduct);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create product' });
  }
});

app.put('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const { name, category, price, mrp, image, sizes } = req.body;
    const parsedSizes = Array.isArray(sizes)
      ? sizes
      : typeof sizes === 'string'
      ? sizes.split(',').map((s) => s.trim()).filter(Boolean)
      : [];

    if (mongoose.connection.readyState === 1) {
      const updated = await Product.findByIdAndUpdate(
        id,
        {
          name,
          category,
          price: Number(price),
          mrp: Number(mrp),
          image,
          sizes: parsedSizes,
        },
        { new: true }
      );
      if (!updated) return res.status(404).json({ error: 'Product not found' });
      return res.json(updated);
    }

    const idx = seedProducts.findIndex((p) => p._id === id || p.name === id);
    if (idx === -1) return res.status(404).json({ error: 'Product not found' });
    seedProducts[idx] = {
      ...seedProducts[idx],
      name,
      category,
      price: Number(price),
      mrp: Number(mrp),
      image,
      sizes: parsedSizes,
    };
    res.json(seedProducts[idx]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update product' });
  }
});

app.delete('/api/products/:id', async (req, res) => {
  try {
    const { id } = req.params;
    if (mongoose.connection.readyState === 1) {
      const deleted = await Product.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ error: 'Product not found' });
      return res.json({ message: 'Product deleted' });
    }

    const idx = seedProducts.findIndex((p) => p._id === id || p.name === id);
    if (idx === -1) return res.status(404).json({ error: 'Product not found' });
    seedProducts.splice(idx, 1);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete product' });
  }
});

// Auth: Register
app.post('/api/auth/register', async (req, res) => {
  try {
    const { name, email, mobile, password } = req.body;
    if (!name || !email || !mobile || !password) {
      return res.status(400).json({ error: 'All fields are required' });
    }
    const hashedPassword = await bcrypt.hash(password, 10);

    if (mongoose.connection.readyState === 1) {
      const existing = await User.findOne({ email: email.toLowerCase() });
      if (existing) {
        return res.status(400).json({ error: 'Email is already registered' });
      }
      const user = await User.create({
        name,
        email: email.toLowerCase(),
        mobile,
        password: hashedPassword,
      });
      const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
        expiresIn: '7d',
      });
      return res.status(201).json({
        token,
        user: { id: user._id, name: user.name, email: user.email, mobile: user.mobile },
      });
    }

    if (memoryUsers.find((u) => u.email === email.toLowerCase())) {
      return res.status(400).json({ error: 'Email is already registered' });
    }
    const user = {
      id: String(Date.now()),
      name,
      email: email.toLowerCase(),
      mobile,
      password: hashedPassword,
    };
    memoryUsers.push(user);
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: '7d',
    });
    res.status(201).json({
      token,
      user: { id: user.id, name: user.name, email: user.email, mobile: user.mobile },
    });
  } catch (err) {
    res.status(500).json({ error: 'Registration failed' });
  }
});

// Auth: Login
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    if (mongoose.connection.readyState === 1) {
      const user = await User.findOne({ email: email.toLowerCase() });
      if (!user) return res.status(401).json({ error: 'Invalid email or password' });
      const match = await bcrypt.compare(password, user.password);
      if (!match) return res.status(401).json({ error: 'Invalid email or password' });
      const token = jwt.sign({ id: user._id, email: user.email }, JWT_SECRET, {
        expiresIn: '7d',
      });
      return res.json({
        token,
        user: { id: user._id, name: user.name, email: user.email, mobile: user.mobile },
      });
    }

    const user = memoryUsers.find((u) => u.email === email.toLowerCase());
    if (!user) return res.status(401).json({ error: 'Invalid email or password' });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid email or password' });
    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET, {
      expiresIn: '7d',
    });
    res.json({
      token,
      user: { id: user.id, name: user.name, email: user.email, mobile: user.mobile },
    });
  } catch (err) {
    res.status(500).json({ error: 'Login failed' });
  }
});

// Orders: Place Order
app.post('/api/orders', async (req, res) => {
  try {
    const { items, total, address } = req.body;
    if (!items || !items.length || !address?.name) {
      return res.status(400).json({ error: 'Invalid order details' });
    }
    const orderId = 'SZ' + Math.floor(100000 + Math.random() * 900000);

    if (mongoose.connection.readyState === 1) {
      const order = await Order.create({ orderId, items, total, address });
      return res.status(201).json(order);
    }

    const order = {
      orderId,
      items,
      total,
      address,
      status: 'Order Placed',
      createdAt: new Date().toISOString(),
    };
    memoryOrders.push(order);
    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ error: 'Failed to place order' });
  }
});

// Orders: Track Order by ID
app.get('/api/orders/:orderId', async (req, res) => {
  try {
    const { orderId } = req.params;
    if (mongoose.connection.readyState === 1) {
      const order = await Order.findOne({ orderId: orderId.toUpperCase() });
      if (!order) return res.status(404).json({ error: 'Order not found' });
      return res.json(order);
    }
    const order = memoryOrders.find((o) => o.orderId === orderId.toUpperCase());
    if (!order) return res.status(404).json({ error: 'Order not found' });
    res.json(order);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch order' });
  }
});

app.listen(PORT, '0.0.0.0', () => {
  console.log(`Server running on port ${PORT}`);
});
