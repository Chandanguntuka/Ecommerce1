// routes/products.js
const express = require('express');
const { products, getProductById } = require('../data/store');

const router = express.Router();

// ── GET /api/products  (with search & category filter) ──
router.get('/', (req, res) => {
  let result = [...products];
  const { search, category, sort } = req.query;

  if (search) {
    const q = search.toLowerCase();
    result = result.filter(
      p => p.name.toLowerCase().includes(q) || p.description.toLowerCase().includes(q)
    );
  }

  if (category && category !== 'All') {
    result = result.filter(p => p.category === category);
  }

  if (sort === 'price_asc')  result.sort((a, b) => a.price - b.price);
  if (sort === 'price_desc') result.sort((a, b) => b.price - a.price);
  if (sort === 'rating')     result.sort((a, b) => b.rating - a.rating);

  res.json(result);
});

// ── GET /api/products/categories ──────────────
router.get('/categories', (req, res) => {
  const cats = ['All', ...new Set(products.map(p => p.category))];
  res.json(cats);
});

// ── GET /api/products/:id ─────────────────────
router.get('/:id', (req, res) => {
  const product = getProductById(req.params.id);
  if (!product) return res.status(404).json({ message: 'Product not found.' });
  res.json(product);
});

module.exports = router;
