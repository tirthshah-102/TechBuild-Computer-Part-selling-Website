document.addEventListener("DOMContentLoaded", () => {
  // Initialize the orders page
  initializeOrdersPage();
  
  // Set up event listeners
  setupEventListeners();
  
  // Initial render
  renderUserOrders();
  
  // Poll for new orders every 30 seconds
  setInterval(renderUserOrders, 30000);
});

let allOrders = [];
let filteredOrders = [];

function initializeOrdersPage() {
  const token = localStorage.getItem("techbuildToken");
  const user = JSON.parse(localStorage.getItem("techbuildUser"));
  
  if (!user || !token) {
    alert("Please login to view TechBuildur orders.");
    window.location.href = "login.html";
    return;
  }
}

function setupEventListeners() {
  // Search functionality
  const searchInput = document.getElementById('orderSearch');
  if (searchInput) {
    searchInput.addEventListener('input', handleSearch);
  }
  
  // Status filter
  const statusFilter = document.getElementById('statusFilter');
  if (statusFilter) {
    statusFilter.addEventListener('change', handleFilter);
  }
  
  // Sort functionality
  const sortSelect = document.getElementById('sortBy');
  if (sortSelect) {
    sortSelect.addEventListener('change', handleSort);
  }
}

function handleSearch() {
  const searchTerm = document.getElementById('orderSearch').value.toLowerCase();
  const statusFilter = document.getElementById('statusFilter').value;
  
  filteredOrders = allOrders.filter(order => {
    // Search in order ID and product names
    const matchesSearch = searchTerm === '' || 
      order._id.toLowerCase().includes(searchTerm) ||
      order.orderItems.some(item => 
        item.name && item.name.toLowerCase().includes(searchTerm)
      );
    
    const matchesStatus = statusFilter === '' || order.status === statusFilter;
    
    return matchesSearch && matchesStatus;
  });
  
  renderFilteredOrders();
}

function handleFilter() {
  handleSearch(); // Reuse search logic which also handles filtering
}

function handleSort() {
  const sortBy = document.getElementById('sortBy').value;
  
  filteredOrders.sort((a, b) => {
    switch (sortBy) {
      case 'newest':
        return new Date(b.createdAt) - new Date(a.createdAt);
      case 'oldest':
        return new Date(a.createdAt) - new Date(b.createdAt);
      case 'status':
        return a.status.localeCompare(b.status);
      case 'amount':
        const aTotal = calculateOrderTotal(a);
        const bTotal = calculateOrderTotal(b);
        return bTotal - aTotal;
      default:
        return 0;
    }
  });
  
  renderFilteredOrders();
}

function calculateOrderTotal(order) {
  return order.orderItems.reduce((total, item) => {
    return total + (item.price * item.quantity);
  }, 0);
}

function updateOrderStats() {
  const totalOrders = allOrders.length;
  const pendingOrders = allOrders.filter(order => 
    ['pending', 'processing'].includes(order.status)
  ).length;
  const deliveredOrders = allOrders.filter(order => 
    order.status === 'delivered'
  ).length;
  
  document.getElementById('totalOrders').textContent = totalOrders;
  document.getElementById('pendingOrders').textContent = pendingOrders;
  document.getElementById('deliveredOrders').textContent = deliveredOrders;
}

function getStatusIcon(status) {
  const icons = {
    pending: 'fas fa-clock',
    processing: 'fas fa-cog fa-spin',
    shipped: 'fas fa-truck',
    delivered: 'fas fa-check-circle',
    cancelled: 'fas fa-times-circle',
    canceled: 'fas fa-times-circle' // Handle both spellings
  };
  return icons[status] || 'fas fa-question-circle';
}

function getStatusClass(status) {
  // Handle both cancelled and canceled spellings
  if (status === 'canceled') status = 'cancelled';
  return `status-${status}`;
}

function formatDate(dateString) {
  const options = { 
    year: 'numeric', 
    month: 'short', 
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  };
  return new Date(dateString).toLocaleDateString('en-US', options);
}

