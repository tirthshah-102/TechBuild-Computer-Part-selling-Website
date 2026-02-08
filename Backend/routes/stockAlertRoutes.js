const express = require('express');
const StockAlert = require('../models/stockAlert');
const Product = require('../models/product');
const { protect } = require('../middleware/auth');

const router = express.Router();

// Create stock alert
router.post('/', protect, async (req, res) => {
  try {
    const { productId } = req.body;

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: 'Product not found' });
    }

    // Check if already subscribed
    const existingAlert = await StockAlert.findOne({
      user: req.user._id,
      product: productId
    });

    if (existingAlert) {
      return res.status(400).json({ message: 'Already subscribed to stock alerts' });
    }

    const alert = await StockAlert.create({
      user: req.user._id,
      product: productId,
      email: req.user.email
    });

    res.status(201).json({ 
      message: 'Stock alert created! We\'ll notify you when this item is back in stock.',
      alert 
    });

  } catch (error) {
    console.error('Stock alert error:', error);
    res.status(500).json({ message: 'Error creating stock alert' });
  }
});

// Get user's stock alerts
router.get('/my-alerts', protect, async (req, res) => {
  try {
    const alerts = await StockAlert.find({ 
      user: req.user._id,
      notified: false 
    }).populate('product');

    res.json(alerts);
  } catch (error) {
    res.status(500).json({ message: 'Error fetching alerts' });
  }
});

// Delete stock alert
router.delete('/:productId', protect, async (req, res) => {
  try {
    await StockAlert.deleteOne({
      user: req.user._id,
      product: req.params.productId
    });

    res.json({ message: 'Stock alert removed' });
  } catch (error) {
    res.status(500).json({ message: 'Error removing alert' });
  }
});

module.exports = router;
