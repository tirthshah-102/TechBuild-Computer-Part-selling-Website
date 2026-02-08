// Backend/routes/productRoutes.js

const express = require('express');
const Product = require('../models/product');

const router = express.Router();

// Serve static files from the "uploads" directory
router.use('/uploads', express.static('uploads'));

// Get all products (for website)
router.get('/', async (req, res) => {
  try {
    const pageSize = 12;
    const page = Number(req.query.page) || 1;
  const category = req.query.category;
  const categories = req.query.categories;
    const search = req.query.search;
    const minPrice = Number(req.query.minPrice);
    const maxPrice = Number(req.query.maxPrice);


    let filter = { status: 'active' }; // Only show active products
    if (categories) {
      // Support multiple categories (comma-separated)
      const categoryList = categories.split(',').map(c => c.trim());
      filter.category = { $in: categoryList };
    } else if (category && category !== 'all') {
      filter.category = category;
    }

    if (search) {
      filter.$text = { $search: search };
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = minPrice;
      if (maxPrice) filter.price.$lte = maxPrice;
    }

    const count = await Product.countDocuments(filter);

    let sort = {};
    switch (req.query.sort) {
      case 'priceLowHigh':
        sort = { price: 1 };
        break;
      case 'priceHighLow':
        sort = { price: -1 };
        break;
      case 'nameAZ':
        sort = { name: 1 };
        break;
      case 'newest':
        sort = { createdAt: -1 };
        break;
      default:
        sort = { createdAt: -1 };
    }

    let products = await Product.find(filter)
      .limit(pageSize)
      .skip(pageSize * (page - 1))
      .sort(sort);
    // Convert specifications Map to plain object for each product
    products = products.map(p => {
      const obj = p.toObject();
      if (obj.specifications && typeof obj.specifications === 'object' && typeof obj.specifications.entries === 'function') {
        obj.specifications = Object.fromEntries(obj.specifications.entries());
      }
      return obj;
    });
    res.json({
      products,
      page,
      pages: Math.ceil(count / pageSize),
      total: count
    });
  } catch (error) {
    console.error('Error fetching products:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get single product
router.get('/:id', async (req, res) => {
  try {
    const product = await Product.findOne({ _id: req.params.id });
    if (product) {
      let obj = product.toObject();
      if (obj.specifications && typeof obj.specifications === 'object' && typeof obj.specifications.entries === 'function') {
        obj.specifications = Object.fromEntries(obj.specifications.entries());
      }
      res.json(obj);
    } else {
      res.status(404).json({ message: 'Product not found' });
    }
  } catch (error) {
    console.error('Error fetching product:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get products by category
router.get('/category/:category', async (req, res) => {
  try {
    const products = await Product.find({ category: req.params.category, status: 'active' }).sort({ createdAt: -1 });
    
    res.json(products);
  } catch (error) {
    console.error('Error fetching products by category:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Get featured products
router.get('/featured/products', async (req, res) => {
  try {
    const products = await Product.find({ featured: true, status: 'active' }).limit(8).sort({ createdAt: -1 });
    
    res.json(products);
  } catch (error) {
    console.error('Error fetching featured products:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Search products
router.get('/search/:keyword', async (req, res) => {
  try {
    const products = await Product.find({ $text: { $search: req.params.keyword }, status: 'active' }).sort({ createdAt: -1 });
    
    res.json(products);
  } catch (error) {
    console.error('Error searching products:', error);
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

// Keep the debug route as-is for testing
router.get('/all/debug', async (req, res) => {
  try {
    const products = await Product.find({}).sort({ createdAt: -1 });
    res.json(products);
  } catch (error) {
    res.status(500).json({ message: 'Server error', error: error.message });
  }
});

module.exports = router;