function renderUserOrders() {
  // Support multiple token key variants for backward compatibility
  let token = localStorage.getItem('techbuildToken') ||
              localStorage.getItem('TechBuildToken') ||
              localStorage.getItem('yoToken');
  if (!token) {
    const ui = JSON.parse(localStorage.getItem('userInfo') || '{}');
    if (ui && ui.token) token = ui.token;
  }
  const container = document.querySelector(".order-list");
  const emptyState = document.getElementById("emptyState");
  
  if (!container) return;
  
  // Show loading state
  container.innerHTML = `
    <div class="loading-state">
      <div class="loading-spinner">
        <i class="fas fa-spinner fa-spin"></i>
      </div>
      <p>Loading TechBuildur orders...</p>
    </div>
  `;
  
  fetch("http://localhost:5000/api/orders/my", {
    headers: { Authorization: `Bearer ${token}` }
  })
    .then(async res => {
      console.log('API response status:', res.status);
      if (res.status === 401) {
        console.warn('Unauthorized – redirecting to login');
        alert('Session expired. Please login again.');
        window.location.href = 'login.html';
        return [];
      }
      if (!res.ok) {
        const text = await res.text();
        throw new Error(`Bad response ${res.status}: ${text}`);
      }
      try {
        return await res.json();
      } catch (e) {
        throw new Error('Failed to parse JSON: ' + e.message);
      }
    })
    .then(orders => {
      console.log('Fetched raw orders:', orders);
      if (!Array.isArray(orders)) {
        console.warn('Orders response is not an array. Response was:', orders);
        orders = [];
      }
      allOrders = orders.filter(order => order && order._id && Array.isArray(order.orderItems));
      filteredOrders = [...allOrders];
      updateOrderStats();
      if (!allOrders.length) {
        container.innerHTML = '';
        emptyState.style.display = 'block';
        return;
      }
      emptyState.style.display = 'none';
      handleSearch();
    })
    .catch(err => {
      console.error('Order fetch error:', err);
      container.innerHTML = `
        <div class="error-state" style="text-align: center; padding: 3rem 0; color: var(--text-muted);">
          <div style="font-size: 3rem; margin-bottom: 1rem; color: var(--color-error);">
            <i class="fas fa-exclamation-triangle"></i>
          </div>
          <h3 style="color: var(--text-main); margin-bottom: 1rem;">Failed to load orders</h3>
          <p style="margin-bottom: 2rem;">${err.message || 'Unknown error'} – please try again.</p>
          <button onclick="renderUserOrders()" class="btn btn-primary">
            <i class="fas fa-refresh"></i> Try Again
          </button>
        </div>
      `;
    });
}

function renderFilteredOrders() {
  const container = document.querySelector(".order-list");
  const emptyState = document.getElementById("emptyState");
  
  if (!container) return;
  
  if (!filteredOrders.length) {
    container.innerHTML = `
      <div class="empty-state" style="text-align: center; padding: 3rem 0; color: var(--text-muted);">
        <div class="empty-icon">
          <i class="fas fa-search"></i>
        </div>
        <h3>No matching orders found</h3>
        <p>Try adjusting TechBuildur search or filter criteria.</p>
        <button onclick="clearFilters()" class="btn btn-secondary" style="margin-top: 1rem;">
          <i class="fas fa-times"></i> Clear Filters
        </button>
      </div>
    `;
    emptyState.style.display = 'none';
    return;
  }
  
  container.innerHTML = '';
  emptyState.style.display = 'none';
  
  filteredOrders.forEach(order => {
    const orderCard = createOrderCard(order);
    container.appendChild(orderCard);
  });
}

// Function to clear all filters
function clearFilters() {
  document.getElementById('orderSearch').value = '';
  document.getElementById('statusFilter').value = '';
  document.getElementById('sortBy').value = 'newest';
  handleSearch();
}

// Function to handle order cancellation
function cancelOrder(orderId) {
  if (!confirm('Are TechBuildu sure TechBuildu want to cancel this order?')) {
    return;
  }
  
  const token = localStorage.getItem("techbuildToken");
  
  fetch(`http://localhost:5000/api/orders/${orderId}/cancel`, {
    method: 'PUT',
    headers: { 
      'Authorization': `Bearer ${token}`,
      'Content-Type': 'application/json'
    }
  })
    .then(res => {
      if (res.ok) {
        alert('Order cancelled successfully!');
        renderUserOrders(); // Refresh the orders list
      } else {
        throw new Error('Failed to cancel order');
      }
    })
    .catch(err => {
      console.error('Cancel order error:', err);
      alert('Failed to cancel order. Please try again.');
    });
}

