// ===== 🎯 ENHANCED ORDER CONFIRMATION FUNCTIONALITY =====

document.addEventListener("DOMContentLoaded", () => {
  initializeOrderConfirmation();
  setupUserMenu();
  setupMobileMenu();
  setupCartCount();
  displayOrderDetails();
  animateCheckmark();
  handleFooterLinks();
});

// ===== Initialize Order Confirmation =====
function initializeOrderConfirmation() {
  const user = JSON.parse(localStorage.getItem("techbuildUser"));
  const userName = user?.name || "Customer";
  
  // Update user name display
  const thankUserElement = document.getElementById("thankUser");
  if (thankUserElement) {
    thankUserElement.textContent = `Thank you, ${userName}!`;
  }

  // Update user name in header
  const userNameElement = document.getElementById("userName");
  if (userNameElement) {
    userNameElement.textContent = user ? userName : "Account";
  }

  // Generate order number
  generateOrderNumber();
  
  // Only clear cart data if we have a real order ID from URL
  const orderId = getOrderIdFromUrl();
  if (orderId) {
    console.log('Real order ID found, clearing cart data');
    clearCartData();
  } else {
    console.log('No order ID found, keeping cart data as fallback');
  }
  
  // Show success notification
  showSuccessNotification();
}

// ===== Generate Order Number =====
function generateOrderNumber() {
  const orderNumberElement = document.getElementById("orderNumber");
  if (orderNumberElement) {
    const date = new Date();
    const year = date.getFullYear();
    const randomNum = Math.floor(Math.random() * 900000) + 100000;
    const orderNumber = `TB-${year}-${randomNum}`;
    orderNumberElement.textContent = orderNumber;
  }
}

// ===== Extract Order ID from URL =====
function getOrderIdFromUrl() {
  const urlParams = new URLSearchParams(window.location.search);
  return urlParams.get('orderId');
}

