document.addEventListener("DOMContentLoaded", () => {
  // Set username
  const usernameElement = document.querySelector(".username");
  let displayName = "User";
  try {
    const storedUser = JSON.parse(localStorage.getItem("techbuildUser"));
    if (storedUser && storedUser.name) {
      displayName = storedUser.name;
    }
  } catch (e) {}
  usernameElement.textContent = displayName;

  // Load user stats
  loadUserStats();
  
  // Load recent activity
  loadRecentActivity();

  // Set up real-time updates with Socket.IO
  setupRealTimeUpdates();

  // Logout button logic
  const logoutBtn = document.getElementById('logoutBtn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', function(e) {
      e.preventDefault();
      if (confirm('Are TechBuildu sure TechBuildu want to sign out?')) {
        localStorage.removeItem('techbuildUser');
        localStorage.removeItem('techbuildToken');
        window.location.href = 'login.html';
      }
    });
  }
});

function setupRealTimeUpdates() {
  // Initialize Socket.IO connection
  const socket = io();
  
  // Listen for order events and refresh stats
  socket.on('orderCreated', (order) => {
    console.log('New order created:', order);
    // Refresh stats when a new order is created
    loadUserStats();
    loadRecentActivity();
  });
  
  socket.on('orderUpdated', (order) => {
    console.log('Order updated:', order);
    // Refresh stats when an order status changes
    loadUserStats();
    loadRecentActivity();
  });
  
  // Handle connection events
  socket.on('connect', () => {
    console.log('Dashboard connected to real-time updates');
  });
  
  socket.on('disconnect', () => {
    console.log('Dashboard disconnected from real-time updates');
  });
}

function loadUserStats() {
  // Fetch real user statistics from the backend
  const totalOrdersElement = document.getElementById('totalOrders');
  const pendingOrdersElement = document.getElementById('pendingOrders');
  
  // Show loading state
  if (totalOrdersElement) totalOrdersElement.textContent = '...';
  if (pendingOrdersElement) pendingOrdersElement.textContent = '...';
  
  // Get auth token
  const token = localStorage.getItem('techbuildToken');
  if (!token) {
    console.error('No auth token found');
    if (totalOrdersElement) totalOrdersElement.textContent = '0';
    if (pendingOrdersElement) pendingOrdersElement.textContent = '0';
    return;
  }
  
  // Fetch user's orders from the backend
  fetch('http://localhost:5000/api/orders/my', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  })
  .then(response => {
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  })
  .then(orders => {
    // Calculate total orders
    const totalOrders = orders.length;
    
    // Calculate pending orders (orders with status 'pending' or 'processing')
    const pendingOrders = orders.filter(order => 
      order.status === 'pending' || order.status === 'processing'
    ).length;
    
    // Update the UI with real data
    if (totalOrdersElement) totalOrdersElement.textContent = totalOrders.toString();
    if (pendingOrdersElement) pendingOrdersElement.textContent = pendingOrders.toString();
    
    console.log(`Dashboard stats updated: ${totalOrders} total orders, ${pendingOrders} pending orders`);
  })
  .catch(error => {
    console.error('Error loading user stats:', error);
    // Show error state or fallback to 0
    if (totalOrdersElement) totalOrdersElement.textContent = '0';
    if (pendingOrdersElement) pendingOrdersElement.textContent = '0';
  });
}

function loadRecentActivity() {
  // Get auth token
  const token = localStorage.getItem('techbuildToken');
  if (!token) {
    console.error('No auth token found for recent activity');
    return;
  }
  
  // Fetch user's orders to generate recent activity
  fetch('http://localhost:5000/api/orders/my', {
    method: 'GET',
    headers: {
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  })
  .then(response => {
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`);
    }
    return response.json();
  })
  .then(orders => {
    displayRecentActivity(orders);
  })
  .catch(error => {
    console.error('Error loading recent activity:', error);
  });
}

function displayRecentActivity(orders) {
  const activityContainer = document.querySelector('.activity-item');
  if (!activityContainer || !activityContainer.parentElement) {
    console.log('Activity container not found');
    return;
  }
  
  const activityList = activityContainer.parentElement;
  
  // Clear existing activities
  activityList.innerHTML = '';
  
  // Generate activity items from orders
  const activities = generateActivitiesFromOrders(orders);
  
  if (activities.length === 0) {
    activityList.innerHTML = `
      <div class="activity-item">
        <div class="activity-icon">
          <i class="fas fa-info-circle"></i>
        </div>
        <div class="activity-content">
          <h4>No recent activity</h4>
          <p>Start shopping to see your activity here!</p>
          <span class="activity-time">Just now</span>
        </div>
      </div>
    `;
    return;
  }
  
  // Display recent activities (limit to 5 most recent)
  activities.slice(0, 5).forEach(activity => {
    const activityItem = document.createElement('div');
    activityItem.className = 'activity-item';
    activityItem.innerHTML = `
      <div class="activity-icon">
        <i class="${activity.icon}"></i>
      </div>
      <div class="activity-content">
        <h4>${activity.title}</h4>
        <p>${activity.description}</p>
        <span class="activity-time">${activity.timeAgo}</span>
      </div>
    `;
    activityList.appendChild(activityItem);
  });
}

function generateActivitiesFromOrders(orders) {
  const activities = [];
  
  // Sort orders by creation date (most recent first)
  const sortedOrders = orders.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  
  sortedOrders.forEach(order => {
    const orderNumber = order._id.slice(-4); // Last 4 characters of order ID
    const timeAgo = getTimeAgo(new Date(order.createdAt));
    
    // Get first product name from order items
    let productName = 'Product';
    if (order.orderItems && order.orderItems.length > 0) {
      const firstItem = order.orderItems[0];
      if (firstItem.product && firstItem.product.name) {
        productName = firstItem.product.name;
      } else if (firstItem.name) {
        productName = firstItem.name;
      }
    }
    
    // Generate activity based on order status
    switch (order.status) {
      case 'delivered':
        activities.push({
          icon: 'fas fa-check-circle',
          title: `Order #${orderNumber} completed`,
          description: `${productName} delivered successfully`,
          timeAgo: timeAgo
        });
        break;
      case 'shipped':
        activities.push({
          icon: 'fas fa-shipping-fast',
          title: `Order #${orderNumber} shipped`,
          description: `${productName} is on its way`,
          timeAgo: timeAgo
        });
        break;
      case 'processing':
        activities.push({
          icon: 'fas fa-clock',
          title: `Order #${orderNumber} processing`,
          description: `${productName} is being prepared`,
          timeAgo: timeAgo
        });
        break;
      case 'pending':
        activities.push({
          icon: 'fas fa-shopping-bag',
          title: `Order #${orderNumber} placed`,
          description: `${productName} order confirmed`,
          timeAgo: timeAgo
        });
        break;
      default:
        activities.push({
          icon: 'fas fa-shopping-cart',
          title: `Order #${orderNumber} created`,
          description: `${productName} added to orders`,
          timeAgo: timeAgo
        });
    }
  });
  
  return activities;
}

function getTimeAgo(date) {
  const now = new Date();
  const diffMs = now - date;
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);
  
  if (diffMins < 1) return 'Just now';
  if (diffMins < 60) return `${diffMins} minute${diffMins !== 1 ? 's' : ''} ago`;
  if (diffHours < 24) return `${diffHours} hour${diffHours !== 1 ? 's' : ''} ago`;
  if (diffDays < 7) return `${diffDays} day${diffDays !== 1 ? 's' : ''} ago`;
  return date.toLocaleDateString();
}
