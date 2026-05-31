// routes/cart.js
const express = require('express');
const { authenticate } = require('./auth');
const { getCart, setCart, getProductById } = require('../data/store');

const router = express.Router();

// All cart routes require login
router.use(authenticate);

// ── GET /api/cart ─────────────────────────────
router.get('/', (req, res) => {
  const items    = getCart(req.user.id);
  const enriched = items.map(item => {
    const product = getProductById(item.productId);
    return { ...item, product };
  });
  res.json(enriched);
});

// ── POST /api/cart  { productId, qty } ────────
router.post('/', (req, res) => {
  const { productId, qty = 1 } = req.body;

  if (!productId) return res.status(400).json({ message: 'productId is required.' });

  const product = getProductById(productId);
  if (!product)  return res.status(404).json({ message: 'Product not found.' });

  const items    = getCart(req.user.id);
  const existing = items.find(i => i.productId === productId);

  if (existing) {
    existing.qty = Math.min(existing.qty + qty, product.stock);
  } else {
    items.push({ productId, qty: Math.min(qty, product.stock) });
  }

  setCart(req.user.id, items);
  res.json({ message: 'Added to cart.', count: items.length });
});

// ── PUT /api/cart/:productId  { qty } ─────────
router.put('/:productId', (req, res) => {
  const { qty } = req.body;
  const items   = getCart(req.user.id);
  const item    = items.find(i => i.productId === req.params.productId);

  if (!item) return res.status(404).json({ message: 'Item not in cart.' });

  if (qty <= 0) {
    setCart(req.user.id, items.filter(i => i.productId !== req.params.productId));
  } else {
    item.qty = qty;
    setCart(req.user.id, items);
  }

  res.json({ message: 'Cart updated.' });
});

// ── DELETE /api/cart/:productId ───────────────
router.delete('/:productId', (req, res) => {
  const items = getCart(req.user.id).filter(i => i.productId !== req.params.productId);
  setCart(req.user.id, items);
  res.json({ message: 'Item removed.' });
});

// ── DELETE /api/cart ──────────────────────────
router.delete('/', (req, res) => {
  setCart(req.user.id, []);
  res.json({ message: 'Cart cleared.' });
});

module.exports = router;
