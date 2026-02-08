// PUT /api/orders/:id/status
const updateOrderStatus = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });
    const { status } = req.body;
    if (!status || !['processing', 'shipped', 'delivered', 'canceled'].includes(status)) {
      return res.status(400).json({ message: 'Invalid status value' });
    }
    order.status = status;
    // Update all product statuses in orderItems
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
};
// controllers/orderController.js
const Order = require('../models/order');

// POST /api/orders
const placeOrder = async (req, res) => {
  try {
  const orderData = { ...req.body };
  if (!orderData.status) orderData.status = 'processing';
  const newOrder = new Order(orderData);
    const saved = await newOrder.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(400).json({ message: 'Failed to place order', error: err.message });
  }
};

// GET /api/orders (admin)
const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().populate('user', 'name email');
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: 'Error fetching orders' });
  }
};

// GET /api/orders/:id
const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate('user', 'name email');
    if (!order) return res.status(404).json({ message: 'Order not found' });

    res.json(order);
  } catch (err) {
    res.status(500).json({ message: 'Error getting order' });
  }
};

// PUT /api/orders/:id/deliver
const markAsDelivered = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: 'Order not found' });

  order.isDelivered = true;
  order.deliveredAt = Date.now();
  order.status = 'delivered';

  const updated = await order.save();
  res.json(updated);
  } catch (err) {
    res.status(500).json({ message: 'Error updating order status' });
  }
};

module.exports = {
  placeOrder,
  getAllOrders,
  getOrderById,
  markAsDelivered
};