function createOrderCard(order) {
  const div = document.createElement("div");
  div.className = "order-card";
  
  const orderTotal = calculateOrderTotal(order);
  const status = (order.status || 'pending').toLowerCase();
  const statusClass = getStatusClass(status);
  const statusIcon = getStatusIcon(status);
  
  // Format order ID for display
  const shortId = order._id ? order._id.slice(-8).toUpperCase() : 'N/A';
  
  // Create order items HTML - limit to first 3 items for display
  const displayItems = order.orderItems.slice(0, 3);
  const hasMoreItems = order.orderItems.length > 3;
  
  const orderItemsHTML = displayItems.map(item => {
    let imageSrc = item.image;
    
    // Handle different image URL formats
    if (!imageSrc || imageSrc === '/uploads/default-product.png') {
      imageSrc = 'https://via.placeholder.com/60x60?text=No+Image';
    } else if (imageSrc.startsWith('/uploads/')) {
      imageSrc = `http://localhost:5000${imageSrc}`;
    } else if (imageSrc.startsWith('uploads/')) {
      imageSrc = `http://localhost:5000/${imageSrc}`;
    } else if (!imageSrc.startsWith('http')) {
      imageSrc = `http://localhost:5000/${imageSrc}`;
    }
    
    return `
      <div class="order-item">
        <img src="${imageSrc}" 
             alt="${item.name || ''}" 
             class="item-image" 
             onerror="this.src='https://via.placeholder.com/60x60?text=No+Image'" />
        <div class="item-details">
          <div class="item-name">${item.name || 'Product Name'}</div>
          <div class="item-meta">
            Qty: ${item.quantity || 1} • ₹${(item.price || 0).toFixed(2)} each
          </div>
        </div>
        <div class="item-price">₹${((item.price * item.quantity) || 0).toFixed(2)}</div>
      </div>
    `;
  }).join('');

  div.innerHTML = `
    <div class="order-header">
      <div class="order-info">
        <div class="order-id">Order #${shortId}</div>
        <div class="order-date">
          <i class="fas fa-calendar-alt"></i> 
          ${formatDate(order.createdAt)}
        </div>
      </div>
      <div class="order-status">
        <span class="status-badge ${statusClass}">
          <i class="${statusIcon}"></i>
          ${status.charAt(0).toUpperCase() + status.slice(1)}
        </span>
        <div class="order-total">₹${orderTotal.toFixed(2)}</div>
      </div>
    </div>
    
    <div class="order-items">
      <div class="order-items-list">
        ${orderItemsHTML}
        ${hasMoreItems ? `
          <div style="text-align: center; color: var(--text-muted); font-size: 0.9rem; padding: 0.5rem; border-top: 1px solid var(--border-default); margin-top: 0.5rem;">
            <i class="fas fa-ellipsis-h"></i> 
            +${order.orderItems.length - 3} more items
          </div>
        ` : ''}
      </div>
    </div>
    
    <div class="order-actions">
      <a href="order-details.html?id=${order._id}" class="btn btn-primary">
        <i class="fas fa-eye"></i>
        View Details
      </a>
      ${status === 'delivered' ? `
        <button class="btn btn-secondary" onclick="reorderItems('${order._id}')">
          <i class="fas fa-redo"></i>
          Order Again
        </button>
      ` : ''}
      ${status === 'pending' || status === 'processing' ? `
        <button class="btn btn-secondary" onclick="cancelOrder('${order._id}')">
          <i class="fas fa-times"></i>
          Cancel Order
        </button>
      ` : ''}
    </div>
  `;
  
  return div;
}

// Function to handle reordering
function reorderItems(orderId) {
  const order = allOrders.find(o => o._id === orderId);
  if (!order) return;
  
  // Add items to cart
  order.orderItems.forEach(item => {
    // This would typically call an API to add to cart
    console.log('Adding to cart:', item);
  });
  
  alert('Items added to cart successfully!');
  window.location.href = 'cart.html';
}