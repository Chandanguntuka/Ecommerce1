// routes/orders.js
const express = require('express');
const { authenticate } = require('./auth');
const { getCart, setCart, createOrder, getOrdersByUser } = require('../data/store');

const router = express.Router();

router.use(authenticate);

// ── POST /api/orders  (checkout) ─────────────
router.post('/', (req, res) => {
  const { shippingInfo } = req.body;
  const items = getCart(req.user.id);

  if (!items.length)
    return res.status(400).json({ message: 'Cart is empty.' });

  if (!shippingInfo || !shippingInfo.name || !shippingInfo.address)
    return res.status(400).json({ message: 'Shipping info (name, address) is required.' });

  const order = createOrder(req.user.id, items, shippingInfo);

  // Clear cart after order
  setCart(req.user.id, []);

  res.status(201).json({ message: 'Order placed!', order });
});

// ── GET /api/orders ───────────────────────────
router.get('/', (req, res) => {
  const orders = getOrdersByUser(req.user.id);
  res.json(orders);
});

// ── GET /api/orders/:id ───────────────────────
router.get('/:id', (req, res) => {
  const orders = getOrdersByUser(req.user.id);
  const order  = orders.find(o => o.id === req.params.id);
  if (!order) return res.status(404).json({ message: 'Order not found.' });
  res.json(order);
});

module.exports = router;
