const mongoose = require('mongoose');
const Order = require('../models/order');

async function syncOrderItemStatus() {
  await mongoose.connect('mongodb://localhost:27017/techbuild'); // Update with TechBuildur DB connection string
  const orders = await Order.find();
  for (const order of orders) {
    if (Array.isArray(order.orderItems)) {
      order.orderItems.forEach(item => {
        item.status = order.status || 'pending';
      });
      await order.save();
      console.log(`Updated order ${order._id}`);
    }
  }
  mongoose.disconnect();
  console.log('Sync complete.');
}

syncOrderItemStatus();