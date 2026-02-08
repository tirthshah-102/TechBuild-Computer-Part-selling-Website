const express = require('express');
const Order = require('../models/order');
// Use consistent lowercase file name (case-sensitive friendly for Linux deploys)
const Product = require('../models/product');
const User = require('../models/user');
const { protect } = require('../middleware/auth');
const { sendOrderConfirmation } = require('../config/email');

const router = express.Router();

// Create new order
router.post('/', protect, async (req, res) => {
  try {
    const {
      orderItems,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      totalPrice
    } = req.body;
    
    if (orderItems && orderItems.length === 0) {
      return res.status(400).json({ message: 'No order items' });
    }
    
    // Update product stock quantities
    for (const item of orderItems) {
      const product = await Product.findById(item.product);
      if (product) {
        product.stock -= item.quantity;
        await product.save();
      }
    }
    
    const order = new Order({
      orderItems,
      user: req.user._id,
      shippingAddress,
      paymentMethod,
      itemsPrice,
      taxPrice,
      totalPrice,
      status: 'processing'
    });
    
    const createdOrder = await order.save();
    
    // Send order confirmation email (don't wait for it)
    sendOrderConfirmation(createdOrder, req.user.email).catch(err =>
      console.error('Failed to send order confirmation email:', err)
    );
    
    // Emit real-time event if socket.io is available
    try {
      const io = req.app.get('io');
      if (io) {
        io.emit('orderCreated', createdOrder);
      }
    } catch (_) {}
    res.status(201).json(createdOrder);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Shared handler to fetch current user's orders
const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id })
      .sort({ createdAt: -1 })
      .populate({ path: 'orderItems.product', model: 'Product' });
    return res.json(orders);
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
};

// Correct endpoint
router.get('/my', protect, getMyOrders);
// Backwards compatibility for previous typo path
router.get('/mTechBuildrders', protect, getMyOrders);

// Get order by ID with manual ObjectId format validation to avoid route pattern errors
router.get('/:id', protect, async (req, res) => {
  try {
    const { id } = req.params;
    if (!/^[0-9a-fA-F]{24}$/.test(id)) {
      return res.status(400).json({ message: 'Invalid order id format' });
    }
    const order = await Order.findById(id).populate('user', 'name email');
    
    if (order) {
      // Check if the user owns the order or is an admin
      if (order.user._id.toString() !== req.user._id.toString() && req.user.role !== 'admin') {
        return res.status(401).json({ message: 'Not authorized' });
      }
      // Return the order
      return res.json(order);
    } else {
      return res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    return res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update order to paid
router.put('/:id/pay', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (order) {
      order.isPaid = true;
      order.paidAt = Date.now();
      
      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update order to delivered
router.put('/:id/deliver', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    
    if (order) {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
      
      const updatedOrder = await order.save();
      res.json(updatedOrder);
    } else {
      res.status(404).json({ message: 'Order not found' });
    }
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Update order status (admin)
router.put('/:id/status', protect, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const { status } = req.body;
    if (!status || !['processing', 'shipped', 'delivered', 'canceled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }
    order.status = status;
    if (Array.isArray(order.orderItems)) {
      order.orderItems.forEach(item => {
        item.status = status;
      });
    }
    if (status === 'delivered') {
      order.isDelivered = true;
      order.deliveredAt = Date.now();
    }
    const updated = await order.save();
    res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Error updating order status' });
  }
});

module.exports = router;