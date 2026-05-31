// ─────────────────────────────────────────────
//  IN-MEMORY DATA STORE  (replaces a database)
// ─────────────────────────────────────────────

const { v4: uuidv4 } = require('uuid');

// ── Products ──────────────────────────────────
const products = [
  {
    id: '1',
    name: 'Wireless Noise-Cancelling Headphones',
    price: 299.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=400',
    description: 'Premium sound quality with 30-hour battery life and active noise cancellation.',
    stock: 15,
    rating: 4.8,
    reviews: 124
  },
  {
    id: '2',
    name: 'Mechanical Keyboard RGB',
    price: 149.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1587829741301-dc798b83add3?w=400',
    description: 'Tactile switches with customizable RGB backlighting and USB-C connection.',
    stock: 30,
    rating: 4.6,
    reviews: 89
  },
  {
    id: '3',
    name: 'Minimalist Leather Wallet',
    price: 49.99,
    category: 'Accessories',
    image: 'https://images.unsplash.com/photo-1627123424574-724758594e93?w=400',
    description: 'Slim genuine leather wallet with RFID blocking and 6-card slots.',
    stock: 50,
    rating: 4.5,
    reviews: 212
  },
  {
    id: '4',
    name: 'Stainless Steel Water Bottle',
    price: 34.99,
    category: 'Lifestyle',
    image: 'https://images.unsplash.com/photo-1602143407151-7111542de6e8?w=400',
    description: 'Double-wall insulated, keeps drinks cold 24h or hot 12h. 750ml.',
    stock: 75,
    rating: 4.7,
    reviews: 340
  },
  {
    id: '5',
    name: 'Portable Bluetooth Speaker',
    price: 89.99,
    category: 'Electronics',
    image: 'https://images.unsplash.com/photo-1608043152269-423dbba4e7e1?w=400',
    description: '360° sound, IPX7 waterproof, 20-hour playtime, built-in microphone.',
    stock: 20,
    rating: 4.4,
    reviews: 67
  },
  {
    id: '6',
    name: 'Running Shoes Pro',
    price: 129.99,
    category: 'Sports',
    image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=400',
    description: 'Lightweight mesh upper with responsive foam cushioning for all-day comfort.',
    stock: 40,
    rating: 4.9,
    reviews: 455
  },
  {
    id: '7',
    name: 'Ceramic Coffee Mug Set',
    price: 29.99,
    category: 'Lifestyle',
    image: 'https://images.unsplash.com/photo-1514228742587-6b1558fcca3d?w=400',
    description: 'Set of 4 hand-crafted ceramic mugs, microwave & dishwasher safe.',
    stock: 60,
    rating: 4.3,
    reviews: 98
  },
  {
    id: '8',
    name: 'Yoga Mat Premium',
    price: 59.99,
    category: 'Sports',
    image: 'https://images.unsplash.com/photo-1601925260368-ae2f83cf8b7f?w=400',
    description: 'Non-slip 6mm thick eco-friendly TPE mat with alignment lines.',
    stock: 35,
    rating: 4.6,
    reviews: 176
  }
];

// ── Users (in-memory) ─────────────────────────
const users = [];

// ── Carts: { userId -> [ { productId, qty } ] } ─
const carts = {};

// ── Orders ────────────────────────────────────
const orders = [];

// ── Helpers ───────────────────────────────────
function getProductById(id) {
  return products.find(p => p.id === id) || null;
}

function getUserById(id) {
  return users.find(u => u.id === id) || null;
}

function getUserByEmail(email) {
  return users.find(u => u.email === email) || null;
}

function getCart(userId) {
  return carts[userId] || [];
}

function setCart(userId, items) {
  carts[userId] = items;
}

function createOrder(userId, items, shippingInfo) {
  const orderItems = items.map(item => {
    const product = getProductById(item.productId);
    return {
      productId: item.productId,
      name: product ? product.name : 'Unknown',
      price: product ? product.price : 0,
      qty: item.qty,
      image: product ? product.image : ''
    };
  });

  const total = orderItems.reduce((sum, i) => sum + i.price * i.qty, 0);

  const order = {
    id: uuidv4(),
    userId,
    items: orderItems,
    total: parseFloat(total.toFixed(2)),
    shippingInfo,
    status: 'Processing',
    createdAt: new Date().toISOString()
  };

  orders.push(order);
  return order;
}

function getOrdersByUser(userId) {
  return orders.filter(o => o.userId === userId);
}

module.exports = {
  products,
  users,
  getProductById,
  getUserById,
  getUserByEmail,
  getCart,
  setCart,
  createOrder,
  getOrdersByUser
};