// ===== Fetch Order Data from Backend =====
async function fetchOrderData(orderId) {
  try {
    // Get authentication token
    let token = localStorage.getItem('techbuildToken');
    if (!token) {
      const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
      token = userInfo.token;
    }

    if (!token) {
      throw new Error('Authentication token not found');
    }

    console.log(`Fetching order data for ID: ${orderId}`);
    
    const response = await fetch(`http://localhost:5000/api/orders/${orderId}`, {
      method: 'GET',
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (!response.ok) {
      throw new Error(`Failed to fetch order: ${response.status} ${response.statusText}`);
    }

    const orderData = await response.json();
    console.log('✅ Successfully fetched order data:', orderData);
    return orderData;
    
  } catch (error) {
    console.error('❌ Error fetching order data:', error);
    throw error;
  }
}

// ===== Display Order Details =====
async function displayOrderDetails() {
    // Show loading state
  showLoadingState(true);
  
  // First, try to get order ID from URL
  const orderId = getOrderIdFromUrl();
  
  if (orderId) {
    console.log(`=== FETCHING REAL-TIME ORDER DATA FOR ID: ${orderId} ===`);
    
    try {
      // Fetch real-time order data from backend
      const orderData = await fetchOrderData(orderId);
      
      if (orderData && orderData.orderItems) {
        console.log('✅ Displaying real-time order data');
        showLoadingState(false);
  renderOrderItems(orderData.orderItems);
  renderOrderTotals(orderData);
        showSuccessMessage('Order details loaded successfully!');
        return; // Successfully displayed real-time data
      }
    } catch (error) {
      console.warn('⚠️ Failed to fetch real-time order data:', error.message);
      showErrorMessage('Unable to load order details from server. Showing available data.');
    }
  }
  
  // Fallback to localStorage data if no order ID or fetch failed
  console.log('=== FALLBACK: USING LOCALSTORAGE DATA ===');
    showLoadingState(false);
  
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  const checkoutData = JSON.parse(localStorage.getItem('checkoutData') || '{}');
  const orderData = JSON.parse(localStorage.getItem('orderData') || '{}');
  const recentOrder = JSON.parse(localStorage.getItem('recentOrder') || '{}');
  
  console.log('Cart items:', cart);
  console.log('Checkout data:', checkoutData);
  console.log('Order data:', orderData);
  console.log('Recent order:', recentOrder);
  
  let itemsToDisplay = [];
  let orderInfo = {};
  
  // Priority: Recent order > Order data > Checkout data > Cart
  if (recentOrder && recentOrder.items && recentOrder.items.length > 0) {
    itemsToDisplay = recentOrder.items; // Most recent purchase
  } else if (cart && cart.length > 0) {
    itemsToDisplay = cart; // Current cart items
  }
  
  if (itemsToDisplay.length > 0) {
    console.log('Displaying items:', itemsToDisplay);
  renderOrderItems(itemsToDisplay);
  renderOrderTotals(orderInfo);
    if (!orderId) {
      showWarningMessage('Showing cart data. Real order details may differ.');
    }
  } else {
    console.log('❌ No real data found, showing sample');
    displaySampleOrder();
    showWarningMessage('No order data found. Showing sample order.');
  }
}

// ===== Loading State Management =====
function showLoadingState(show) {
  const orderItemsContainer = document.getElementById('orderItems');
  const loadingElement = document.getElementById('orderLoading');
  
  if (show) {
    if (orderItemsContainer) {
      orderItemsContainer.innerHTML = '<div class="loading-spinner">Loading order details...</div>';
    }
  } else {
    // Loading will be replaced by actual content
  }
}

// ===== Notification Functions =====
function showSuccessMessage(message) {
  showNotification(message, 'success');
}

function showErrorMessage(message) {
  showNotification(message, 'error');
}

function showWarningMessage(message) {
  showNotification(message, 'warning');
}

function showNotification(message, type = 'info') {
  // Remove any existing notifications
  const existingNotifications = document.querySelectorAll('.order-notification');
  existingNotifications.forEach(n => n.remove());
  
  const notification = document.createElement('div');
  notification.className = `order-notification order-notification-${type}`;
  
  const iconMap = {
    success: 'fa-check-circle',
    error: 'fa-exclamation-triangle',
    warning: 'fa-exclamation-circle',
    info: 'fa-info-circle'
  };
  
  notification.innerHTML = `
    <i class="fas ${iconMap[type] || iconMap.info}"></i>
    <span>${message}</span>
    <button class="notification-close" onclick="this.parentElement.remove()">×</button>
  `;
  
  // Add styles
  const colorMap = {
    success: '#27ae60',
    error: '#e74c3c',
    warning: '#f39c12',
    info: '#3498db'
  };
  
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${colorMap[type] || colorMap.info};
    color: white;
    padding: 12px 16px;
    border-radius: 8px;
    box-shadow: 0 4px 12px rgba(0,0,0,0.15);
    z-index: 1000;
    display: flex;
    align-items: center;
    gap: 8px;
    max-width: 400px;
    font-size: 14px;
    animation: slideInFromRight 0.3s ease;
  `;
  
  const closeBtn = notification.querySelector('.notification-close');
  closeBtn.style.cssText = `
    background: none;
    border: none;
    color: white;
    font-size: 16px;
    cursor: pointer;
    margin-left: 8px;
    padding: 0;
    width: 20px;
    height: 20px;
    display: flex;
    align-items: center;
    justify-content: center;
  `;
  
  document.body.appendChild(notification);
  
  // Auto-remove after 5 seconds
  setTimeout(() => {
    if (notification.parentNode) {
      notification.style.animation = 'slideOutToRight 0.3s ease';
      setTimeout(() => {
        if (notification.parentNode) {
          notification.remove();
        }
      }, 300);
    }
  }, 5000);
}

// Add CSS animations
if (!document.getElementById('orderNotificationStyles')) {
  const style = document.createElement('style');
  style.id = 'orderNotificationStyles';
  style.textContent = `
    @keyframes slideInFromRight {
      from {
        transform: translateX(100%);
        opacity: 0;
      }
      to {
        transform: translateX(0);
        opacity: 1;
      }
    }
    
    @keyframes slideOutToRight {
      from {
        transform: translateX(0);
        opacity: 1;
      }
      to {
        transform: translateX(100%);
        opacity: 0;
      }
    }
    
    .loading-spinner {
      text-align: center;
      padding: 2rem;
      color: #666;
      font-style: italic;
    }
  `;
  document.head.appendChild(style);
}

// ===== Display Order Items =====
function renderOrderItems(items) {
  const orderItemsContainer = document.getElementById('orderItems');
  if (!orderItemsContainer) return;

  orderItemsContainer.innerHTML = items.map(item => {
    // Handle both backend order data structure and localStorage cart structure
    const product = {
      id: item.product || item.id || item.productId || '',
      name: item.name || item.title || item.productName || 'Unknown Product',
      price: parseFloat(item.price || item.unitPrice || 0),
      quantity: parseInt(item.quantity || 1),
      image: item.image || item.imageUrl || item.thumbnail || ''
    };
    
    console.log('🛍️ Processing order item:', product);
    
    return `
      <div class="order-item">
        <img src="${getImageUrl(product.image)}" alt="${product.name}" class="item-image" onerror="this.src='https://via.placeholder.com/60x60?text=No+Image'">
        <div class="item-details">
          <div class="item-name">${product.name}</div>
          <div class="item-specs">Quantity: ${product.quantity}</div>
        </div>
        <div class="item-quantity">Qty: ${product.quantity}</div>
        <div class="item-price">₹${formatPrice(product.price * product.quantity)}</div>
      </div>
    `;
  }).join('');
}

// ===== Display Order Totals =====
function renderOrderTotals(orderInfo) {
  let subtotal = 0;
  let shipping = 0;
  let tax = 0;
  let discount = 0;
  let total = 0;
  
  // Check if this is backend order data (has proper structure from MongoDB)
  if (orderInfo && orderInfo.itemsPrice !== undefined) {
    console.log('💰 Using backend order totals');
    subtotal = orderInfo.itemsPrice || 0;
    shipping = orderInfo.shippingPrice || 0;
    tax = orderInfo.taxPrice || 0;
    discount = orderInfo.discountPrice || 0;
    total = orderInfo.totalPrice || 0;
  } else {
    // Fallback: Calculate from items if not provided
    console.log('💰 Calculating totals from items');
    
    if (orderInfo.orderItems) {
      subtotal = orderInfo.orderItems.reduce((total, item) => {
        const price = parseFloat(item.price || 0);
        const quantity = parseInt(item.quantity || 1);
        return total + (price * quantity);
      }, 0);
    } else {
      subtotal = calculateSubtotal();
    }
    
    shipping = orderInfo.shipping || 0;
    tax = orderInfo.tax || calculateTax(subtotal);
    discount = orderInfo.discount || 0;
    total = subtotal + shipping + tax - discount;
  }
  
  console.log('💰 Final price calculation:', { subtotal, shipping, tax, discount, total });
  
  updateElement('orderSubtotal', `₹${formatPrice(subtotal)}`);
  updateElement('orderShipping', shipping === 0 ? 'Free' : `₹${formatPrice(shipping)}`);
  updateElement('orderTax', `₹${formatPrice(tax)}`);
  if (discount > 0) {
    updateElement('orderDiscount', `-₹${formatPrice(discount)}`);
  }
  updateElement('orderTotal', `₹${formatPrice(total)}`);
}

// ===== Display Sample Order (fallback) =====
function displaySampleOrder() {
  const sampleItems = [
    {
      id: '1',
      name: 'Intel Core i7-12700K Processor',
      price: 32999,
      quantity: 1,
      image: '/img/Intel-i5-12th-Gen-3.jpg'
    },
    {
      id: '2', 
      name: 'NVIDIA RTX 4070 Graphics Card',
      price: 52999,
      quantity: 1,
      image: '/img/RTX-5090.jpg'
    }
  ];

  renderOrderItems(sampleItems);
  
  const subtotal = 85998;
  const shipping = 0;
  const tax = 15479;
  const total = 101477;

  updateElement('orderSubtotal', `₹${formatPrice(subtotal)}`);
  updateElement('orderShipping', 'Free');
  updateElement('orderTax', `₹${formatPrice(tax)}`);
  updateElement('orderTotal', `₹${formatPrice(total)}`);
}

// ===== Utility Functions =====
function getImageUrl(imgPath) {
  if (!imgPath || imgPath === '/uploads/default-product.png') {
    return 'https://via.placeholder.com/60x60?text=No+Image';
  }
  if (imgPath.startsWith('http')) {
    return imgPath;
  }
  if (imgPath.startsWith('/')) {
    return `http://localhost:5000${imgPath}`;
  }
  return `http://localhost:5000/uploads/${imgPath}`;
}

function formatPrice(price) {
  return new Intl.NumberFormat('en-IN').format(price);
}

function calculateSubtotal() {
  const cart = JSON.parse(localStorage.getItem('cart') || '[]');
  return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
}

function calculateTax(subtotal) {
  return Math.floor(subtotal * 0.18); // 18% GST
}

function updateElement(id, content) {
  const element = document.getElementById(id);
  if (element) {
    element.textContent = content;
  }
}

// ===== User Menu Setup =====
function setupUserMenu() {
  const userMenuBtn = document.getElementById('userMenuBtn');
  const userDropdown = document.getElementById('userDropdown');
  
  if (userMenuBtn && userDropdown) {
    let timeout;
    
    userMenuBtn.addEventListener('mouseenter', () => {
      clearTimeout(timeout);
      userDropdown.style.opacity = '1';
      userDropdown.style.visibility = 'visible';
      userDropdown.style.transform = 'translateY(0)';
    });
    
    userMenuBtn.addEventListener('mouseleave', () => {
      timeout = setTimeout(() => {
        userDropdown.style.opacity = '0';
        userDropdown.style.visibility = 'hidden';
        userDropdown.style.transform = 'translateY(-10px)';
      }, 150);
    });
    
    userDropdown.addEventListener('mouseenter', () => {
      clearTimeout(timeout);
    });
    
    userDropdown.addEventListener('mouseleave', () => {
      userDropdown.style.opacity = '0';
      userDropdown.style.visibility = 'hidden';
      userDropdown.style.transform = 'translateY(-10px)';
    });
  }
}

// ===== Mobile Menu Setup =====
function setupMobileMenu() {
  const mobileMenuToggle = document.getElementById('mobileMenuToggle');
  const mainNav = document.querySelector('.main-nav');
  
  if (mobileMenuToggle && mainNav) {
    mobileMenuToggle.addEventListener('click', () => {
      const isOpen = mainNav.style.display === 'flex';
      mainNav.style.display = isOpen ? 'none' : 'flex';
      mainNav.style.flexDirection = 'column';
      mainNav.style.position = 'absolute';
      mainNav.style.top = '100%';
      mainNav.style.left = '0';
      mainNav.style.right = '0';
      mainNav.style.background = 'var(--primary-600)';
      mainNav.style.padding = '1rem';
      mainNav.style.zIndex = '1000';
    });
  }
}

// ===== Cart Count Setup =====
function setupCartCount() {
  const cartCountElement = document.getElementById('cartCount');
  if (cartCountElement) {
    const cart = JSON.parse(localStorage.getItem('cart') || '[]');
    const totalItems = cart.reduce((total, item) => total + item.quantity, 0);
    cartCountElement.textContent = totalItems;
  }
}

// ===== Animate Checkmark =====
function animateCheckmark() {
  const checkmark = document.querySelector('.checkmark');
  if (checkmark) {
    // Trigger animations
    setTimeout(() => {
      checkmark.classList.add('animate');
    }, 500);
  }
}

// ===== Clear Cart Data =====
function clearCartData() {
  try {
    localStorage.removeItem("techbuildCart");
    localStorage.removeItem("cart");
    localStorage.removeItem("checkoutData");
    localStorage.removeItem("appliedPromoCode");
    localStorage.removeItem("promoDiscount");
    localStorage.removeItem("selectedShipping");
    console.log('Cart data cleared successfully');
  } catch (error) {
    console.error('Error clearing cart data:', error);
  }
}

// ===== Success Notification =====
function showSuccessNotification() {
  // Create floating notification
  const notification = document.createElement('div');
  notification.className = 'success-notification';
  notification.innerHTML = `
    <div class="notification-content">
      <i class="fas fa-check-circle"></i>
      <span>Order placed successfully!</span>
    </div>
  `;
  
  // Add styles
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: var(--success-500);
    color: white;
    padding: 1rem 1.5rem;
    border-radius: 12px;
    box-shadow: var(--shadow-lg);
    z-index: 10000;
    transform: translateX(100%);
    transition: transform 0.3s ease;
    font-weight: 500;
  `;
  
  document.body.appendChild(notification);
  
  // Animate in
  setTimeout(() => {
    notification.style.transform = 'translateX(0)';
  }, 100);
  
  // Auto hide
  setTimeout(() => {
    notification.style.transform = 'translateX(100%)';
    setTimeout(() => {
      notification.remove();
    }, 300);
  }, 3000);
}

// ===== Handle Footer Links =====
function handleFooterLinks() {
  document.querySelectorAll('.footer ul li a').forEach(a => {
    a.style.cursor = 'pointer';
    a.addEventListener('click', (e) => {
      e.preventDefault();
      const text = a.textContent.trim().toLowerCase();
      
      if (text.includes('processor') || text.includes('graphics') || text.includes('ram') || 
          text.includes('storage') || text.includes('motherboard') || text.includes('cooling') || 
          text.includes('power') || text.includes('case') || text.includes('accessories')) {
        window.location.href = `../html/products.html?category=${encodeURIComponent(a.textContent.trim())}`;
      } else if (text.includes('help')) {
        window.location.href = '../html/contact.html';
      } else if (text.includes('build guide')) {
        window.location.href = '../html/about.html';
      } else if (text.includes('contact')) {
        window.location.href = '../html/contact.html';
      } else if (text.includes('order status')) {
        window.location.href = '../html/orders.html';
      } else if (text.includes('returns') || text.includes('warranty')) {
        window.location.href = '../html/about.html';
      } else {
        window.location.href = '../html/about.html';
      }
    });
  });
}

// ===== Search Functionality =====
function setupSearch() {
  const searchInput = document.querySelector('.modern-search');
  const searchBtn = document.querySelector('.search-btn');
  
  if (searchInput && searchBtn) {
    searchInput.addEventListener('keypress', (e) => {
      if (e.key === 'Enter') {
        performSearch();
      }
    });
    
    searchBtn.addEventListener('click', performSearch);
  }
}

function performSearch() {
  const searchInput = document.querySelector('.modern-search');
  const query = searchInput.value.trim();
  
  if (query) {
    window.location.href = `../html/products.html?search=${encodeURIComponent(query)}`;
  }
}

// ===== Logout Functionality =====
function logout() {
  if (confirm('Are you sure you want to logout?')) {
    ['techbuildUser','techbuildToken','yoUser','yoToken','userInfo','userToken'].forEach(k=>localStorage.removeItem(k));
    window.location.href = '../html/login.html';
  }
}

// ===== Timeline Animation =====
function animateTimeline() {
  const timelineSteps = document.querySelectorAll('.timeline-step');
  
  timelineSteps.forEach((step, index) => {
    setTimeout(() => {
      step.style.opacity = '0';
      step.style.transform = 'translateX(-20px)';
      step.style.transition = 'all 0.3s ease';
      
      setTimeout(() => {
        step.style.opacity = '1';
        step.style.transform = 'translateX(0)';
      }, 100);
    }, index * 200);
  });
}

// ===== Initialize Search and Timeline =====
document.addEventListener('DOMContentLoaded', () => {
  setupSearch();
  setTimeout(animateTimeline, 1000);
});

// ===== Print Order Functionality =====
function printOrder() {
  window.print();
}

// ===== Share Order Functionality =====
async function shareOrder() {
  const orderNumber = document.getElementById('orderNumber').textContent;
  const shareData = {
    title: 'TechBuild Order Confirmation',
    text: `My order ${orderNumber} has been confirmed at TechBuild!`,
    url: window.location.href
  };

  try {
    if (navigator.share) {
      await navigator.share(shareData);
    } else {
      // Fallback for browsers that don't support Web Share API
      await navigator.clipboard.writeText(shareData.text + ' ' + shareData.url);
      showNotification('Order details copied to clipboard!');
    }
  } catch (error) {
    console.error('Error sharing:', error);
  }
}

// ===== Notification Helper =====
function showNotification(message, type = 'info') {
  const notification = document.createElement('div');
  notification.textContent = message;
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    background: ${type === 'success' ? 'var(--success-500)' : 'var(--primary-500)'};
    color: white;
    padding: 1rem 1.5rem;
    border-radius: 8px;
    z-index: 10000;
    box-shadow: var(--shadow-lg);
  `;
  
  document.body.appendChild(notification);
  
  setTimeout(() => {
    notification.remove();
  }, 3000);
}