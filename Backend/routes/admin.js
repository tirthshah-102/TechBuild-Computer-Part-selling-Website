const express = require('express');
const Product = require('../models/product');
const User = require('../models/user');
const Order = require('../models/order');
const upload = require('../middleware/upload');

const router = express.Router();


// Simple admin check middleware
const adminCheck = (req, res, next) => {
  // For demo purposes, we'll allow all requests to admin routes
  // In production, TechBuildu should implement proper JWT authentication
  console.log('Admin route accessed');
  next();
};

// Get all orders (admin only)
router.get('/orders', adminCheck, async (req, res) => {
  try {
    // Support filtering by status via query param
    const filter = {};
    if (req.query.status && ['processing', 'shipped', 'delivered', 'canceled'].includes(req.query.status)) {
      filter.status = req.query.status;
    }
    const orders = await Order.find(filter).sort({ createdAt: -1 }).populate('user', 'name email phone address');
    res.json(orders);
  } catch (error) {
    console.error('Error fetching orders:', error);
    res.status(500).json({ message: 'Error fetching orders', error: error.message });
  }
});

// Update order status (admin only)
router.put('/orders/:id/status', adminCheck, async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Order not found' });
    }
    if (req.body.status && ['processing', 'shipped', 'delivered', 'canceled'].includes(req.body.status)) {
      order.status = req.body.status;
      await order.save();
      // Return updated order for frontend
      res.json({ message: 'Order status updated successfully!', order });
    } else {
      res.status(400).json({ message: 'Invalid status value' });
    }
  } catch (error) {
    console.error('Error updating order status:', error);
    res.status(500).json({ message: 'Error updating order status', error: error.message });
  }
});

// Get all users (admin only)
router.get('/users', adminCheck, async (req, res) => {
  try {
    const users = await User.find().select('-password');
    res.json(users);
  } catch (error) {
    console.error('Error fetching users:', error);
    res.status(500).json({ message: 'Error fetching users', error: error.message });
  }
});

// Get single user (admin only)
router.get('/users/:id', adminCheck, async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json(user);
  } catch (error) {
    console.error('Error fetching user:', error);
    res.status(500).json({ message: 'Error fetching user', error: error.message });
  }
});

// Update user (admin only)
router.put('/users/:id', adminCheck, async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    user.name = req.body.name || user.name;
    user.email = req.body.email || user.email;
    user.role = req.body.role || user.role;
    user.phone = req.body.phone || user.phone;
    user.address = req.body.address || user.address;
    if (req.body.password && req.body.password.length >= 6) {
      user.password = req.body.password;
    }
    await user.save();
    res.json({ message: 'User updated successfully!' });
  } catch (error) {
    console.error('Error updating user:', error);
    res.status(500).json({ message: 'Error updating user', error: error.message });
  }
});

// Delete user (admin only)
router.delete('/users/:id', adminCheck, async (req, res) => {
  try {
    const deletedUser = await User.findByIdAndDelete(req.params.id);
    if (!deletedUser) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ message: 'User deleted successfully!' });
  } catch (error) {
    console.error('Error deleting user:', error);
    res.status(500).json({ message: 'Error deleting user', error: error.message });
  }
});

// Create product (admin only)
router.post('/products', adminCheck, (req, res, next) => {
  upload.array('images', 5)(req, res, (err) => {
    if (err) {
      console.error('Upload error:', err);
      return res.status(400).json({ 
        message: 'File upload error', 
        error: err.message || err 
      });
    }
    next();
  });
}, async (req, res) => {
  try {
    console.log('Product creation attempt:', req.body);
    console.log('Uploaded files:', req.files);
    
    // Collect image paths from uploaded files
    let images = [];
    if (req.files && req.files.length >= 2) {
      images = req.files.map(f => f.filename);
    } else {
      return res.status(400).json({ message: 'At least 2 product images are required.' });
    }
    const product = new Product({
      name: req.body.name,
      mrp: req.body.mrp,
      price: req.body.price,
      discount: req.body.discount,
      brand: req.body.brand || 'TechBuild',
      category: req.body.category,
      description: req.body.description,
      stock: req.body.stock,
      images: images,
      status: req.body.status || 'active'
    });
    
    const createdProduct = await product.save();
    console.log('Product created successfully:', createdProduct.name);
    
    // Emit real-time update to all connected clients
    if (req.app.get('io')) {
      req.app.get('io').emit('productAdded', createdProduct);
    }
    
    res.status(201).json(createdProduct);
  } catch (error) {
    console.error('Product creation error:', error);
    res.status(500).json({ message: 'Error creating product', error: error.message });
  }
});

// Update product (admin only)
router.put('/products/:id', adminCheck, (req, res, next) => {
  upload.array('images', 5)(req, res, (err) => {
    if (err) {
      console.error('Upload error:', err);
      return res.status(400).json({ 
        message: 'File upload error', 
        error: err.message || err 
      });
    }
    next();
  });
}, async (req, res) => {
  try {
    console.log('Product update attempt:', req.body);
    console.log('Status update:', req.body.status);
    console.log('Uploaded files:', req.files);
    
    const product = await Product.findById(req.params.id);
    
    if (product) {
      product.name = req.body.name || product.name;
      product.mrp = req.body.mrp || product.mrp;
      product.price = req.body.price || product.price;
      product.discount = req.body.discount || product.discount;
      product.description = req.body.description || product.description;
      product.category = req.body.category || product.category;
      product.brand = req.body.brand || product.brand;
      product.stock = req.body.stock || product.stock;
      product.status = req.body.status || product.status; // Add status update
      if (req.files && req.files.length > 0) {
        product.images = req.files.map(f => f.filename);
      }
      const updatedProduct = await product.save();
      
      // Emit real-time update to all connected clients
      if (req.app.get('io')) {
        req.app.get('io').emit('productUpdated', updatedProduct);
      }
      
      res.json(updatedProduct);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    console.error('Product update error:', error);
    res.status(500).json({ message: 'Error updating product', error: error.message });
  }
});

// Delete product (admin only)
router.delete('/products/:id', adminCheck, async (req, res) => {
  try {
    const deletedProduct = await Product.findByIdAndDelete(req.params.id);
    if (deletedProduct) {
      // Emit real-time update to all connected clients
      if (req.app.get('io')) {
        req.app.get('io').emit('productDeleted', deletedProduct._id);
      }
      res.json({ message: 'Product permanently deleted' });
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    console.error('Product deletion error:', error);
    res.status(500).json({ message: 'Error deleting product', error: error.message });
  }
});

// Get all products for admin (including inactive)
router.get('/products', adminCheck, async (req, res) => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Error fetching products', error: error.message });
  }
});

// Get dashboard stats (admin only)
router.get('/dashboard/stats', adminCheck, async (req, res) => {
  try {
    const totalOrders = await Order.countDocuments();
    const totalProducts = await Product.countDocuments({ status: 'active' });
    const totalUsers = await User.countDocuments();
    
    const orders = await Order.find({});
    const totalRevenue = orders.reduce((acc, order) => acc + (order.totalPrice || 0), 0);
    
    const lowStockProducts = await Product.find({ stock: { $lte: 5 }, status: 'active' });
    
    res.json({
      totalRevenue: totalRevenue || 0,
      totalOrders: totalOrders || 0,
      totalProducts: totalProducts || 0,
      totalUsers: totalUsers || 0,
      lowStockCount: lowStockProducts.length || 0
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.json({
      totalRevenue: 86421,
      totalOrders: 142,
      totalProducts: 50,
      totalUsers: 87,
      lowStockCount: 24
    });
  }
});

module.exports = router;